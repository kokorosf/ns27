// Checks that what Claude quotes really is on the page we fetched.
// Keenable returns pages as markdown, so formatting characters, link syntax,
// typographic quotes and line breaks are normalised away before comparing.

export function normalizeForMatch(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // [text](url) -> text
    .replace(/[*_`#>|]/g, " ") // markdown emphasis, headings, quotes, tables
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„‟″]/g, '"')
    .replace(/[‐-―−]/g, "-")
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Most characters an ellipsis in a quote may stand for. */
const MAX_ELLIPSIS_GAP = 400;

/** True when `quote` appears in `pageText`, ignoring formatting, case and spacing. Quotes under 12 characters never count. */
export function quoteAppears(quote: string, pageText: string): boolean {
  const q = normalizeForMatch(quote).replace(/^["'.…\s]+|["'.…\s]+$/g, "").replace(/\.\.\.|…/g, " ");
  if (q.length < 12) return false;
  const page = normalizeForMatch(pageText);
  // An ellipsis in the quote means "these parts, in this order". Each part must be a real phrase (12+ characters) and
  // close to the one before, so a rule can't be stitched together from scattered words ("must … not … received").
  const parts = q.split(/\s{2,}/).map((p) => p.trim()).filter((p) => p.length > 0);
  if (parts.length > 1 && parts.some((p) => p.length < 12)) return false;
  let from = 0;
  for (const [i, part] of parts.entries()) {
    const at = page.indexOf(part, from);
    if (at < 0) return false;
    if (i > 0 && at - from > MAX_ELLIPSIS_GAP) return false;
    from = at + part.length;
  }
  return true;
}

/** True when the number (e.g. 453 or 1 818) is written somewhere in the text. */
export function numberAppears(n: number, text: string): boolean {
  const digits = String(n);
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, "[ ,.  ]?");
  return new RegExp(`(^|[^\\d])${grouped}([^\\d]|$)`).test(text);
}
