import { esbuildPlugin } from '@web/dev-server-esbuild';

/** @type {import('@web/dev-server').DevServerConfig} */
export default {
  port: 3003,
  watch: true,
  nodeResolve: true,
  plugins: [
    esbuildPlugin({
      ts: true,
      target: 'es2020',
      // The plugin reads this file and forwards it as tsconfigRaw to esbuild's
      // transform API — enabling experimentalDecorators so Lit field decorators
      // (@state, @property) compile correctly instead of using TC39 mode.
      tsconfig: './tsconfig.json',
    }),
  ],
};
