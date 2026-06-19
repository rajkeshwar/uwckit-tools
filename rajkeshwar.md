Pull the skills of a Software Architect. Make the uwckit-tools an NPM monorepo. In the sample folder we have two files for Uwc-bookcraft and uwc-resumeforge. I want to offer the funtionality of these two apps through one application only. I also want to add another feature which is same as uwc-resumeforge. But it should be basically to prepare bio data for indian marriages. Hence please propose me a name of this npm package which should offer uwc-bookcraft for book creation. uwc-resumeforge for resume creation and for biodata creation. For all three since the core engine remains same from markdown with special syntax to pdf creation. Hence these can be served from the same application.  

So please come up with the name of the module which should offer resume, book and biodata creation. Other two module of the monorepo would be uwc-pdfstudio, uwc-proshot. Just link them in npm monorepo. Use simple npm monorepo. DO not use pnpm or learna. 

Configure the application with Lit, Typescript, @uwckit/components using CDN. Use web-dev-server and rollup for building 

```js
import merge from "deepmerge";
import { createSpaConfig } from "@open-wc/building-rollup";
import typescript from "@rollup/plugin-typescript";
import copy from "rollup-plugin-copy";

const baseConfig = createSpaConfig({});

export default merge(baseConfig, {
  input: "./index.html",
  plugins: [
    typescript(),
    copy({
      targets: [{ src: "assets", dest: "dist" }],
    }),
  ],
});
```

And with web-test-runner.

```js
import { esbuildPlugin } from "@web/dev-server-esbuild";

export default {
  plugins: [esbuildPlugin({ ts: true, tsconfig: "tsconfig.json" })],
};
```

Come up with very good design proposal . Keep uwc-pdfstudio and uwc-proshot unchanged. I am refering the combined application of book, resume and biodata as calling it as uwc-forge. You should come up with a good name. For your understanding I will refer them as uwc-forge throughout the requirement of the plan. 

You modular design should be following SOLID principle. Come up with core engine where markdown's special syntax definition is registered. Then for each module there is a plugin which has the definition of these special markdown syntax. The core should have all the required markup definition baked in which is shareable. Add another module in uwc-forge named docs in which user is able to create general document like to give homework to student. Here are the features of docs module 


Features of docs
- The markdown should offer questions Answer for students worksheet. 
- It should offer maths worksheet addition, substraction etc which envolve shapes. 
- It should offer diagrams via mermaid
- It should offer all general purpose systax or shapes needed to prepare a document. 

Hence please come up with your architectural susggestions. 