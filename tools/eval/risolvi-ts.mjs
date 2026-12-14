// Lets Node import the project's .ts files written without an extension
// (e.g. import '../tipi'), as Metro does in the app.
// Usage: node --import ./tools/eval/risolvi-ts.mjs tools/eval/<script>.ts
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (errore) {
      if (!specifier.startsWith('.')) throw errore;
      for (const prova of [`${specifier}.ts`, `${specifier}.tsx`, `${specifier}/index.ts`]) {
        try {
          return nextResolve(prova, context);
        } catch {}
      }
      throw errore;
    }
  },
});
