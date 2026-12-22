// Must be first — enables Lit to hydrate Declarative Shadow DOM from SSR
// instead of discarding and re-rendering the pre-rendered markup.
import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
import './app.js';
