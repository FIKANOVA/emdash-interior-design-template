import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { handleEnquiry } from '../../utils/enquiries';
export const POST: APIRoute = ({request}) => handleEnquiry(request, env as Env);
