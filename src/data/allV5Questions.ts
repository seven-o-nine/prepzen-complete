import { V5_QUESTIONS, type V5Question } from './v5Catalog';

export const BLIND_75_DSA_QUESTIONS: V5Question[] = [
  {
    id: 'blind-contains-duplicate',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Contains Duplicate (LC 217)',
    topic: 'Arrays & Hashing',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on HashSet for Contains Duplicate (LC 217).',
    leetcodeUrl: 'https://leetcode.com/problems/contains-duplicate/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply HashSet to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: HashSet. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal HashSet',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (HashSet)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for HashSet.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-valid-anagram',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Valid Anagram (LC 242)',
    topic: 'Arrays & Hashing',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Frequency Count for Valid Anagram (LC 242).',
    leetcodeUrl: 'https://leetcode.com/problems/valid-anagram/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Frequency Count to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Frequency Count. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Frequency Count',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Frequency Count)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Frequency Count.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-group-anagrams',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Group Anagrams (LC 49)',
    topic: 'Arrays & Hashing',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Canonical Key for Group Anagrams (LC 49).',
    leetcodeUrl: 'https://leetcode.com/problems/group-anagrams/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Canonical Key to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Canonical Key. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Canonical Key',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Canonical Key)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Canonical Key.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-top-k-frequent-elements',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Top K Frequent Elements (LC 347)',
    topic: 'Arrays & Hashing',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Bucket Sort / Heap for Top K Frequent Elements (LC 347).',
    leetcodeUrl: 'https://leetcode.com/problems/top-k-frequent-elements/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Bucket Sort / Heap to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Bucket Sort / Heap. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Bucket Sort / Heap',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Bucket Sort / Heap)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Bucket Sort / Heap.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-product-of-array-except-self',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Product of Array Except Self (LC 238)',
    topic: 'Arrays & Hashing',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Prefix / Suffix for Product of Array Except Self (LC 238).',
    leetcodeUrl: 'https://leetcode.com/problems/product-of-array-except-self/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Prefix / Suffix to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Prefix / Suffix. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Prefix / Suffix',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Prefix / Suffix)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Prefix / Suffix.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-valid-sudoku',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Valid Sudoku (LC 36)',
    topic: 'Arrays & Hashing',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Bitmask / Sets for Valid Sudoku (LC 36).',
    leetcodeUrl: 'https://leetcode.com/problems/valid-sudoku/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Bitmask / Sets to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Bitmask / Sets. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Bitmask / Sets',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Bitmask / Sets)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Bitmask / Sets.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-longest-consecutive-sequence',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Longest Consecutive Sequence (LC 128)',
    topic: 'Arrays & Hashing',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on HashSet Streak for Longest Consecutive Sequence (LC 128).',
    leetcodeUrl: 'https://leetcode.com/problems/longest-consecutive-sequence/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply HashSet Streak to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: HashSet Streak. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal HashSet Streak',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (HashSet Streak)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for HashSet Streak.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-valid-palindrome',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Valid Palindrome (LC 125)',
    topic: 'Two Pointers',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Converging Pointers for Valid Palindrome (LC 125).',
    leetcodeUrl: 'https://leetcode.com/problems/valid-palindrome/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Converging Pointers to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Converging Pointers. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Converging Pointers',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Converging Pointers)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Converging Pointers.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-two-sum-ii-input-array-is-sorted',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Two Sum II Sorted (LC 167)',
    topic: 'Two Pointers',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Sorted Shrink for Two Sum II Sorted (LC 167).',
    leetcodeUrl: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Sorted Shrink to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Sorted Shrink. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Sorted Shrink',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Sorted Shrink)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Sorted Shrink.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-3sum',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: '3Sum (LC 15)',
    topic: 'Two Pointers',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Sort + Dedupe for 3Sum (LC 15).',
    leetcodeUrl: 'https://leetcode.com/problems/3sum/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Sort + Dedupe to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Sort + Dedupe. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Sort + Dedupe',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Sort + Dedupe)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Sort + Dedupe.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-container-with-most-water',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Container With Most Water (LC 11)',
    topic: 'Two Pointers',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Greedy Shrink for Container With Most Water (LC 11).',
    leetcodeUrl: 'https://leetcode.com/problems/container-with-most-water/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Greedy Shrink to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Greedy Shrink. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Greedy Shrink',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Greedy Shrink)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Greedy Shrink.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-trapping-rain-water',
    track: 'DSA',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Trapping Rain Water (LC 42)',
    topic: 'Two Pointers',
    estMinutes: 45,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Max Left/Right for Trapping Rain Water (LC 42).',
    leetcodeUrl: 'https://leetcode.com/problems/trapping-rain-water/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Max Left/Right to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Max Left/Right. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Max Left/Right',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Max Left/Right)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Max Left/Right.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-longest-substring-without-repeating-characters',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Longest Substring No Repeat (LC 3)',
    topic: 'Sliding Window',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Index Map for Longest Substring No Repeat (LC 3).',
    leetcodeUrl: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Index Map to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Index Map. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Index Map',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Index Map)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Index Map.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-longest-repeating-character-replacement',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Longest Repeating Char Replace (LC 424)',
    topic: 'Sliding Window',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Window Max Freq for Longest Repeating Char Replace (LC 424).',
    leetcodeUrl: 'https://leetcode.com/problems/longest-repeating-character-replacement/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Window Max Freq to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Window Max Freq. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Window Max Freq',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Window Max Freq)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Window Max Freq.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-permutation-in-string',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Permutation in String (LC 567)',
    topic: 'Sliding Window',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Fixed Window for Permutation in String (LC 567).',
    leetcodeUrl: 'https://leetcode.com/problems/permutation-in-string/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Fixed Window to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Fixed Window. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Fixed Window',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Fixed Window)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Fixed Window.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-sliding-window-maximum',
    track: 'DSA',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Sliding Window Maximum (LC 239)',
    topic: 'Sliding Window',
    estMinutes: 45,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Monotonic Deque for Sliding Window Maximum (LC 239).',
    leetcodeUrl: 'https://leetcode.com/problems/sliding-window-maximum/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Monotonic Deque to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Monotonic Deque. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Monotonic Deque',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Monotonic Deque)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Monotonic Deque.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-valid-parentheses',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Valid Parentheses (LC 20)',
    topic: 'Stack',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Matching Stack for Valid Parentheses (LC 20).',
    leetcodeUrl: 'https://leetcode.com/problems/valid-parentheses/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Matching Stack to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Matching Stack. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Matching Stack',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Matching Stack)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Matching Stack.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-daily-temperatures',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Daily Temperatures (LC 739)',
    topic: 'Monotonic Stack',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Next Greater for Daily Temperatures (LC 739).',
    leetcodeUrl: 'https://leetcode.com/problems/daily-temperatures/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Next Greater to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Next Greater. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Next Greater',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Next Greater)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Next Greater.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-largest-rectangle-in-histogram',
    track: 'DSA',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Largest Rectangle in Histogram (LC 84)',
    topic: 'Monotonic Stack',
    estMinutes: 45,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Span Boundaries for Largest Rectangle in Histogram (LC 84).',
    leetcodeUrl: 'https://leetcode.com/problems/largest-rectangle-in-histogram/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Span Boundaries to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Span Boundaries. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Span Boundaries',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Span Boundaries)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Span Boundaries.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-binary-search',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Binary Search (LC 704)',
    topic: 'Binary Search',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Half Interval for Binary Search (LC 704).',
    leetcodeUrl: 'https://leetcode.com/problems/binary-search/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Half Interval to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Half Interval. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Half Interval',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Half Interval)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Half Interval.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-search-a-2d-matrix',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Search a 2D Matrix (LC 74)',
    topic: 'Binary Search',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Flattened Index for Search a 2D Matrix (LC 74).',
    leetcodeUrl: 'https://leetcode.com/problems/search-a-2d-matrix/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Flattened Index to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Flattened Index. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Flattened Index',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Flattened Index)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Flattened Index.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-koko-eating-bananas',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Koko Eating Bananas (LC 875)',
    topic: 'Binary Search',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Answer Space for Koko Eating Bananas (LC 875).',
    leetcodeUrl: 'https://leetcode.com/problems/koko-eating-bananas/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Answer Space to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Answer Space. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Answer Space',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Answer Space)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Answer Space.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-find-minimum-in-rotated-sorted-array',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Find Min in Rotated Array (LC 153)',
    topic: 'Binary Search',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Pivot Halving for Find Min in Rotated Array (LC 153).',
    leetcodeUrl: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Pivot Halving to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Pivot Halving. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Pivot Halving',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Pivot Halving)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Pivot Halving.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-search-in-rotated-sorted-array',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Search in Rotated Array (LC 33)',
    topic: 'Binary Search',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Sorted Half Check for Search in Rotated Array (LC 33).',
    leetcodeUrl: 'https://leetcode.com/problems/search-in-rotated-sorted-array/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Sorted Half Check to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Sorted Half Check. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Sorted Half Check',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Sorted Half Check)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Sorted Half Check.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-reverse-linked-list',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Reverse Linked List (LC 206)',
    topic: 'Linked List',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Pointer Flip for Reverse Linked List (LC 206).',
    leetcodeUrl: 'https://leetcode.com/problems/reverse-linked-list/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Pointer Flip to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Pointer Flip. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Pointer Flip',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Pointer Flip)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Pointer Flip.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-merge-two-sorted-lists',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Merge Two Sorted Lists (LC 21)',
    topic: 'Linked List',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Dummy Head for Merge Two Sorted Lists (LC 21).',
    leetcodeUrl: 'https://leetcode.com/problems/merge-two-sorted-lists/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Dummy Head to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Dummy Head. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Dummy Head',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Dummy Head)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Dummy Head.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-reorder-list',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Reorder List (LC 143)',
    topic: 'Linked List',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Mid + Reverse + Merge for Reorder List (LC 143).',
    leetcodeUrl: 'https://leetcode.com/problems/reorder-list/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Mid + Reverse + Merge to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Mid + Reverse + Merge. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Mid + Reverse + Merge',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Mid + Reverse + Merge)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Mid + Reverse + Merge.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-remove-nth-node-from-end-of-list',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Remove Nth From End (LC 19)',
    topic: 'Linked List',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on N-Gap Pointers for Remove Nth From End (LC 19).',
    leetcodeUrl: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply N-Gap Pointers to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: N-Gap Pointers. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal N-Gap Pointers',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (N-Gap Pointers)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for N-Gap Pointers.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-linked-list-cycle',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Linked List Cycle (LC 141)',
    topic: 'Linked List',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Fast & Slow for Linked List Cycle (LC 141).',
    leetcodeUrl: 'https://leetcode.com/problems/linked-list-cycle/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Fast & Slow to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Fast & Slow. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Fast & Slow',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Fast & Slow)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Fast & Slow.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-merge-k-sorted-lists',
    track: 'DSA',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Merge K Sorted Lists (LC 23)',
    topic: 'Heap / Linked List',
    estMinutes: 45,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Min-Heap K-Way for Merge K Sorted Lists (LC 23).',
    leetcodeUrl: 'https://leetcode.com/problems/merge-k-sorted-lists/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Min-Heap K-Way to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Min-Heap K-Way. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Min-Heap K-Way',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Min-Heap K-Way)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Min-Heap K-Way.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-invert-binary-tree',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Invert Binary Tree (LC 226)',
    topic: 'Trees',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on DFS Swap for Invert Binary Tree (LC 226).',
    leetcodeUrl: 'https://leetcode.com/problems/invert-binary-tree/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply DFS Swap to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: DFS Swap. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal DFS Swap',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (DFS Swap)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for DFS Swap.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-maximum-depth-of-binary-tree',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Maximum Depth of Binary Tree (LC 104)',
    topic: 'Trees',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Postorder DFS for Maximum Depth of Binary Tree (LC 104).',
    leetcodeUrl: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Postorder DFS to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Postorder DFS. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Postorder DFS',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Postorder DFS)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Postorder DFS.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-diameter-of-binary-tree',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Diameter of Binary Tree (LC 543)',
    topic: 'Trees',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Height + Global Max for Diameter of Binary Tree (LC 543).',
    leetcodeUrl: 'https://leetcode.com/problems/diameter-of-binary-tree/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Height + Global Max to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Height + Global Max. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Height + Global Max',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Height + Global Max)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Height + Global Max.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-balanced-binary-tree',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Balanced Binary Tree (LC 110)',
    topic: 'Trees',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Bottom-Up Check for Balanced Binary Tree (LC 110).',
    leetcodeUrl: 'https://leetcode.com/problems/balanced-binary-tree/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Bottom-Up Check to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Bottom-Up Check. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Bottom-Up Check',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Bottom-Up Check)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Bottom-Up Check.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-same-tree',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Same Tree (LC 100)',
    topic: 'Trees',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Structural DFS for Same Tree (LC 100).',
    leetcodeUrl: 'https://leetcode.com/problems/same-tree/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Structural DFS to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Structural DFS. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Structural DFS',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Structural DFS)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Structural DFS.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-subtree-of-another-tree',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Subtree of Another Tree (LC 572)',
    topic: 'Trees',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Subtree Match for Subtree of Another Tree (LC 572).',
    leetcodeUrl: 'https://leetcode.com/problems/subtree-of-another-tree/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Subtree Match to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Subtree Match. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Subtree Match',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Subtree Match)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Subtree Match.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-lowest-common-ancestor-of-a-binary-search-tree',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'LCA of BST (LC 235)',
    topic: 'Trees',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Split Property for LCA of BST (LC 235).',
    leetcodeUrl: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Split Property to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Split Property. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Split Property',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Split Property)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Split Property.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-binary-tree-level-order-traversal',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Level Order Traversal (LC 102)',
    topic: 'Trees',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on BFS Queue for Level Order Traversal (LC 102).',
    leetcodeUrl: 'https://leetcode.com/problems/binary-tree-level-order-traversal/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply BFS Queue to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: BFS Queue. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal BFS Queue',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (BFS Queue)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for BFS Queue.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-validate-binary-search-tree',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Validate BST (LC 98)',
    topic: 'Trees',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Min/Max Bounds for Validate BST (LC 98).',
    leetcodeUrl: 'https://leetcode.com/problems/validate-binary-search-tree/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Min/Max Bounds to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Min/Max Bounds. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Min/Max Bounds',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Min/Max Bounds)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Min/Max Bounds.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-kth-smallest-element-in-a-bst',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Kth Smallest in BST (LC 230)',
    topic: 'Trees',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Inorder DFS for Kth Smallest in BST (LC 230).',
    leetcodeUrl: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Inorder DFS to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Inorder DFS. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Inorder DFS',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Inorder DFS)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Inorder DFS.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-construct-binary-tree-from-preorder-and-inorder-traversal',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Construct Tree Pre/Inorder (LC 105)',
    topic: 'Trees',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Index Map Split for Construct Tree Pre/Inorder (LC 105).',
    leetcodeUrl: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Index Map Split to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Index Map Split. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Index Map Split',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Index Map Split)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Index Map Split.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-binary-tree-maximum-path-sum',
    track: 'DSA',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Binary Tree Max Path Sum (LC 124)',
    topic: 'Trees',
    estMinutes: 45,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Gain Clamping for Binary Tree Max Path Sum (LC 124).',
    leetcodeUrl: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Gain Clamping to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Gain Clamping. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Gain Clamping',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Gain Clamping)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Gain Clamping.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-serialize-and-deserialize-binary-tree',
    track: 'DSA',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Serialize & Deserialize Tree (LC 297)',
    topic: 'Trees',
    estMinutes: 45,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Preorder Codec for Serialize & Deserialize Tree (LC 297).',
    leetcodeUrl: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Preorder Codec to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Preorder Codec. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Preorder Codec',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Preorder Codec)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Preorder Codec.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-kth-largest-element-in-an-array',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Kth Largest in Array (LC 215)',
    topic: 'Heap',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Min-Heap K for Kth Largest in Array (LC 215).',
    leetcodeUrl: 'https://leetcode.com/problems/kth-largest-element-in-an-array/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Min-Heap K to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Min-Heap K. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Min-Heap K',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Min-Heap K)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Min-Heap K.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-combination-sum',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Combination Sum (LC 39)',
    topic: 'Backtracking',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Pick / Skip for Combination Sum (LC 39).',
    leetcodeUrl: 'https://leetcode.com/problems/combination-sum/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Pick / Skip to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Pick / Skip. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Pick / Skip',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Pick / Skip)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Pick / Skip.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-subsets',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Subsets (LC 78)',
    topic: 'Backtracking',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Power Set for Subsets (LC 78).',
    leetcodeUrl: 'https://leetcode.com/problems/subsets/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Power Set to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Power Set. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Power Set',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Power Set)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Power Set.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-permutations',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Permutations (LC 46)',
    topic: 'Backtracking',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Swap Recursion for Permutations (LC 46).',
    leetcodeUrl: 'https://leetcode.com/problems/permutations/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Swap Recursion to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Swap Recursion. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Swap Recursion',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Swap Recursion)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Swap Recursion.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-word-search',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Word Search (LC 79)',
    topic: 'Backtracking',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Grid DFS + Visited for Word Search (LC 79).',
    leetcodeUrl: 'https://leetcode.com/problems/word-search/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Grid DFS + Visited to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Grid DFS + Visited. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Grid DFS + Visited',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Grid DFS + Visited)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Grid DFS + Visited.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-number-of-islands',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Number of Islands (LC 200)',
    topic: 'Graphs',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Flood Fill BFS/DFS for Number of Islands (LC 200).',
    leetcodeUrl: 'https://leetcode.com/problems/number-of-islands/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Flood Fill BFS/DFS to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Flood Fill BFS/DFS. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Flood Fill BFS/DFS',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Flood Fill BFS/DFS)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Flood Fill BFS/DFS.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-clone-graph',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Clone Graph (LC 133)',
    topic: 'Graphs',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Node Map DFS for Clone Graph (LC 133).',
    leetcodeUrl: 'https://leetcode.com/problems/clone-graph/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Node Map DFS to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Node Map DFS. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Node Map DFS',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Node Map DFS)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Node Map DFS.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-pacific-atlantic-water-flow',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Pacific Atlantic Water Flow (LC 417)',
    topic: 'Graphs',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Reverse Multi-BFS for Pacific Atlantic Water Flow (LC 417).',
    leetcodeUrl: 'https://leetcode.com/problems/pacific-atlantic-water-flow/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Reverse Multi-BFS to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Reverse Multi-BFS. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Reverse Multi-BFS',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Reverse Multi-BFS)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Reverse Multi-BFS.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-course-schedule',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Course Schedule (LC 207)',
    topic: 'Graphs',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Topo Sort / Kahn for Course Schedule (LC 207).',
    leetcodeUrl: 'https://leetcode.com/problems/course-schedule/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Topo Sort / Kahn to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Topo Sort / Kahn. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Topo Sort / Kahn',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Topo Sort / Kahn)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Topo Sort / Kahn.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-network-delay-time',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Network Delay Time (LC 743)',
    topic: 'Graphs',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Dijkstra Min-Heap for Network Delay Time (LC 743).',
    leetcodeUrl: 'https://leetcode.com/problems/network-delay-time/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Dijkstra Min-Heap to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Dijkstra Min-Heap. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Dijkstra Min-Heap',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Dijkstra Min-Heap)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Dijkstra Min-Heap.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-climbing-stairs',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Climbing Stairs (LC 70)',
    topic: '1D DP',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Fibonacci State for Climbing Stairs (LC 70).',
    leetcodeUrl: 'https://leetcode.com/problems/climbing-stairs/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Fibonacci State to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Fibonacci State. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Fibonacci State',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Fibonacci State)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Fibonacci State.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-house-robber',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'House Robber (LC 198)',
    topic: '1D DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Skip vs Rob for House Robber (LC 198).',
    leetcodeUrl: 'https://leetcode.com/problems/house-robber/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Skip vs Rob to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Skip vs Rob. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Skip vs Rob',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Skip vs Rob)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Skip vs Rob.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-house-robber-ii',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'House Robber II (LC 213)',
    topic: '1D DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Two Ranges for House Robber II (LC 213).',
    leetcodeUrl: 'https://leetcode.com/problems/house-robber-ii/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Two Ranges to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Two Ranges. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Two Ranges',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Two Ranges)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Two Ranges.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-longest-palindromic-substring',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Longest Palindromic Substring (LC 5)',
    topic: 'DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Expand Center for Longest Palindromic Substring (LC 5).',
    leetcodeUrl: 'https://leetcode.com/problems/longest-palindromic-substring/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Expand Center to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Expand Center. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Expand Center',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Expand Center)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Expand Center.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-palindromic-substrings',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Palindromic Substrings (LC 647)',
    topic: 'DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Center Count for Palindromic Substrings (LC 647).',
    leetcodeUrl: 'https://leetcode.com/problems/palindromic-substrings/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Center Count to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Center Count. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Center Count',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Center Count)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Center Count.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-decode-ways',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Decode Ways (LC 91)',
    topic: '1D DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on 1/2-Digit Transitions for Decode Ways (LC 91).',
    leetcodeUrl: 'https://leetcode.com/problems/decode-ways/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply 1/2-Digit Transitions to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: 1/2-Digit Transitions. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal 1/2-Digit Transitions',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (1/2-Digit Transitions)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for 1/2-Digit Transitions.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-coin-change',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Coin Change (LC 322)',
    topic: 'DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Unbounded Knapsack for Coin Change (LC 322).',
    leetcodeUrl: 'https://leetcode.com/problems/coin-change/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Unbounded Knapsack to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Unbounded Knapsack. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Unbounded Knapsack',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Unbounded Knapsack)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Unbounded Knapsack.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-maximum-product-subarray',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Maximum Product Subarray (LC 152)',
    topic: 'DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Min & Max Track for Maximum Product Subarray (LC 152).',
    leetcodeUrl: 'https://leetcode.com/problems/maximum-product-subarray/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Min & Max Track to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Min & Max Track. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Min & Max Track',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Min & Max Track)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Min & Max Track.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-word-break',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Word Break (LC 139)',
    topic: 'DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on BFS / DP Cut for Word Break (LC 139).',
    leetcodeUrl: 'https://leetcode.com/problems/word-break/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply BFS / DP Cut to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: BFS / DP Cut. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal BFS / DP Cut',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (BFS / DP Cut)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for BFS / DP Cut.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-longest-increasing-subsequence',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Longest Increasing Subsequence (LC 300)',
    topic: 'DP / Binary Search',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Patience Tails for Longest Increasing Subsequence (LC 300).',
    leetcodeUrl: 'https://leetcode.com/problems/longest-increasing-subsequence/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Patience Tails to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Patience Tails. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Patience Tails',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Patience Tails)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Patience Tails.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-unique-paths',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Unique Paths (LC 62)',
    topic: '2D DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Grid Roll for Unique Paths (LC 62).',
    leetcodeUrl: 'https://leetcode.com/problems/unique-paths/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Grid Roll to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Grid Roll. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Grid Roll',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Grid Roll)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Grid Roll.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-longest-common-subsequence',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Longest Common Subsequence (LC 1143)',
    topic: '2D DP',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on LCS Table for Longest Common Subsequence (LC 1143).',
    leetcodeUrl: 'https://leetcode.com/problems/longest-common-subsequence/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply LCS Table to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: LCS Table. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal LCS Table',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (LCS Table)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for LCS Table.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-merge-intervals',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Merge Intervals (LC 56)',
    topic: 'Intervals',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Sort + Overlap for Merge Intervals (LC 56).',
    leetcodeUrl: 'https://leetcode.com/problems/merge-intervals/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Sort + Overlap to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Sort + Overlap. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Sort + Overlap',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Sort + Overlap)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Sort + Overlap.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-insert-interval',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Insert Interval (LC 57)',
    topic: 'Intervals',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Three-Phase Sweep for Insert Interval (LC 57).',
    leetcodeUrl: 'https://leetcode.com/problems/insert-interval/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Three-Phase Sweep to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Three-Phase Sweep. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Three-Phase Sweep',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Three-Phase Sweep)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Three-Phase Sweep.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-non-overlapping-intervals',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Non-overlapping Intervals (LC 435)',
    topic: 'Greedy',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Earliest End for Non-overlapping Intervals (LC 435).',
    leetcodeUrl: 'https://leetcode.com/problems/non-overlapping-intervals/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Earliest End to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Earliest End. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Earliest End',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Earliest End)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Earliest End.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-meeting-rooms-ii',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Meeting Rooms II (LC 253)',
    topic: 'Intervals / Heap',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Min-Heap End for Meeting Rooms II (LC 253).',
    leetcodeUrl: 'https://leetcode.com/problems/meeting-rooms-ii/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Min-Heap End to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Min-Heap End. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Min-Heap End',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Min-Heap End)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Min-Heap End.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-missing-number',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Missing Number (LC 268)',
    topic: 'Bit Manipulation',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on XOR / Gauss for Missing Number (LC 268).',
    leetcodeUrl: 'https://leetcode.com/problems/missing-number/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply XOR / Gauss to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: XOR / Gauss. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal XOR / Gauss',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (XOR / Gauss)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for XOR / Gauss.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-counting-bits',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Counting Bits (LC 338)',
    topic: 'Bit Manipulation',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on i & (i-1) for Counting Bits (LC 338).',
    leetcodeUrl: 'https://leetcode.com/problems/counting-bits/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply i & (i-1) to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: i & (i-1). State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal i & (i-1)',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (i & (i-1))',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for i & (i-1).', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-reverse-bits',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Reverse Bits (LC 190)',
    topic: 'Bit Manipulation',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Shift Accumulate for Reverse Bits (LC 190).',
    leetcodeUrl: 'https://leetcode.com/problems/reverse-bits/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Shift Accumulate to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Shift Accumulate. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Shift Accumulate',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Shift Accumulate)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Shift Accumulate.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-number-of-1-bits',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Number of 1 Bits (LC 191)',
    topic: 'Bit Manipulation',
    estMinutes: 20,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on Brian Kernighan for Number of 1 Bits (LC 191).',
    leetcodeUrl: 'https://leetcode.com/problems/number-of-1-bits/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply Brian Kernighan to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: Brian Kernighan. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Brian Kernighan',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (Brian Kernighan)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for Brian Kernighan.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  },
  {
    id: 'blind-sum-of-two-integers',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Sum of Two Integers (LC 371)',
    topic: 'Bit Manipulation',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    summary: 'Blind 75 / Core interview problem focusing on XOR + Carry for Sum of Two Integers (LC 371).',
    leetcodeUrl: 'https://leetcode.com/problems/sum-of-two-integers/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify input bounds, duplicates, empty/null cases, and whether in-place mutation is allowed.',
      'Start with the brute-force baseline and identify the repeated work.',
      'Apply XOR + Carry to reduce time/space complexity and dry-run edge cases.'
    ],
    tricks: [
      'Pattern cue: XOR + Carry. State the invariant before writing code.'
    ],
    drawbacks: [
      'Watch out for integer overflow, off-by-one boundaries, and extra memory on N = 10^5.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal XOR + Carry',
        complexity: 'Time: O(N) / O(N log N) · Space: O(N) or O(1)',
        drawback: 'Verify constraint-specific edge cases (duplicates, disconnected components, or negative weights).',
        whatIfDifferent: 'If input is a stream or memory is capped, adapt the state structure accordingly.',
        code: [
          'public Object solve(int[] nums) {',
          '  // 1. Validate edge cases & initialize state (XOR + Carry)',
          '  int left = 0, right = nums.length - 1;',
          '  while (left <= right) {',
          '    // 2. Update invariant & track best answer',
          '    left++;',
          '  }',
          '  return best;',
          '}'
        ],
        arraySample: ['0', '1', '2', '3', '4', '5'],
        steps: [
          { line: 2, left: 0, right: 5, note: 'Initialize pointers/state for XOR + Carry.', state: 'Ready' },
          { line: 5, left: 1, right: 4, note: 'Advance and maintain invariant.', state: 'In Progress' },
          { line: 8, left: 5, right: 5, note: 'Return optimal result.', state: 'Done' }
        ]
      }
    ]
  }
];

export const ALL_V5_QUESTIONS: V5Question[] = [
  ...V5_QUESTIONS,
  ...BLIND_75_DSA_QUESTIONS,
];
