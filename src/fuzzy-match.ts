/**
 * Word-based fuzzy match: split the query on spaces; each query word must
 * appear as a substring of at least one target token (provider name or
 * model name). Order-independent: "openrou nemo" and "nemo openrou" match
 * the same models. A concatenated string like "openrounemo" matches
 * nothing, mirroring the stock OpenCode model selector where space
 * separates words.
 */
export function fuzzyMatch(query: string, target: string): boolean {
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  // Split both query and target on spaces AND on non-alphanumeric
  // characters so that hyphenated/dotted identifiers like "glm-5.3" yield
  // tokens ["glm", "5", "3"]. Each query word must appear as a substring of
  // at least one target token (not just a prefix), so "glm 5" matches
  // "glm-5.3" and partial words like "nem" match "nemotron". A concatenated
  // string like "openrounemo" matches nothing.
  const queryWords = q.split(/[\s\-_.]+/).filter(Boolean);
  if (queryWords.length === 0) return true;
  const targetTokens = t.split(/[\s\-_.]+/).filter(Boolean);
  return queryWords.every((queryWord) =>
    targetTokens.some((targetToken) => targetToken.includes(queryWord)),
  );
}
