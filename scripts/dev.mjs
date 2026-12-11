import {spawnSync} from 'node:child_process';
const result=spawnSync('pnpm',['exec','astro','dev','--host','127.0.0.1',...process.argv.slice(2)],{stdio:'inherit',env:{...process.env,TEMPLATE_LOCAL_IMAGES:'1'}});
process.exitCode=result.status??1;
