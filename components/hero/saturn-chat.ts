// The sample Saturn session shown across the site: the note added at 31s, and the
// Clip Bot exchange on the homepage demo and the Features page. Matches public/sample-notes.pdf.
export const NOTE = "The rings are billions of pieces of ice and rock, not one solid disc.";
export const NOTE_SECONDS = 31;
// Facts from NASA’s Saturn page (https://science.nasa.gov/saturn/facts/).
export const QUESTION = "Are Saturn’s rings solid?";
export const ANSWER: { t: string; b?: boolean }[][] = [
  [{ t: "No. From far away they look like solid bands, but they’re made of " }, { t: "billions of separate pieces of ice and rock", b: true }, { t: "." }],
  [{ t: "Most pieces range from tiny grains of dust to chunks as big as a house. A few are as large as mountains." }],
  [{ t: "Each one orbits Saturn on its own path." }],
];
// The answer as words that remember their paragraph and weight, so it can stream in.
export const WORDS = ANSWER.flatMap((para, p) => para.flatMap(seg => seg.t.split(/(?<= )/).map(w => ({ w, b: seg.b, p }))));
