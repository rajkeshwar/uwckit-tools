// web-dev-server.config.mjs — Development server with esbuild TypeScript transform
import { esbuildPlugin } from '@web/dev-server-esbuild';

export default {
  rootDir:     '..',
  appIndex:    'uwc-bookcraft/index.html',
  open:        '/uwc-bookcraft/',
  watch:       true,
  nodeResolve: true,

  plugins: [
    // esbuild handles TypeScript and modern JS — much faster than tsc
    esbuildPlugin({
      ts:       true,
      tsx:      false,
      target:   'es2020',
      tsconfig: './tsconfig.json',
    }),
  ],
};
