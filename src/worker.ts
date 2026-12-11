import {handleEnquiry} from './utils/enquiries';
import handler, {createScheduledHandler,PluginBridge} from '@emdash-cms/cloudflare/worker';
export {PluginBridge};
// Resized images are keyed by media ID and size, so they can be reused at the edge for a day.
// Runs after the private-preview gate; only successful image responses are stored.
const IMAGE_CACHE_CONTROL = 'public, max-age=86400';
async function cachedImage(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
 const key = new Request(new URL(request.url).toString(), {method: 'GET'});
 const cache = (caches as unknown as {default: Cache}).default;
 const hit = await cache.match(key);
 if (hit) return hit;
 const response = await handler.fetch!(request as Parameters<NonNullable<typeof handler.fetch>>[0], env, ctx);
 if (response.status !== 200 || !response.headers.get('Content-Type')?.startsWith('image/') || response.headers.has('Set-Cookie')) return response;
 const cacheable = new Response(response.body, response);
 cacheable.headers.set('Cache-Control', IMAGE_CACHE_CONTROL);
 ctx.waitUntil(cache.put(key, cacheable.clone()));
 return cacheable;
}
export default {
 ...handler,
 async fetch(request: Parameters<NonNullable<typeof handler.fetch>>[0], env: Env, ctx: ExecutionContext) {
  if (env.PRIVATE_PREVIEW === 'true' && (!env.PREVIEW_AUTH || (request.headers.get('Authorization') !== `Basic ${env.PREVIEW_AUTH}` && request.headers.get('X-Preview-Key') !== env.PREVIEW_AUTH))) return new Response('Private preview',{status:401,headers:{'WWW-Authenticate':'Basic realm="Template preview"','Cache-Control':'no-store'}});
  if (new URL(request.url).pathname === '/api/enquiries' && request.method === 'POST') return handleEnquiry(request,env);
  if (!handler.fetch) return new Response('Unavailable',{status:503});
  // The preview gate has verified Basic auth; CMS authentication uses its own cookies or bearer token.
  let cmsRequest = request;
  if (env.PRIVATE_PREVIEW === 'true' && request.headers.get('Authorization')?.startsWith('Basic ')) {
   const headers = new Headers(request.headers); headers.delete('Authorization');
   // Request reconstruction preserves the payload; the runtime supplies its own request metadata.
   cmsRequest = new Request(request,{headers}) as typeof request;
  }
  if (request.method === 'GET' && new URL(request.url).pathname === '/_image') return cachedImage(cmsRequest,env,ctx);
  return handler.fetch(cmsRequest,env,ctx);
 },
 scheduled:createScheduledHandler()
};
