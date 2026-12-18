export type CharId = "che" | "chut";

export const CHAR_KEY = "chechut-chut-bay-char";
export const CHAR_EVENT = "chut:game-char";

export const CHARS: Record<CharId, { name: string; prefix: string }> = {
  che: { name: "Bé Chè", prefix: "che" },
  chut: { name: "Bé Chút", prefix: "chut" },
};

export const CHAR_IDS: CharId[] = ["che", "chut"];
export const charIconSrc = (id: CharId) => `/images/game/${CHARS[id].prefix}-icon.webp?v=2`;
