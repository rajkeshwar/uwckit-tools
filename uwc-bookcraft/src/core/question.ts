// ═══════════════════════════════════════════════════════════════
//  Question mode — bundled sample. A school-style question paper
//  demonstrating every Question construct: paper header, sections,
//  fill-in blanks, MCQs, vertical math sums, match-the-following,
//  ruled answer space, and Mermaid diagrams (flowchart + shapes).
// ═══════════════════════════════════════════════════════════════

export const QUESTION_SAMPLE = `:::paper
school: Greenwood Public School
title: Mathematics
subtitle: Class 5 — Unit Test 1
time: 1 Hour
marks: 50
:::

:::section{Section A — Fill in the blanks (5 × 1 = 5)}:::

1. The smallest prime number is [[blank]].

2. A triangle has [[blank:6]] sides and a square has [[blank:6]] sides.

3. 7 × 8 = [[blank]] and 100 ÷ 4 = [[blank]].

:::section{Section B — Multiple choice. Tick (✓) the correct option (3 × 1 = 3)}:::

:::mcq
Which of these is an even number?
- 7
- 12
- 9
:::

:::mcq
What is the value of 5²?
- 10
- 25
- 15
:::

:::mcq
The perimeter of a square of side 4 cm is:
- 8 cm
- 12 cm
- 16 cm
:::

:::section{Section C — Solve the following. Show your working (8)}:::

4. Add the following numbers.

:::sums{+}
346
275

418
209

532
167

760
138
:::

5. Subtract.

:::sums{−}
805
367

640
158

913
276
:::

:::section{Section D — Match the following (5)}:::

Draw a line to match each shape with its property.

:::match
Square | No corners
Triangle | 3 sides
Circle | 4 equal sides
Rectangle | Opposite sides equal
:::

:::section{Section E — Short answer. Write in the space provided (2 × 3 = 6)}:::

6. Define a "factor" and give one example.

:::answer{3}:::

7. Write the first five multiples of 6.

:::answer{2}:::

:::section{Section F — Diagrams & reasoning (4)}:::

8. The flowchart below decides whether a number is even or odd. Study it and complete the missing label in your answer sheet.

\`\`\`mermaid
flowchart TD
  A([Start]) --> B[/Input number N/]
  B --> C{Is N ÷ 2 remainder 0?}
  C -->|Yes| D[N is Even]
  C -->|No| E[N is Odd]
  D --> F([End])
  E --> F
\`\`\`

9. Name each of the shapes shown below (write the name on the line).

:::shapes
triangle
square
rectangle
circle
pentagon
:::

:::section{Section G — Addition pyramids. Each box is the sum of the two below it (6)}:::

10. Fill in the empty boxes.

:::pyramid
9
5 _
_ 2 _
:::

:::pyramid
_
_ 8
0 5 _
:::

:::pyramid
_
_ _
3 1 4
:::

:::pyramid
8
_ 3
_ 2 _
:::

:::pyramid
9
6 _
_ _ 2
:::

:::pyramid
8
_ 3
_ _ 1
:::

:::tip
Read every question carefully. Manage your time and attempt all sections.
:::

*— End of Question Paper —*

:::result:::
`;
