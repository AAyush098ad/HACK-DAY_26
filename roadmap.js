// Structured Beginner-to-Advanced Roadmap
// Each stage contains a Problem Statement, full sample code, line-by-line English explanation, hints, and study tags.

const ROADMAP_MODULES = [
  {
    id: 'io',
    order: 1,
    level: 'Beginner',
    title: '1. Input, Output & Variables',
    prereq: null,
    summary: 'Learn how a program reads numbers from standard input (stdin), stores them in variables, performs arithmetic, and prints the answer.',
    problemId: 'c-01',
    problemTitle: 'Sum of First N Natural Numbers',
    problemStatement: 'Given an integer n, compute 1 + 2 + ... + n in O(1) time without looping from 1 to n.',
    language: 'c',
    sampleCode: [
      '#include <stdio.h>',
      'int main() {',
      '    int n;',
      '    scanf("%d", &n);',
      '    long long ans = 1LL * n * (n + 1) / 2;',
      '    printf("%lld\\n", ans);',
      '    return 0;',
      '}'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: '#include <stdio.h>', meaning: 'Loads standard input/output tools so scanf() and printf() work.' },
      { line: 2, code: 'int main() {', meaning: 'Every C program starts running inside the main() function.' },
      { line: 3, code: '    int n;', meaning: 'Declares an integer box named "n" in memory.' },
      { line: 4, code: '    scanf("%d", &n);', meaning: 'Reads one integer from input and stores it at the memory address &n.' },
      { line: 5, code: '    long long ans = 1LL * n * (n + 1) / 2;', meaning: 'Applies Gauss\'s formula n*(n+1)/2 using 64-bit math (1LL) to avoid integer overflow.' },
      { line: 6, code: '    printf("%lld\\n", ans);', meaning: 'Prints the 64-bit answer followed by a newline.' },
      { line: 7, code: '    return 0;', meaning: 'Tells the operating system the program finished cleanly with zero errors.' },
      { line: 8, code: '}', meaning: 'Closes the main() function block.' }
    ],
    hints: [
      'Notice that pairing 1+n, 2+(n-1), ... always gives n/2 pairs summing to (n+1).',
      'Watch out for integer overflow: if n = 100,000, n * (n + 1) exceeds a 32-bit int!'
    ],
    studyTopics: ['c', 'basics']
  },
  {
    id: 'loops',
    order: 2,
    level: 'Beginner',
    title: '2. Loops & Conditionals',
    prereq: 'io',
    summary: 'Repeat actions with for/while loops and make decisions using if/else conditions.',
    problemId: 'c-05',
    problemTitle: 'Primality Test',
    problemStatement: 'Read an integer n and print true if n is prime (only divisible by 1 and itself), else false.',
    language: 'python',
    sampleCode: [
      'n = int(input())',
      'if n < 2:',
      '    print("false")',
      'else:',
      '    is_prime = True',
      '    for i in range(2, int(n ** 0.5) + 1):',
      '        if n % i == 0:',
      '            is_prime = False',
      '            break',
      '    print("true" if is_prime else "false")'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: 'n = int(input())', meaning: 'Reads input text and converts it into an integer n.' },
      { line: 2, code: 'if n < 2:', meaning: 'Numbers smaller than 2 (0, 1, negatives) are never prime.' },
      { line: 3, code: '    print("false")', meaning: 'Immediately outputs false for n < 2.' },
      { line: 4, code: 'else:', meaning: 'Handles all numbers >= 2.' },
      { line: 5, code: '    is_prime = True', meaning: 'Starts by assuming n is prime until we find a divisor.' },
      { line: 6, code: '    for i in range(2, int(n ** 0.5) + 1):', meaning: 'Checks candidate divisors i from 2 up to sqrt(n) — any larger factor has a smaller pair below sqrt(n).' },
      { line: 7, code: '        if n % i == 0:', meaning: 'Modulo (%) checks if n divides evenly by i with remainder 0.' },
      { line: 8, code: '            is_prime = False', meaning: 'Found a divisor, so n is not prime.' },
      { line: 9, code: '            break', meaning: 'Stops the loop early because one divisor is enough proof.' },
      { line: 10, code: '    print("true" if is_prime else "false")', meaning: 'Prints lowercase "true" or "false" based on our flag.' }
    ],
    hints: [
      'You never need to test divisors bigger than sqrt(n).',
      'Remember 0 and 1 are NOT prime, and 2 IS prime.'
    ],
    studyTopics: ['python', 'basics']
  },
  {
    id: 'arrays',
    order: 3,
    level: 'Beginner',
    title: '3. Arrays, Lists & Two Pointers',
    prereq: 'loops',
    summary: 'Store collections in contiguous memory and walk from both ends using two indices.',
    problemId: 'cpp-06',
    problemTitle: 'Square Each Element Sorted',
    problemStatement: 'Given a sorted array that may contain negative numbers (e.g. [-4, -1, 0, 3, 10]), return their squares in sorted non-decreasing order.',
    language: 'cpp',
    sampleCode: [
      'int l = 0, r = n - 1, idx = n - 1;',
      'while (l <= r) {',
      '    if (abs(a[l]) > abs(a[r])) {',
      '        res[idx--] = a[l] * a[l];',
      '        l++;',
      '    } else {',
      '        res[idx--] = a[r] * a[r];',
      '        r--;',
      '    }',
      '}'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: 'int l = 0, r = n - 1, idx = n - 1;', meaning: 'Places left pointer at start, right pointer at end, and fills output from the back.' },
      { line: 2, code: 'while (l <= r) {', meaning: 'Continues until both pointers meet and every element is placed.' },
      { line: 3, code: '    if (abs(a[l]) > abs(a[r])) {', meaning: 'Compares magnitudes because large negative numbers produce large positive squares.' },
      { line: 4, code: '        res[idx--] = a[l] * a[l];', meaning: 'Places the larger square at the current back slot and moves idx left.' },
      { line: 5, code: '        l++;', meaning: 'Advances the left pointer inward since a[l] has been used.' },
      { line: 6, code: '    } else {', meaning: 'Runs when the right end has the larger or equal absolute value.' },
      { line: 7, code: '        res[idx--] = a[r] * a[r];', meaning: 'Stores right element\'s square at res[idx] and decrements idx.' },
      { line: 8, code: '        r--;', meaning: 'Moves the right pointer inward.' },
      { line: 9, code: '    }', meaning: 'Ends the else branch.' },
      { line: 10, code: '}', meaning: 'Ends the while loop once all n squares are filled in O(n) time.' }
    ],
    hints: [
      'The largest square must come from either the leftmost negative or rightmost positive element.',
      'Fill the result array from right to left (largest to smallest) to avoid sorting.'
    ],
    studyTopics: ['cpp', 'dsa']
  },
  {
    id: 'hashing',
    order: 4,
    level: 'Beginner -> Intermediate',
    title: '4. Hash Maps & Sets (O(1) Lookup)',
    prereq: 'arrays',
    summary: 'Replace slow nested loops with instant dictionary/set lookups.',
    problemId: 'python-01',
    problemTitle: 'Two Sum Index Pair',
    problemStatement: 'Given an array of integers and a target sum, find the 0-based indices of two distinct numbers that add up to target.',
    language: 'python',
    sampleCode: [
      'seen = {}',
      'for i, x in enumerate(a):',
      '    need = target - x',
      '    if need in seen:',
      '        print(seen[need], i)',
      '        break',
      '    seen[x] = i'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: 'seen = {}', meaning: 'Creates an empty dictionary mapping each visited number -> its array index.' },
      { line: 2, code: 'for i, x in enumerate(a):', meaning: 'Visits every element x along with its index i in one pass.' },
      { line: 3, code: '    need = target - x', meaning: 'Computes the exact partner number needed so partner + x == target.' },
      { line: 4, code: '    if need in seen:', meaning: 'Checks in O(1) time whether we already saw that partner earlier.' },
      { line: 5, code: '        print(seen[need], i)', meaning: 'Prints the earlier partner index and current index i.' },
      { line: 6, code: '        break', meaning: 'Exits the loop since the pair is found.' },
      { line: 7, code: '    seen[x] = i', meaning: 'Records x at index i AFTER checking so an element is never paired with itself.' }
    ],
    hints: [
      'Checking "is target - x in seen?" before inserting x avoids matching an index with itself.',
      'This reduces time complexity from O(n^2) to O(n).'
    ],
    studyTopics: ['python', 'dsa']
  },
  {
    id: 'strings',
    order: 5,
    level: 'Intermediate',
    title: '5. Strings & Character Counting',
    prereq: 'hashing',
    summary: 'Manipulate text efficiently using frequency arrays, ASCII math, and builders.',
    problemId: 'java-01',
    problemTitle: 'Roman Numeral to Integer',
    problemStatement: 'Convert a Roman numeral string (like MCMXCIV) into its integer value.',
    language: 'java',
    sampleCode: [
      'int res = 0;',
      'for (int i = 0; i < s.length(); i++) {',
      '    int v = map.get(s.charAt(i));',
      '    if (i + 1 < s.length() && v < map.get(s.charAt(i + 1))) {',
      '        res -= v;',
      '    } else {',
      '        res += v;',
      '    }',
      '}'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: 'int res = 0;', meaning: 'Initializes running total to zero.' },
      { line: 2, code: 'for (int i = 0; i < s.length(); i++) {', meaning: 'Walks through each Roman character from left to right.' },
      { line: 3, code: '    int v = map.get(s.charAt(i));', meaning: 'Looks up the integer value of the current Roman symbol.' },
      { line: 4, code: '    if (i + 1 < s.length() && v < map.get(s.charAt(i + 1))) {', meaning: 'Checks if a smaller symbol sits before a larger one (like I before V in IV).' },
      { line: 5, code: '        res -= v;', meaning: 'Subtracts v when it is a subtractive prefix (e.g. -1 + 5 = 4).' },
      { line: 6, code: '    } else {', meaning: 'Otherwise it is a normal additive symbol.' },
      { line: 7, code: '        res += v;', meaning: 'Adds v to the total.' },
      { line: 8, code: '    }', meaning: 'Closes the if/else block.' },
      { line: 9, code: '}', meaning: 'Ends the loop; res holds the final integer.' }
    ],
    hints: [
      'Look at the next character: whenever current < next, subtract current instead of adding it.',
      'Always check i + 1 < s.length() before reading s.charAt(i + 1) to avoid StringIndexOutOfBoundsException.'
    ],
    studyTopics: ['java', 'dsa']
  },
  {
    id: 'stacks',
    order: 6,
    level: 'Intermediate',
    title: '6. Stacks (LIFO) & Monotonic Stack',
    prereq: 'strings',
    summary: 'Track nested brackets, undo actions, and next greater elements in linear time.',
    problemId: 'cpp-21',
    problemTitle: 'Balanced Bracket Validator',
    problemStatement: 'Given a string of (, ), [, ], {, }, determine if every opening bracket is closed in the exact reverse order.',
    language: 'cpp',
    sampleCode: [
      'stack<char> st;',
      'for (char c : s) {',
      '    if (c == \'(\' || c == \'[\' || c == \'{\') {',
      '        st.push(c);',
      '    } else {',
      '        if (st.empty()) return false;',
      '        char open = st.top(); st.pop();',
      '        if ((c == \')\' && open != \'(\') || (c == \']\' && open != \'[\') || (c == \'}\' && open != \'{\')) return false;',
      '    }',
      '}',
      'return st.empty();'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: 'stack<char> st;', meaning: 'Creates a Last-In-First-Out stack to hold unmatched opening brackets.' },
      { line: 2, code: 'for (char c : s) {', meaning: 'Reads each character c from left to right.' },
      { line: 3, code: '    if (c == \'(\' || c == \'[\' || c == \'{\') {', meaning: 'Detects an opening bracket.' },
      { line: 4, code: '        st.push(c);', meaning: 'Pushes opening bracket onto the top of the stack to match later.' },
      { line: 5, code: '    } else {', meaning: 'Handles closing brackets ), ], or }.' },
      { line: 6, code: '        if (st.empty()) return false;', meaning: 'If stack is empty, there is no matching opening bracket — invalid!' },
      { line: 7, code: '        char open = st.top(); st.pop();', meaning: 'Grabs and removes the most recent opening bracket.' },
      { line: 8, code: '        if ((c == \')\' && open != \'(\') ...) return false;', meaning: 'Verifies the closing bracket matches the popped opening type.' },
      { line: 9, code: '    }', meaning: 'Ends the else block.' },
      { line: 10, code: '}', meaning: 'Ends the character loop.' },
      { line: 11, code: 'return st.empty();', meaning: 'Valid only if zero unclosed brackets remain at the end.' }
    ],
    hints: [
      'The last bracket opened must be the first bracket closed — that is the definition of a Stack.',
      'Do not forget to check st.empty() both BEFORE popping and AFTER the loop ends.'
    ],
    studyTopics: ['cpp', 'dsa']
  },
  {
    id: 'binary-search',
    order: 7,
    level: 'Intermediate',
    title: '7. Binary Search & Search on Answer',
    prereq: 'arrays',
    summary: 'Cut a sorted search space in half at each step to achieve O(log n) speed.',
    problemId: 'rust-40',
    problemTitle: 'Koko Eating Bananas (Search on Answer)',
    problemStatement: 'Find the minimum integer eating speed k per hour so all banana piles are eaten within h hours.',
    language: 'rust',
    sampleCode: [
      'let (mut l, mut r) = (1u64, *p.iter().max().unwrap());',
      'while l < r {',
      '    let m = l + (r - l) / 2;',
      '    let hrs: u64 = p.iter().map(|&x| (x + m - 1) / m).sum();',
      '    if hrs <= h { r = m; } else { l = m + 1; }',
      '}',
      'println!("{}", l);'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: 'let (mut l, mut r) = (1u64, *p.iter().max().unwrap());', meaning: 'Speed k is between 1 and the largest pile size.' },
      { line: 2, code: 'while l < r {', meaning: 'Narrows the valid speed window until l and r meet on the minimum valid speed.' },
      { line: 3, code: '    let m = l + (r - l) / 2;', meaning: 'Picks midpoint speed m safely without integer overflow.' },
      { line: 4, code: '    let hrs: u64 = p.iter().map(|&x| (x + m - 1) / m).sum();', meaning: 'Computes ceiling(x / m) hours per pile and sums total hours needed at speed m.' },
      { line: 5, code: '    if hrs <= h { r = m; } else { l = m + 1; }', meaning: 'If speed m finishes in time, keep m as upper bound and try slower; else speed up.' },
      { line: 6, code: '}', meaning: 'Stops when l == r.' },
      { line: 7, code: 'println!("{}", l);', meaning: 'Prints the minimum valid eating speed.' }
    ],
    hints: [
      'Integer ceiling division of x / m is (x + m - 1) / m.',
      'Higher speed never increases hours needed — monotonicity makes Binary Search valid!'
    ],
    studyTopics: ['rust', 'dsa']
  },
  {
    id: 'sliding-window',
    order: 8,
    level: 'Intermediate',
    title: '8. Sliding Window Technique',
    prereq: 'hashing',
    summary: 'Maintain a dynamic [left, right] window over an array or string without restarting from scratch.',
    problemId: 'javascript-21',
    problemTitle: 'Longest Substring Without Repeating Chars',
    problemStatement: 'Given a string s, find the length of the longest contiguous substring with all unique characters.',
    language: 'javascript',
    sampleCode: [
      'const last = new Map();',
      'let left = 0, best = 0;',
      'for (let r = 0; r < s.length; r++) {',
      '    const ch = s[r];',
      '    if (last.has(ch) && last.get(ch) >= left) {',
      '        left = last.get(ch) + 1;',
      '    }',
      '    last.set(ch, r);',
      '    best = Math.max(best, r - left + 1);',
      '}'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: 'const last = new Map();', meaning: 'Remembers the most recent index where each character appeared.' },
      { line: 2, code: 'let left = 0, best = 0;', meaning: 'Tracks the start of our valid window and the best length found so far.' },
      { line: 3, code: 'for (let r = 0; r < s.length; r++) {', meaning: 'Expands the right edge r one character at a time.' },
      { line: 4, code: '    const ch = s[r];', meaning: 'Reads the newly added character at index r.' },
      { line: 5, code: '    if (last.has(ch) && last.get(ch) >= left) {', meaning: 'Checks if ch already lives inside the active window [left..r-1].' },
      { line: 6, code: '        left = last.get(ch) + 1;', meaning: 'Jumps left just past the duplicate so the window becomes unique again.' },
      { line: 7, code: '    }', meaning: 'Closes the duplicate check.' },
      { line: 8, code: '    last.set(ch, r);', meaning: 'Updates ch\'s latest position to r.' },
      { line: 9, code: '    best = Math.max(best, r - left + 1);', meaning: 'Updates the maximum window length (r - left + 1).' },
      { line: 10, code: '}', meaning: 'Finishes in O(n) single pass.' }
    ],
    hints: [
      'Only move left forward if the previous occurrence of s[r] is >= left (never move left backward!).',
      'Window size is always right - left + 1.'
    ],
    studyTopics: ['javascript', 'dsa']
  },
  {
    id: 'dp',
    order: 9,
    level: 'Intermediate -> Advanced',
    title: '9. Dynamic Programming (DP)',
    prereq: 'binary-search',
    summary: 'Break optimization problems into smaller overlapping states and store results in a dp table.',
    problemId: 'java-21',
    problemTitle: 'Coin Change Minimum Coins',
    problemStatement: 'Given coin denominations and a target amount, compute the fewest coins needed to make amount, or -1 if impossible.',
    language: 'java',
    sampleCode: [
      'int[] dp = new int[amt + 1];',
      'Arrays.fill(dp, amt + 1);',
      'dp[0] = 0;',
      'for (int i = 1; i <= amt; i++) {',
      '    for (int coin : coins) {',
      '        if (i >= coin) dp[i] = Math.min(dp[i], dp[i - coin] + 1);',
      '    }',
      '}',
      'System.out.println(dp[amt] > amt ? -1 : dp[amt]);'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: 'int[] dp = new int[amt + 1];', meaning: 'dp[i] will store the fewest coins required to make amount i.' },
      { line: 2, code: 'Arrays.fill(dp, amt + 1);', meaning: 'Initializes every entry to "infinity" (amt + 1 is impossible since smallest coin >= 1).' },
      { line: 3, code: 'dp[0] = 0;', meaning: 'Base case: 0 coins are needed to make amount 0.' },
      { line: 4, code: 'for (int i = 1; i <= amt; i++) {', meaning: 'Builds optimal answers from amount 1 up to target amt.' },
      { line: 5, code: '    for (int coin : coins) {', meaning: 'Tries picking each coin as the last coin used to reach i.' },
      { line: 6, code: '        if (i >= coin) dp[i] = Math.min(dp[i], dp[i - coin] + 1);', meaning: 'Transition: if we use coin, we need 1 + dp[i - coin] total coins.' },
      { line: 7, code: '    }', meaning: 'Ends inner coin loop.' },
      { line: 8, code: '}', meaning: 'Ends outer amount loop.' },
      { line: 9, code: 'System.out.println(dp[amt] > amt ? -1 : dp[amt]);', meaning: 'If dp[amt] never improved below infinity, prints -1; otherwise prints the minimum.' }
    ],
    hints: [
      'Greedy (picking the biggest coin) fails on coins=[1,3,4], amount=6: greedy gives 4+1+1 (3 coins), DP gives 3+3 (2 coins).',
      'Initializing to amt + 1 instead of Integer.MAX_VALUE avoids overflow when adding +1.'
    ],
    studyTopics: ['java', 'dsa']
  },
  {
    id: 'graphs',
    order: 10,
    level: 'Advanced',
    title: '10. Graphs: BFS, DFS & Shortest Paths',
    prereq: 'stacks',
    summary: 'Model grids and networks as nodes and edges; explore connected regions and shortest paths.',
    problemId: 'go-21',
    problemTitle: 'Go Connected Islands Counter',
    problemStatement: 'Count how many separate islands of \'1\'s exist in an r x c grid of \'1\' (land) and \'0\' (water).',
    language: 'go',
    sampleCode: [
      'dfs = func(i, j int) {',
      '    if i < 0 || i >= r || j < 0 || j >= c || g[i][j] != \'1\' {',
      '        return',
      '    }',
      '    g[i][j] = \'0\'',
      '    dfs(i+1, j); dfs(i-1, j); dfs(i, j+1); dfs(i, j-1)',
      '}',
      'for i := 0; i < r; i++ {',
      '    for j := 0; j < c; j++ {',
      '        if g[i][j] == \'1\' { cnt++; dfs(i, j) }',
      '    }',
      '}'
    ].join('\n'),
    lineExplanations: [
      { line: 1, code: 'dfs = func(i, j int) {', meaning: 'Defines a recursive flood-fill function starting at grid cell (i, j).' },
      { line: 2, code: '    if i < 0 || i >= r || j < 0 || j >= c || g[i][j] != \'1\' {', meaning: 'Stops if out of grid bounds or if cell is water/already visited.' },
      { line: 3, code: '        return', meaning: 'Base case exits recursion cleanly.' },
      { line: 4, code: '    }', meaning: 'Closes the guard check.' },
      { line: 5, code: '    g[i][j] = \'0\'', meaning: 'Marks this land cell visited by sinking it to \'0\' so we never revisit it.' },
      { line: 6, code: '    dfs(i+1, j); dfs(i-1, j); dfs(i, j+1); dfs(i, j-1)', meaning: 'Recursively explores all 4 neighbors (down, up, right, left).' },
      { line: 7, code: '}', meaning: 'Ends dfs function.' },
      { line: 8, code: 'for i := 0; i < r; i++ {', meaning: 'Scans every row of the grid.' },
      { line: 9, code: '    for j := 0; j < c; j++ {', meaning: 'Scans every column of the row.' },
      { line: 10, code: '        if g[i][j] == \'1\' { cnt++; dfs(i, j) }', meaning: 'Every unvisited \'1\' starts 1 new island, and dfs sinks the entire connected island.' },
      { line: 11, code: '    }', meaning: 'Ends column loop.' },
      { line: 12, code: '}', meaning: 'Ends row loop; cnt holds total islands.' }
    ],
    hints: [
      'Mark cells visited IMMEDIATELY when entering (or pushing to queue) to prevent infinite cycles.',
      'Only 4 orthogonal directions count (diagonal cells do not connect islands).'
    ],
    studyTopics: ['go', 'dsa']
  }
];

module.exports = { ROADMAP_MODULES };
