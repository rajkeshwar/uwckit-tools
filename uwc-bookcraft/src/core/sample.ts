// ═══════════════════════════════════════════════════════════════
//  BookCraft — bundled sample documents + AI instruction file.
//  SAMPLE is the Book-mode demo; Question/Notes samples live in
//  question.ts / notes.ts and are re-exported here for convenience.
// ═══════════════════════════════════════════════════════════════

export { QUESTION_SAMPLE } from './question.js';
export { NOTES_SAMPLE } from './notes.js';

export const SAMPLE = `:::cover
Core Java Deep Mastery
A Complete Reference for Senior Engineers
Author: Your Name
:::

:::pagebreak:::

:::toc:::

---

:::chapter{1}
Foundations of the Type System
:::

## Chapter 1 — Data Types & Auto-Boxing

Java is a **statically typed** language. Every variable has a type known at *compile time*. This chapter covers the eight primitive types and their ==integer cache trap==.

### 1.1 Primitive Types

| Type | Wrapper | Bits | Default | Range |
|------|---------|------|---------|-------|
| \`byte\` | \`Byte\` | 8 | 0 | -128 to 127 |
| \`int\` | \`Integer\` | 32 | 0 | -2³¹ to 2³¹-1 |
| \`long\` | \`Long\` | 64 | 0L | -2⁶³ to 2⁶³-1 |
| \`double\` | \`Double\` | 64 | 0.0d | IEEE 754 |
| \`boolean\` | \`Boolean\` | JVM | false | true / false |

### 1.2 The Integer Cache Trap

:::warning
**Never use \`==\` to compare \`Integer\` objects.** Values outside -128 to 127 always create new heap objects. Always use \`.equals()\` or \`Objects.equals()\`.
:::

\`\`\`java
Integer a = 127; Integer b = 127;
System.out.println(a == b);       // TRUE  (cached)

Integer c = 128; Integer d = 128;
System.out.println(c == d);       // FALSE (different objects)
System.out.println(c.equals(d));  // TRUE  — correct way
\`\`\`

### 1.3 Floating-Point Precision

:::info
Always use \`BigDecimal\` with the **String constructor** for monetary values. Never use \`float\` or \`double\` for money.
:::

\`\`\`java Money.java
// Never use double for money!
System.out.println(0.1 + 0.2);  // 0.30000000000000004

// Correct approach
BigDecimal price = new BigDecimal("19.99");
BigDecimal tax   = new BigDecimal("0.20");
BigDecimal total = price.multiply(tax).setScale(2, RoundingMode.HALF_UP);
\`\`\`

:::pagebreak:::

:::chapter{2}
Collections Framework
:::

## Chapter 2 — Collections Deep Dive

### 2.1 HashMap Internals

:::sidebar
**HashMap Key Numbers**
Default capacity: 16
Load factor: 0.75
Treeify threshold: 8
Always power-of-2 capacity
:::

HashMap uses an array of *buckets*. Entries are stored in linked lists (Java 8+: red-black trees when bucket exceeds 8 entries).

\`\`\`mermaid
flowchart LR
  K([key]) --> H["hash(key)"]
  H --> I{"index = hash & (n-1)"}
  I --> B0[(bucket 0)]
  I --> B5[(bucket 5)]
  B5 --> L["list / tree of entries"]
\`\`\`

:::two-col
**ArrayList** excels at random access by index — O(1). It uses a contiguous array giving excellent CPU cache locality.

**ArrayDeque** is the best general-purpose queue and stack. It outperforms LinkedList due to lower pointer overhead and better cache locality.
:::

### 2.2 Choosing the Right Collection

1. **Fast random access** → \`ArrayList\`
2. **Stack or Queue** → \`ArrayDeque\`
3. **Unique elements** → \`HashSet\`
4. **Sorted unique elements** → \`TreeSet\`
5. **Thread-safe KV store** → \`ConcurrentHashMap\`

:::tip
Pre-size \`HashMap\` when capacity is known: \`new HashMap<>(expectedSize / 0.75 + 1)\`. For 100 entries use \`new HashMap<>(134)\` to avoid all resize operations.
:::

:::danger
**ConcurrentModificationException** — never structurally modify a \`HashMap\` or \`ArrayList\` while iterating with a for-each loop. Use the iterator's \`remove()\` method or collect changes and apply them after iteration.
:::

> "Programs must be written for people to read, and only incidentally for machines to execute." — Harold Abelson

---

Use [[kbd: Ctrl+Shift+T]] to run your test suite.

*This sample demonstrates all available formatting. Replace with your own book content.*
`;

