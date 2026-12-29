// The decoder's arithmetic. The build copies this file into the page, so page and tests run the same code.
const HE = "אבגדהוזחטיכלמנסעפצקרשת", HF = "ךםןףץ", HB = "כמנפצ", GR = "αβγδεϝζηθικλμνξοπϟρστυφχψωϡ";
const rank = i => (i % 9 + 1) * 10 ** Math.floor(i / 9);
const latin = c => c.charCodeAt(0) - 96;
export const SYSTEMS = {
  latin: [
    ["Place in the alphabet", "A is 1, Z is 26", c => latin(c)],
    ["One to nine", "After I = 9 the count starts again", c => (latin(c) - 1) % 9 + 1],
    ["Counted from the end", "Z is 1, A is 26", c => 27 - latin(c)]],
  hebrew: [
    ["Standard value", "Mispar hechrachi", c => rank(HE.indexOf(HF.includes(c) ? HB[HF.indexOf(c)] : c))],
    ["Large value", "Mispar gadol: final letters count 500 to 900", c => HF.includes(c) ? 500 + 100 * HF.indexOf(c) : rank(HE.indexOf(c))],
    ["Place in the alphabet", "Mispar siduri", c => HE.indexOf(HF.includes(c) ? HB[HF.indexOf(c)] : c) + 1],
    ["Small value", "Mispar katan: the zeros fall away", c => HE.indexOf(HF.includes(c) ? HB[HF.indexOf(c)] : c) % 9 + 1]],
  greek: [["Isopsephy", "The Greek letters as numerals", c => rank(GR.indexOf(c))]]
};
export function letters(text) {
  const t = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/ς/g, "σ").replace(/[ϛϜ]/g, "ϝ").replace(/ϙ/g, "ϟ").replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/ß/g, "ss");
  const got = { latin: [...t].filter(c => /[a-z]/.test(c)), hebrew: [...t].filter(c => (HE + HF).includes(c)), greek: [...t].filter(c => GR.includes(c)) };
  const script = Object.keys(got).sort((a, b) => got[b].length - got[a].length)[0];
  return { script, list: got[script] };
}
// Adding digits until one is left, in any counting system. In base 10 it is the remainder after dividing by nine.
export const root = (n, base = 10) => n ? 1 + (n - 1) % (base - 1) : 0;
// Where doubling leads from every digit: the figure of vortex mathematics, for any base.
export function circuits(base = 10) {
  const seen = new Set(), out = [];
  for (let d = 1; d < base; d++) if (!seen.has(d)) { const c = []; let x = d; while (!seen.has(x)) { seen.add(x); c.push(x); x = root(2 * x, base); } out.push(c); }
  return out;
}
export function decode(text) {
  const s = text.trim();
  if (/^[\d][\d.,\s]*$/.test(s)) {
    const digits = s.replace(/\D/g, "").slice(0, 15), n = Number(digits);
    return { kind: "number", script: "number", total: n, value: parseFloat(s.replace(/\s/g, "").replace(",", ".")), list: [...digits], rows: [], root: root(n) };
  }
  const { script, list } = letters(s);
  if (!list.length) return null;
  const rows = SYSTEMS[script].map(([name, note, f]) => { const v = list.map(f), sum = v.reduce((a, b) => a + b, 0); return { name, note, values: v, sum, root: root(sum) }; });
  return { kind: "word", script, list, rows, total: rows[0].sum, root: rows[0].root };
}
export function note(hz) {
  if (!(hz >= 20 && hz <= 20000)) return null;
  const m = 69 + 12 * Math.log2(hz / 440), k = Math.round(m);
  return { name: ["C", "C sharp", "D", "D sharp", "E", "F", "F sharp", "G", "G sharp", "A", "A sharp", "B"][k % 12] + (Math.floor(k / 12) - 1), cents: Math.round((m - k) * 100) };
}
