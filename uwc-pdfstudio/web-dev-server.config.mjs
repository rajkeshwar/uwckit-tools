import { esbuildPlugin } from '@web/dev-server-esbuild';

export default {
  rootDir:     '..',
  appIndex:    'uwc-pdfstudio/index.html',   // index.html is now at the project root
  open:        '/uwc-pdfstudio/',
  watch:       true,
  nodeResolve: true,
  plugins: [
    esbuildPlugin({
      ts:       true,
      target:   'es2020',
      tsconfig: './tsconfig.json',
    }),
  ],
};
