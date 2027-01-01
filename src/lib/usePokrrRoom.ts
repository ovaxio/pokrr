"use client";

import PartySocket from "partysocket";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  REOPEN_QUERY_PARAM,
  ROOM_EXPIRED_CLOSE_CODE,
  type Card,
  type ClientMessage,
  type ProjectileThrownMessage,
  type RoomState,
  type ServerMessage,
} from "../../party/types";
import { getOrCreateVoterId } from "./voterId";
import { shouldAutoReconnect } from "./reconnectPolicy";

type RoomStatus = "connecting" | "joining" | "joined" | "kicked" | "expired" | "error";

type UseRoom = {
  state: RoomState | null;
  status: RoomStatus;
  errorMsg: string | null;
  voterId: string;
  me: RoomState["players"][number] | null;
  mySelectedVote: Card | null;
  dismissError: () => void;
  send: (msg: ClientMessage) => void;
  reopen: () => void;
  // Abonnement aux tirs de réaction (événements éphémères, hors state React).
  subscribeProjectiles: (listener: (shot: ProjectileThrownMessage) => void) => () => void;
};

// Champ omis tant que le serveur n'a pas confirmé de rôle : il applique alors son défaut
// (spectateur pour le créateur d'une salle). Ensuite le rôle est renvoyé tel quel, sans quoi
// un votant qui revient le premier dans une salle évincée redeviendrait spectateur.
function joinMessage(voterId: string, name: string, asViewer: boolean, role: boolean | null): ClientMessage {
  const known = role ?? (asViewer || undefined);
  return { type: "join", voterId, name, ...(known === undefined ? {} : { asViewer: known }) };
}

