// rollup.config.js — Production bundle configuration
import resolve    from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';
import commonjs   from '@rollup/plugin-commonjs';
import { terser } from 'rollup-plugin-terser';
import copy       from 'rollup-plugin-copy';
import { rollupPluginHTML as html } from '@web/rollup-plugin-html';

const production = process.env.NODE_ENV === 'production';

// Sub-path hosting: scripts/build-site.mjs sets BASE_PATH=/<tool>/ so hashed assets resolve under it.
const BASE = process.env.BASE_PATH || '/';

export default {
  // The HTML plugin reads <script type="module" src="/src/main.ts">,
  // bundles it, and rewrites the tag to the hashed output.
  input: 'index.html',
  output: {
    dir:            'dist',
    format:         'es',
    sourcemap:      !production,
    chunkFileNames: 'chunks/[name]-[hash].js',
    manualChunks: (id) => {
      if (id.includes('node_modules/lit')) return 'lit';
    }
  },
  plugins: [
    html({ minify: production, publicPath: BASE, extractAssets: false }),

    resolve({
      browser:          true,
      preferBuiltins:   false,
      exportConditions: ['browser', 'import', 'module', 'default']
    }),
    commonjs(),
    typescript({
      tsconfig:       './tsconfig.json',
      declaration:    false,
      declarationMap: false,
      sourceMap:      !production
    }),

    production && terser({
      format:   { comments: false },
      compress: { passes: 2 }
    })
  ].filter(Boolean),

  onwarn(warning, warn) {
    if (warning.code === 'CIRCULAR_DEPENDENCY') return;
    warn(warning);
  }
};
