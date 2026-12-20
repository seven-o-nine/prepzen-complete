export type QuestionTag = 'blind-75' | 'leetcode-180' | 'core' | 'hld' | 'de' | 'lld';

export const DSA_ONLY_TAGS: QuestionTag[] = ['blind-75', 'leetcode-180', 'core'];

const LC180_SLUGS = new Set([
  'two-sum', 'contains-duplicate', 'valid-anagram', 'group-anagrams', 'top-k-frequent-elements',
  'product-of-array-except-self', 'longest-consecutive-sequence', 'valid-palindrome',
  'two-sum-ii-input-array-is-sorted', '3sum', 'container-with-most-water', 'trapping-rain-water',
  'best-time-to-buy-and-sell-stock', 'longest-substring-without-repeating-characters',
  'minimum-window-substring', 'valid-parentheses', 'daily-temperatures', 'largest-rectangle-in-histogram',
  'binary-search', 'search-a-2d-matrix', 'koko-eating-bananas', 'find-minimum-in-rotated-sorted-array',
  'search-in-rotated-sorted-array', 'reverse-linked-list', 'merge-two-sorted-lists', 'reorder-list',
  'remove-nth-node-from-end-of-list', 'linked-list-cycle', 'merge-k-sorted-lists', 'lru-cache',
  'invert-binary-tree', 'maximum-depth-of-binary-tree', 'diameter-of-binary-tree', 'balanced-binary-tree',
  'same-tree', 'subtree-of-another-tree', 'lowest-common-ancestor-of-a-binary-search-tree',
  'binary-tree-level-order-traversal', 'validate-binary-search-tree', 'kth-smallest-element-in-a-bst',
  'construct-binary-tree-from-preorder-and-inorder-traversal', 'binary-tree-maximum-path-sum',
  'serialize-and-deserialize-binary-tree', 'kth-largest-element-in-an-array', 'combination-sum',
  'subsets', 'permutations', 'word-search', 'number-of-islands', 'clone-graph',
  'pacific-atlantic-water-flow', 'course-schedule', 'network-delay-time', 'climbing-stairs',
  'house-robber', 'house-robber-ii', 'longest-palindromic-substring', 'palindromic-substrings',
  'decode-ways', 'coin-change', 'maximum-product-subarray', 'word-break',
  'longest-increasing-subsequence', 'unique-paths', 'longest-common-subsequence', 'merge-intervals',
  'insert-interval', 'non-overlapping-intervals', 'meeting-rooms-ii', 'missing-number',
  'counting-bits', 'reverse-bits', 'number-of-1-bits', 'sum-of-two-integers',
]);

export function inferTags(id: string, track: string, leetcodeUrl?: string): QuestionTag[] {
  if (track !== 'DSA') {
    if (track === 'HLD') return ['hld'];
    if (track === 'DE') return ['de'];
    if (track === 'LLD') return ['lld'];
    return [];
  }

  const tags = new Set<QuestionTag>(['core']);
  if (id.startsWith('blind-')) tags.add('blind-75');
  const slugMatch = leetcodeUrl?.match(/problems\/([^/]+)/);
  const slug = slugMatch?.[1] ?? '';
  if (
    LC180_SLUGS.has(slug) ||
    id.includes('two-sum') ||
    id.includes('stock') ||
    id.includes('lru') ||
    id.includes('min-window')
  ) {
    tags.add('leetcode-180');
    tags.add('blind-75');
  }
  return Array.from(tags);
}