export function usePokrrRoom(roomId: string, name: string | null, asViewer = false): UseRoom {
  const voterId = useMemo(() => (typeof window === "undefined" ? "" : getOrCreateVoterId()), []);
  const [state, setState] = useState<RoomState | null>(null);
  const [status, setStatus] = useState<RoomStatus>("connecting");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mySelectedVote, setMySelectedVote] = useState<Card | null>(null);
  const socketRef = useRef<PartySocket | null>(null);
  // Refs pour accéder aux valeurs courantes dans les callbacks sans les mettre en deps.
  const nameRef = useRef(name);
  const asViewerRef = useRef(asViewer);
  // Dernier rôle confirmé par le serveur (vrai : spectateur), null avant le premier join.
  const roleRef = useRef<boolean | null>(null);
  const reopenRef = useRef(false);
  // Évite le double-envoi de join sur la même connexion.
  const joinSentRef = useRef(false);
  // Connexion fermée alors que l'onglet était caché : reconnexion différée au retour au premier plan.
  const waitingForVisible = useRef(false);
  // Un abonnement plutôt qu'un state : le batching React ne peut pas fusionner deux
  // tirs proches, et un tir ne re-rend pas la salle.
  const listenersRef = useRef(new Set<(shot: ProjectileThrownMessage) => void>());

  useEffect(() => {
    nameRef.current = name;
    asViewerRef.current = asViewer;
  });

  // Ouvrir le socket dès le mount (indépendamment du nom) :
  // - pré-chauffe le DO Cloudflare pour accélérer le chargement
  // - établit la "première connexion" côté serveur pour la priorité admin
  useEffect(() => {
    if (!voterId) return;
    const host = process.env.NEXT_PUBLIC_PARTYKIT_HOST ?? "localhost:1999";
    const socket = new PartySocket({
      host,
      room: roomId,
      // Réévalué à chaque connexion : la demande de réouverture ne part qu'une fois.
      query: () => {
        const reopen = reopenRef.current;
        reopenRef.current = false;
        return reopen ? { [REOPEN_QUERY_PARAM]: "1" } : {};
      },
      shouldReconnectOnClose: (e) => shouldAutoReconnect(e.code, document.visibilityState),
    });
    socketRef.current = socket;
    joinSentRef.current = false;
    roleRef.current = null;

    const sendJoin = (n: string) => {
      if (joinSentRef.current) return;
      joinSentRef.current = true;
      setStatus("joining");
      socket.send(JSON.stringify(joinMessage(voterId, n, asViewerRef.current, roleRef.current)));
    };

    const onOpen = () => {
      const n = nameRef.current;
      if (n) sendJoin(n);
      // Sans nom : join envoyé via l'effet ci-dessous quand l'utilisateur valide le modal.
    };

    const onMessage = (event: MessageEvent) => {
      let msg: ServerMessage;
      try {
        msg = JSON.parse(String(event.data)) as ServerMessage;
      } catch {
        return;
      }
      if (msg.type === "room_state") {
        setState(msg);
        const me = msg.players.find((p) => p.voterId === voterId);
        if (me) setStatus("joined");
        if (me) {
          roleRef.current = me.isViewer;
          if (msg.phase === "voting" && !me.hasVoted) {
            setMySelectedVote(null);
          } else if (msg.phase === "revealed" && me.vote) {
            setMySelectedVote(me.vote);
          }
        }
      } else if (msg.type === "projectile_thrown") {
        for (const listener of listenersRef.current) listener(msg);
      } else if (msg.type === "error") {
        setErrorMsg(msg.message);
      } else if (msg.type === "kicked") {
        setStatus("kicked");
        setErrorMsg(msg.reason);
      }
    };

    const onClose = (event: CloseEvent) => {
      if (event.code === ROOM_EXPIRED_CLOSE_CODE) {
        setStatus("expired");
        return;
      }
      setStatus("connecting");
      joinSentRef.current = false; // Permettre le re-join sur reconnexion automatique.
      // Fermée pendant que l'onglet est caché : la reconnexion attend le retour au premier plan.
      waitingForVisible.current = document.visibilityState !== "visible";
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible" || !waitingForVisible.current) return;
      if (socket.readyState === WebSocket.CLOSED) socket.reconnect();
      waitingForVisible.current = false;
    };

    socket.addEventListener("open", onOpen);
    socket.addEventListener("message", onMessage);
    socket.addEventListener("close", onClose);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      socket.removeEventListener("open", onOpen);
      socket.removeEventListener("message", onMessage);
      socket.removeEventListener("close", onClose);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      socket.close();
      socketRef.current = null;
    };
  }, [roomId, voterId]);

  // Envoyer join quand le nom devient disponible et que le socket est déjà ouvert
  // (cas : utilisateur valide le JoinModal alors que la connexion est déjà établie).
  useEffect(() => {
    if (!name || !voterId) return;
    if (joinSentRef.current) return;
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    joinSentRef.current = true;
    setStatus("joining");
    socket.send(JSON.stringify(joinMessage(voterId, name, asViewer, roleRef.current)));
  }, [name, asViewer, voterId]);

  const send = (msg: ClientMessage) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    if (msg.type === "vote") setMySelectedVote(msg.value);
    if (msg.type === "unvote") setMySelectedVote(null);
    socket.send(JSON.stringify(msg));
  };

  // Rouvre une salle expirée : uniquement sur clic, c'est ce qui distingue une personne d'un onglet oublié.
  const reopen = () => {
    reopenRef.current = true;
    setState(null);
    setMySelectedVote(null);
    setStatus("connecting");
    joinSentRef.current = false;
    socketRef.current?.reconnect();
  };

  const subscribeProjectiles = useCallback(
    (listener: (shot: ProjectileThrownMessage) => void) => {
      const listeners = listenersRef.current;
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    [],
  );

  const dismissError = () => setErrorMsg(null);
  const me = state?.players.find((p) => p.voterId === voterId) ?? null;

  return { state, status, errorMsg, voterId, me, mySelectedVote, dismissError, send, reopen, subscribeProjectiles };
}
