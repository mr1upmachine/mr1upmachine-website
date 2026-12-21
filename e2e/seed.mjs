// Fills a local KV with the fixtures, one key per file, for the site under test to read.
import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import process from 'node:process';
import config from '../cloudflare.config.ts';

const stateDir = process.env.KV_STATE_DIR;
if (!stateDir) throw new Error('Set KV_STATE_DIR to where the local KV state goes');

const fixtures = join(import.meta.dirname, 'fixtures');
const cf = join(import.meta.dirname, '../node_modules/cf/bin/cf');
const namespaceId = config.worker.env.LISTS.id;

rmSync(stateDir, { recursive: true, force: true });

readdirSync(fixtures)
  .filter((file) => file.endsWith('.json'))
  .forEach((file) =>
    execFileSync(
      process.execPath,
      [
        cf,
        'kv',
        'keys',
        'put',
        basename(file, '.json'),
        '--local',
        '--quiet',
        ...['--persist-to', stateDir],
        ...['--namespace-id', namespaceId],
        ...['--file', join(fixtures, file)],
      ],
      { stdio: ['ignore', 'ignore', 'inherit'] }
    )
  );
