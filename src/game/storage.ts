import { openDB } from "idb";
import type { Stats, EndingId } from "./data";

export type SaveGame = {
  candidate: 1 | 2; name: string; party: string; country: string;
  stats: Stats; month: number; recent: string[]; passedLaws: string[]; ending: EndingId | null;
};

const db = () => openDB("civitas", 1, { upgrade(d) { d.createObjectStore("save"); } });

export async function loadGame(): Promise<SaveGame | undefined> { return (await db()).get("save", "current"); }
export async function saveGame(g: SaveGame) { await (await db()).put("save", g, "current"); }
export async function clearGame() { await (await db()).delete("save", "current"); }