export const AI_INSTRUCTIONS = `# BookCraft AI Instructions

BookCraft is a browser tool that turns Markdown into a polished **Book**, a school
**Question paper**, or compact **Notes** — then exports to PDF / HTML / EPUB.

## How to use this file
1. Upload this file to any AI assistant (Claude, ChatGPT, Gemini, Copilot…).
2. The AI will ask which document you want: **Book**, **Question**, or **Notes**.
3. Tell it your choice and topic.
4. Copy the Markdown it returns, paste it into the BookCraft editor, pick the
   matching mode in the header (Book / Question / Notes), and Export.

---

## FOR THE AI — READ THIS FIRST

You generate Markdown for **BookCraft**, which has three modes: **Book**,
**Question**, **Notes**.

**Your very first reply must be ONLY this question:**

> What would you like to create?
> 1. Book — chapters, cover, table of contents
> 2. Question paper — exam / worksheet for students
> 3. Notes — compact revision notes
>
> Reply with 1, 2 or 3 and your topic (e.g. "2 — Class 5 Maths unit test").

Wait for the answer, then output **only** the Markdown for that mode, inside one
code block, using the rules below. Write rich, complete content. Do not add
commentary after the Markdown.

---

## SHARED FORMATTING (all three modes)
- Headings \`#\`, \`##\`, \`###\`; \`**bold**\`, \`*italic*\`, \`~~strike~~\`, and inline code with single backticks
- Highlight: \`==text==\`  ·  Keyboard key: \`[[kbd: Ctrl+S]]\`
- Lists, tables, blockquotes, fenced code blocks. Add a file name after the
  language on the opening fence to caption a listing, e.g. \`java HashMapDemo.java\`
- Number sections in headings (\`### 2.1 HashMap Internals\`); the theme styles the number
- Callout boxes — \`:::info\` … \`:::\` (also \`:::warning\` \`:::danger\` \`:::tip\` \`:::note\` \`:::sidebar\`)
- Two columns — \`:::two-col\` … \`:::\`   ·   Figure — \`:::figure{Caption}\` … \`:::\`
- Diagrams — a fenced \`mermaid\` block (flowcharts, etc.):

\`\`\`mermaid
flowchart TD
  A[Start] --> B{OK?}
  B -->|Yes| C[Done]
  B -->|No| A
\`\`\`

---

## MODE 1 — BOOK
Structure tags: \`:::cover\` (title / subtitle / \`Author: Name\`) \`:::\`, \`:::toc:::\`,
\`:::chapter{N}\` Title \`:::\`, and \`:::pagebreak:::\`.
Recommended order: cover → pagebreak → toc → pagebreak → chapter{1} → content →
pagebreak → chapter{2} → … Use callouts, tables, code and mermaid freely.

\`\`\`
:::cover
The Title
A short subtitle
Author: Your Name
:::
:::pagebreak:::
:::toc:::
:::pagebreak:::
:::chapter{1}
Introduction
:::
## 1.1 Getting started
Body text…
:::pagebreak:::
\`\`\`

---

## MODE 2 — QUESTION PAPER
Do NOT use cover / toc / chapter. Start with a paper header, then numbered
questions grouped into sections. End with a result box.

- Header (the \`school\` line is OPTIONAL — omit it if not needed):
\`\`\`
:::paper
school: Greenwood Public School
title: Mathematics
subtitle: Class 5 — Unit Test 1
time: 1 Hour
marks: 50
:::
\`\`\`
- Section banner — \`:::section{Section A — Fill in the blanks (5 × 1 = 5)}:::\`
- Inline blank — \`[[blank]]\` (or wider: \`[[blank:12]]\`)
- Ruled answer space — \`:::answer{3}:::\` (3 lines; \`:::answer:::\` = 1 line)
- Match the following (one \`left | right\` pair per line):
\`\`\`
:::match
Dog | Barks
Cat | Meows
:::
\`\`\`
- A row of sums (blank line between problems; use \`{-}\` for subtraction):
\`\`\`
:::sums{+}
346
275

418
209
:::
\`\`\`
  (single sum: \`:::sum{+}\` … \`:::\`)
- Addition pyramid (rows top→bottom, \`_\` = empty box to fill):
\`\`\`
:::pyramid
9
5 _
_ 2 _
:::
\`\`\`
- Name the shapes (one per line: triangle, square, rectangle, circle, pentagon,
  hexagon, star, oval, diamond, …):
\`\`\`
:::shapes
triangle
square
circle
:::
\`\`\`
- Multiple choice (first line = question, then \`- option\` lines):
\`\`\`
:::mcq
What is 2 + 2?
- 3
- 4
- 5
:::
\`\`\`
- Result box (marks / remarks / signature) at the very end — \`:::result:::\`

Number questions \`1.\`, \`2.\`, \`3.\`, mix the question types, and leave room to write.

---

## MODE 3 — NOTES
Compact study notes. Use all the SHARED formatting (headings, bold, \`==highlight==\`,
callouts, tables, lists, code, mermaid). Do NOT use \`:::cover\`, \`:::toc:::\`,
\`:::chapter\` or \`:::pagebreak\` — notes have no cover, contents page or page breaks.
Start with a single \`# Title\`, keep it dense and scannable with bullet lists and
short \`:::tip\` / \`:::info\` callouts; add a small mermaid diagram if it helps.

---

*BookCraft — one editor, three formats.*
`;
