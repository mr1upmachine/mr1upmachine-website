import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'mr1upmachine-website',
    compatibilityDate: '2026-09-21',
    compatibilityFlags: ['global_fetch_strictly_public'],
    env: {
      LISTS: bindings.kv({ id: '7c2040b839404515817c0df246906d16' }),
    },
    observability: { enabled: true },
  },
});
