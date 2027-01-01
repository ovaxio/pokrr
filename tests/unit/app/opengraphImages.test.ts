import { describe, expect, it } from "vitest";
import HomeImage from "@/app/[lang]/opengraph-image";
import BlogImage from "@/app/[lang]/blog/[slug]/opengraph-image";
import RemoteImage from "@/app/[lang]/planning-poker-remote/opengraph-image";
import RoomImage from "@/app/[lang]/room/[code]/opengraph-image";
import ScrumImage from "@/app/[lang]/planning-poker-scrum/opengraph-image";

const PNG_SIGNATURE = "89504e470d0a1a0a";

// Le rendu se fait pendant la lecture du corps : un style refusé par le moteur donne un 200 au corps
// vide ou coupé, que ni le build ni le code HTTP ne signalent.
async function signature(image: Response): Promise<string> {
  return Buffer.from(await image.arrayBuffer()).subarray(0, 8).toString("hex");
}

describe("images de partage", () => {
  it.each(["fr", "en"])("génère un PNG pour chaque page (%s)", async (lang) => {
    const images = [
      await HomeImage({ params: Promise.resolve({ lang }) }),
      await BlogImage({ params: Promise.resolve({ lang, slug: "fibonacci-planning-poker" }) }),
      await RemoteImage({ params: Promise.resolve({ lang }) }),
      await RoomImage({ params: Promise.resolve({ lang, code: "TEST23" }) }),
      await ScrumImage({ params: Promise.resolve({ lang }) }),
    ];
    expect(await Promise.all(images.map(signature))).toEqual(images.map(() => PNG_SIGNATURE));
  });
});
