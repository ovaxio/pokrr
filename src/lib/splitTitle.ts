const LINE1_MAX = 42;
const LINE2_MAX = 52;

// Coupe un titre en deux lignes entre deux mots, pour l'image de partage d'un article.
export function splitTitle(title: string): [string, string] {
  const words = title.split(" ");
  let count = 1;
  while (count < words.length && words.slice(0, count + 1).join(" ").length <= LINE1_MAX) count++;
  const line2 = words.slice(count).join(" ");
  return [
    words.slice(0, count).join(" "),
    line2.length > LINE2_MAX ? line2.slice(0, LINE2_MAX - 2) + "…" : line2,
  ];
}
