import {readFile,writeFile} from 'node:fs/promises';
const built=JSON.parse(await readFile('dist/server/wrangler.json','utf8'));
const preview=JSON.parse(await readFile('wrangler.preview.json','utf8'));
for(const name of ['name','account_id','d1_databases','r2_buckets','kv_namespaces','vars'])built[name]=preview[name];
for(const name of ['routes','workers_dev','preview_urls'])if(name in preview)built[name]=preview[name];
built.assets.run_worker_first=true;
await writeFile('dist/server/wrangler.preview.json',JSON.stringify(built,null,2));
console.log('Prepared preview from the built Worker; isolated resources only.');
