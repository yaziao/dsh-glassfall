import * as esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['src/client/index.js'],
  bundle: true,
  outfile: 'lib/client.js',
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  jsx: 'transform',
  loader: { '.png': 'dataurl' },
  external: ['react', 'react/jsx-runtime'],
  banner: {
    js: 'window.__ModuleLoader__.load({ id: "dsh-glassfall", factory: (require) => {\nvar module = { exports: {} };\nvar exports = module.exports;',
  },
  footer: {
    js: 'return module.exports;\n}});',
  },
});
