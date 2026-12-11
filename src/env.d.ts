/// <reference types="astro/client" />
interface Env { PRIVATE_PREVIEW?: string; PREVIEW_AUTH?: string; DB: D1Database; MEDIA: R2Bucket; SESSION: KVNamespace; DEMO_MODE?: string; ENQUIRIES_ENABLED?: string; ENQUIRIES?: D1Database; }
