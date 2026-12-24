export const NOTE = "The rings are billions of pieces of ice and rock, not one solid disc.";
export const NOTE_SECONDS = 31;
export const QUESTION = "Are Saturn’s rings solid?";
export const ANSWER: { t: string; b?: boolean }[][] = [
  [{ t: "No. From far away they look like solid bands, but they’re made of " }, { t: "billions of separate pieces of ice and rock", b: true }, { t: "." }],
  [{ t: "Most pieces range from tiny grains of dust to chunks as big as a house. A few are as large as mountains." }],
];
export const WORDS = ANSWER.flatMap((para, p) => para.flatMap(seg => seg.t.split(/(?<= )/).map(w => ({ w, b: seg.b, p }))));
