// A language model can swap two digits. Before an answer is shown, every amount in it
// is looked up in what the shop's records said; amounts nobody gave are sent back once.
const latin = (s: string) => s.replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
const numbers = (s: string): number[] => (latin(s).match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map(n => Number(n.replace(/,/g, ''))).filter(Number.isFinite);

/** Amounts in `answer` that are in none of the `sources`, give or take rounding. */
export const strangeFigures = (answer: string, sources: string[]): number[] => {
  const known = [...new Set(sources.flatMap(numbers))];
  const near = (n: number, k: number) => Math.abs(n - k) <= (Number.isInteger(n) ? 1 : 0.06);
  // Links, dates and clock times are not amounts.
  const text = latin(answer).replace(/https?:\/\/\S+/g, ' ').replace(/\d{4}-\d{2}-\d{2}/g, ' ').replace(/\d{1,2}:\d{2}/g, ' ');
  return [...new Set(numbers(text))].filter(n => n >= 100 && n !== 999 && !(Number.isInteger(n) && n >= 1990 && n <= 2100) && !known.some(k => near(n, k)));
};
