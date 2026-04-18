function normalizeTitle(title = '') {
  return String(title).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildTrigrams(text = '') {
  const padded = `  ${normalizeTitle(text)}  `;
  const trigrams = new Set();

  for (let index = 0; index < padded.length - 2; index += 1) {
    trigrams.add(padded.slice(index, index + 3));
  }

  return trigrams;
}

function similarityScore(left = '', right = '') {
  const normalizedLeft = normalizeTitle(left);
  const normalizedRight = normalizeTitle(right);

  if (!normalizedLeft || !normalizedRight) {
    return 0;
  }

  if (normalizedLeft === normalizedRight) {
    return 1;
  }

  const leftTokens = new Set(normalizedLeft.split(' ').filter(Boolean));
  const rightTokens = new Set(normalizedRight.split(' ').filter(Boolean));
  const sharedTokens = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const tokenUnion = new Set([...leftTokens, ...rightTokens]).size;
  const tokenSimilarity = tokenUnion === 0 ? 0 : sharedTokens / tokenUnion;

  const leftTrigrams = buildTrigrams(normalizedLeft);
  const rightTrigrams = buildTrigrams(normalizedRight);
  const sharedTrigrams = [...leftTrigrams].filter((token) => rightTrigrams.has(token)).length;
  const trigramDenominator = leftTrigrams.size + rightTrigrams.size;
  const trigramSimilarity = trigramDenominator === 0 ? 0 : (2 * sharedTrigrams) / trigramDenominator;

  return Number((tokenSimilarity * 0.4 + trigramSimilarity * 0.6).toFixed(4));
}

export function deduplicateByTitle(items = [], threshold = 0.85) {
  const uniqueItems = [];

  for (const item of items) {
    const isDuplicate = uniqueItems.some((existingItem) => similarityScore(existingItem.title, item.title) >= threshold);
    if (!isDuplicate) {
      uniqueItems.push(item);
    }
  }

  return uniqueItems;
}

export function getTitleSimilarity(left = '', right = '') {
  return similarityScore(left, right);
}
