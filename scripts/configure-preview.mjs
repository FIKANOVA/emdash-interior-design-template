import { readFile, writeFile } from 'node:fs/promises';
const required = name => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing preview configuration: ${name}`);
  return value;
};
const config = JSON.parse(await readFile('wrangler.jsonc', 'utf8'));
const name = required('PREVIEW_NAME');
if (!/^[a-z0-9-]*preview[a-z0-9-]*$/.test(name)) throw new Error('A preview Worker name is required');
config.name = name;
config.account_id = required('CLOUDFLARE_ACCOUNT_ID');
config.d1_databases = [{ binding: 'DB', database_name: required('PREVIEW_DATABASE_NAME'), database_id: required('PREVIEW_DATABASE_ID') }];
config.r2_buckets = [{ binding: 'MEDIA', bucket_name: required('PREVIEW_MEDIA_BUCKET') }];
config.kv_namespaces = [{ binding: 'SESSION', id: required('PREVIEW_SESSION_ID') }];
config.vars = { DEMO_MODE: 'true', ENQUIRIES_ENABLED: 'false', PRIVATE_PREVIEW: 'true' };
await writeFile('wrangler.preview.json', JSON.stringify(config, null, 2));
console.log('Prepared private preview configuration; no enquiry or delivery binding.');
