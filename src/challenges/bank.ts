import type { Challenge, ChallengeDifficulty } from './types'

export const CHALLENGES: Challenge[] = [
  {
    id: 'add-two',
    title: 'Add Two Numbers',
    difficulty: 'easy',
    prompt:
      'Write a function `add(a, b)` that returns the sum of two integers.',
    examples: [
      { input: 'add(2, 3)', output: '5' },
      { input: 'add(-1, 7)', output: '6' },
    ],
    starterCode: `def add(a, b):
    # your code here
    pass
`,
    testScript: `
assert add(2, 3) == 5
assert add(-1, 7) == 6
assert add(0, 0) == 0
`,
  },
  {
    id: 'reverse-string',
    title: 'Reverse a String',
    difficulty: 'easy',
    prompt:
      'Write a function `reverse_string(s)` that returns the reverse of a string.',
    examples: [
      { input: 'reverse_string("hello")', output: '"olleh"' },
      { input: 'reverse_string("")', output: '""' },
    ],
    starterCode: `def reverse_string(s):
    # your code here
    pass
`,
    testScript: `
assert reverse_string("hello") == "olleh"
assert reverse_string("") == ""
assert reverse_string("a") == "a"
`,
  },
  {
    id: 'count-vowels',
    title: 'Count Vowels',
    difficulty: 'easy',
    prompt:
      'Write a function `count_vowels(s)` that returns how many vowels (a, e, i, o, u — case insensitive) appear in a string.',
    examples: [
      { input: 'count_vowels("hello")', output: '2' },
      { input: 'count_vowels("xyz")', output: '0' },
    ],
    starterCode: `def count_vowels(s):
    # your code here
    pass
`,
    testScript: `
assert count_vowels("hello") == 2
assert count_vowels("xyz") == 0
assert count_vowels("AEIOU") == 5
assert count_vowels("") == 0
`,
  },
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'medium',
    prompt:
      'Write a function `two_sum(nums, target)` that returns the indices of two numbers adding up to `target`. Assume exactly one solution exists.',
    examples: [
      { input: 'two_sum([2, 7, 11, 15], 9)', output: '[0, 1]' },
      { input: 'two_sum([3, 2, 4], 6)', output: '[1, 2]' },
    ],
    starterCode: `def two_sum(nums, target):
    # your code here
    pass
`,
    testScript: `
assert two_sum([2, 7, 11, 15], 9) == [0, 1]
assert two_sum([3, 2, 4], 6) == [1, 2]
assert two_sum([3, 3], 6) == [0, 1]
`,
  },
  {
    id: 'is-palindrome',
    title: 'Valid Palindrome',
    difficulty: 'medium',
    prompt:
      'Write a function `is_palindrome(s)` that returns `True` if a string reads the same forward and backward (ignore case and non-alphanumeric characters).',
    examples: [
      { input: 'is_palindrome("A man, a plan, a canal: Panama")', output: 'True' },
      { input: 'is_palindrome("race a car")', output: 'False' },
    ],
    starterCode: `def is_palindrome(s):
    # your code here
    pass
`,
    testScript: `
assert is_palindrome("A man, a plan, a canal: Panama") is True
assert is_palindrome("race a car") is False
assert is_palindrome(" ") is True
assert is_palindrome("0P") is False
`,
  },
  {
    id: 'max-subarray-sum',
    title: 'Maximum Subarray Sum',
    difficulty: 'medium',
    prompt:
      'Write a function `max_subarray_sum(nums)` that returns the largest sum of any contiguous subarray (Kadane\'s algorithm).',
    examples: [
      { input: 'max_subarray_sum([-2, 1, -3, 4, -1, 2, 1, -5, 4])', output: '6' },
      { input: 'max_subarray_sum([1])', output: '1' },
    ],
    starterCode: `def max_subarray_sum(nums):
    # your code here
    pass
`,
    testScript: `
assert max_subarray_sum([-2, 1, -3, 4, -1, 2, 1, -5, 4]) == 6
assert max_subarray_sum([1]) == 1
assert max_subarray_sum([5, 4, -1, 7, 8]) == 23
`,
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'hard',
    prompt:
      'Write a function `binary_search(nums, target)` that returns the index of `target` in a sorted list, or `-1` if not found.',
    examples: [
      { input: 'binary_search([-1, 0, 3, 5, 9, 12], 9)', output: '4' },
      { input: 'binary_search([-1, 0, 3, 5, 9, 12], 2)', output: '-1' },
    ],
    starterCode: `def binary_search(nums, target):
    # your code here
    pass
`,
    testScript: `
assert binary_search([-1, 0, 3, 5, 9, 12], 9) == 4
assert binary_search([-1, 0, 3, 5, 9, 12], 2) == -1
assert binary_search([5], 5) == 0
assert binary_search([], 1) == -1
`,
  },
  {
    id: 'merge-sorted',
    title: 'Merge Sorted Lists',
    difficulty: 'hard',
    prompt:
      'Write a function `merge_sorted(a, b)` that merges two sorted lists into one sorted list.',
    examples: [
      { input: 'merge_sorted([1, 3, 5], [2, 4, 6])', output: '[1, 2, 3, 4, 5, 6]' },
      { input: 'merge_sorted([], [1])', output: '[1]' },
    ],
    starterCode: `def merge_sorted(a, b):
    # your code here
    pass
`,
    testScript: `
assert merge_sorted([1, 3, 5], [2, 4, 6]) == [1, 2, 3, 4, 5, 6]
assert merge_sorted([], [1]) == [1]
assert merge_sorted([1], []) == [1]
assert merge_sorted([], []) == []
`,
  },
  {
    id: 'sum-list',
    title: 'Sum of a List',
    difficulty: 'easy',
    prompt:
      'Write a function `sum_list(nums)` that returns the sum of all numbers in a list. Do not use the built-in `sum`.',
    examples: [
      { input: 'sum_list([1, 2, 3])', output: '6' },
      { input: 'sum_list([])', output: '0' },
    ],
    starterCode: `def sum_list(nums):
    # your code here
    pass
`,
    testScript: `
assert sum_list([1, 2, 3]) == 6
assert sum_list([]) == 0
assert sum_list([-1, 1]) == 0
assert sum_list([10]) == 10
`,
  },
  {
    id: 'find-max',
    title: 'Find the Maximum',
    difficulty: 'easy',
    prompt:
      'Write a function `find_max(nums)` that returns the largest number in a non-empty list. Do not use the built-in `max`.',
    examples: [
      { input: 'find_max([3, 1, 4, 1, 5])', output: '5' },
      { input: 'find_max([-7, -3, -9])', output: '-3' },
    ],
    starterCode: `def find_max(nums):
    # your code here
    pass
`,
    testScript: `
assert find_max([3, 1, 4, 1, 5]) == 5
assert find_max([-7, -3, -9]) == -3
assert find_max([42]) == 42
`,
  },
  {
    id: 'fizzbuzz',
    title: 'FizzBuzz',
    difficulty: 'easy',
    prompt:
      'Write a function `fizzbuzz(n)` that returns "Fizz" if `n` is divisible by 3, "Buzz" if divisible by 5, "FizzBuzz" if divisible by both, otherwise the number as a string.',
    examples: [
      { input: 'fizzbuzz(3)', output: '"Fizz"' },
      { input: 'fizzbuzz(15)', output: '"FizzBuzz"' },
      { input: 'fizzbuzz(7)', output: '"7"' },
    ],
    starterCode: `def fizzbuzz(n):
    # your code here
    pass
`,
    testScript: `
assert fizzbuzz(3) == "Fizz"
assert fizzbuzz(5) == "Buzz"
assert fizzbuzz(15) == "FizzBuzz"
assert fizzbuzz(7) == "7"
assert fizzbuzz(30) == "FizzBuzz"
`,
  },
  {
    id: 'fibonacci',
    title: 'Fibonacci Number',
    difficulty: 'medium',
    prompt:
      'Write a function `fib(n)` that returns the n-th Fibonacci number, where `fib(0) = 0` and `fib(1) = 1`.',
    examples: [
      { input: 'fib(0)', output: '0' },
      { input: 'fib(6)', output: '8' },
    ],
    starterCode: `def fib(n):
    # your code here
    pass
`,
    testScript: `
assert fib(0) == 0
assert fib(1) == 1
assert fib(6) == 8
assert fib(10) == 55
`,
  },
  {
    id: 'is-anagram',
    title: 'Valid Anagram',
    difficulty: 'medium',
    prompt:
      'Write a function `is_anagram(a, b)` that returns `True` if string `b` is an anagram of string `a` (same letters, any order).',
    examples: [
      { input: 'is_anagram("anagram", "nagaram")', output: 'True' },
      { input: 'is_anagram("rat", "car")', output: 'False' },
    ],
    starterCode: `def is_anagram(a, b):
    # your code here
    pass
`,
    testScript: `
assert is_anagram("anagram", "nagaram") is True
assert is_anagram("rat", "car") is False
assert is_anagram("", "") is True
assert is_anagram("ab", "abc") is False
`,
  },
  {
    id: 'first-unique',
    title: 'First Unique Character',
    difficulty: 'medium',
    prompt:
      'Write a function `first_unique(s)` that returns the index of the first non-repeating character in a string, or `-1` if none exists.',
    examples: [
      { input: 'first_unique("leetcode")', output: '0' },
      { input: 'first_unique("aabb")', output: '-1' },
    ],
    starterCode: `def first_unique(s):
    # your code here
    pass
`,
    testScript: `
assert first_unique("leetcode") == 0
assert first_unique("loveleetcode") == 2
assert first_unique("aabb") == -1
assert first_unique("") == -1
`,
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'hard',
    prompt:
      'Write a function `is_valid(s)` that returns `True` if a string of brackets `()[]{}` is balanced — every opener closes in the right order.',
    examples: [
      { input: 'is_valid("()[]{}")', output: 'True' },
      { input: 'is_valid("(]")', output: 'False' },
    ],
    starterCode: `def is_valid(s):
    # your code here
    pass
`,
    testScript: `
assert is_valid("()[]{}") is True
assert is_valid("(]") is False
assert is_valid("([{}])") is True
assert is_valid("((") is False
assert is_valid("") is True
`,
  },
  {
    id: 'product-except-self',
    title: 'Product Except Self',
    difficulty: 'hard',
    prompt:
      'Write a function `product_except_self(nums)` that returns a list where each element is the product of every other element. Do not use division.',
    examples: [
      { input: 'product_except_self([1, 2, 3, 4])', output: '[24, 12, 8, 6]' },
      { input: 'product_except_self([2, 3])', output: '[3, 2]' },
    ],
    starterCode: `def product_except_self(nums):
    # your code here
    pass
`,
    testScript: `
assert product_except_self([1, 2, 3, 4]) == [24, 12, 8, 6]
assert product_except_self([2, 3]) == [3, 2]
assert product_except_self([-1, 1, 0, -3, 3]) == [0, 0, 9, 0, 0]
`,
  },
  {
    id: 'coin-change',
    title: 'Coin Change',
    difficulty: 'hard',
    prompt:
      'Write a function `coin_change(coins, amount)` that returns the fewest coins needed to make `amount`, or `-1` if impossible.',
    examples: [
      { input: 'coin_change([1, 2, 5], 11)', output: '3' },
      { input: 'coin_change([2], 3)', output: '-1' },
    ],
    starterCode: `def coin_change(coins, amount):
    # your code here
    pass
`,
    testScript: `
assert coin_change([1, 2, 5], 11) == 3
assert coin_change([2], 3) == -1
assert coin_change([1], 0) == 0
assert coin_change([1, 5, 10, 25], 30) == 2
`,
  },
  {
    id: 'longest-unique-substring',
    title: 'Longest Unique Substring',
    difficulty: 'hard',
    prompt:
      'Write a function `longest_unique(s)` that returns the length of the longest substring without repeating characters.',
    examples: [
      { input: 'longest_unique("abcabcbb")', output: '3' },
      { input: 'longest_unique("bbbbb")', output: '1' },
    ],
    starterCode: `def longest_unique(s):
    # your code here
    pass
`,
    testScript: `
assert longest_unique("abcabcbb") == 3
assert longest_unique("bbbbb") == 1
assert longest_unique("pwwkew") == 3
assert longest_unique("") == 0
`,
  },
]

export function pickRandomChallenge(
  difficulty: ChallengeDifficulty,
): Challenge {
  const pool = CHALLENGES.filter((c) => c.difficulty === difficulty)
  if (pool.length === 0) {
    throw new Error(`No challenges for difficulty: ${difficulty}`)
  }
  return pool[Math.floor(Math.random() * pool.length)]
}

export function getChallengeById(id: string): Challenge | undefined {
  return CHALLENGES.find((c) => c.id === id)
}
