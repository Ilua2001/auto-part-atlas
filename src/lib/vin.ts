/** Clean OCR text into a VIN: uppercase, strip junk, O/Q→0, I→1, pick a 17-char code. */
export function extractVin(raw: string): string {
  const fix = (s: string) => s.replace(/[OQ]/g, '0').replace(/I/g, '1');
  const upper = raw.toUpperCase().replace(/\bVIN\b[:#№]?/g, ' ');
  // Tokens split by whitespace first, so a VIN isn't glued to neighbouring words.
  const tokens = upper.split(/\s+/).map((t) => fix(t.replace(/[^A-Z0-9]/g, '')));
  const exact = tokens.find((t) => t.length === 17);
  if (exact) return exact;
  const joined = fix(upper.replace(/[^A-Z0-9]/g, ''));
  const m = joined.match(/[A-HJ-NPR-Z0-9]{17}/);
  if (m && /\d/.test(m[0]) && /[A-Z]/.test(m[0])) return m[0];
  const longest = tokens.reduce((a, b) => (b.length > a.length ? b : a), '');
  return (longest || joined).slice(0, 17);
}
