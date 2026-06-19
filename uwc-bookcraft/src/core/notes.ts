// ═══════════════════════════════════════════════════════════════
//  Notes mode — bundled sample. All the book formatting features
//  (headings, callouts, tables, code, highlight, Mermaid) but laid
//  out compactly: no cover banner, no table of contents, no page
//  breaks. Tuned for quick revision notes.
// ═══════════════════════════════════════════════════════════════

export const NOTES_SAMPLE = `# Photosynthesis — Quick Notes

> The process by which green plants make their own food using sunlight.

## Key idea
Plants convert **light energy** into **chemical energy** stored as glucose.

:::info
**Word equation:** Carbon dioxide + Water → Glucose + Oxygen
(in the presence of sunlight and chlorophyll)
:::

## Where it happens
- In the **chloroplasts**, mostly in leaf cells
- Green pigment that traps light: ==chlorophyll==
- Tiny pores for gas exchange: **stomata**

## Inputs and outputs

\`\`\`mermaid
flowchart LR
  L[Sunlight] --> C[Chlorophyll]
  W[Water from roots] --> C
  D[CO2 from air] --> C
  C --> G[Glucose]
  C --> O[Oxygen]
\`\`\`

## Light vs dark reactions

| Reaction       | Needs light? | Main product |
|----------------|--------------|--------------|
| Light reaction | Yes          | ATP, O₂      |
| Calvin cycle   | No           | Glucose      |

## Things to remember
1. Oxygen is released as a **by-product**.
2. Glucose is stored as **starch**.
3. Rate rises with more light — up to a limit.

:::tip
Test a leaf for starch with **iodine** — it turns blue-black if starch is present.
:::

Balanced equation (inline): \`6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂\`

:::note
Revisit "limiting factors" — light intensity, CO₂ concentration, and temperature.
:::
`;
