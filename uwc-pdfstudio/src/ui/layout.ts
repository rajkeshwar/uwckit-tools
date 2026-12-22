import { html, type TemplateResult } from 'lit';

/** Circles-and-connectors step indicator shared by the PDF tools. */
export function toolSteps(active: number, steps: Array<[string, string]>): TemplateResult {
  return html`<uwc-stepper style="--uwc-step-content-padding:0" .activeStep=${active} no-nav>
    ${steps.map(([header, sub]) => html`<uwc-stepper-panel header=${header} subheader=${sub}></uwc-stepper-panel>`)}
  </uwc-stepper>`;
}

/** Two-column tool body: main column left, action + options panel right. */
export function toolLayout(main: TemplateResult, aside: TemplateResult): TemplateResult {
  return html`
    <style>
      .tool-grid { display: grid; gap: 1.5rem; grid-template-columns: minmax(0, 1fr); align-items: start; text-align: left; }
      @media (min-width: 1000px) { .tool-grid { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); } }
    </style>
    <div class="tool-grid">
      <uwc-stack gap="md">${main}</uwc-stack>
      <uwc-stack gap="md">${aside}</uwc-stack>
    </div>`;
}

/** Placeholder shown under the uploader until files are chosen. */
export function toolEmpty(icon: string, heading: string, description: string): TemplateResult {
  return html`<uwc-empty bordered icon=${icon} severity="primary" heading=${heading} description=${description}></uwc-empty>`;
}
