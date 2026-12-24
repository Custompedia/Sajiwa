import { getCloudflareContext } from "@opennextjs/cloudflare";
import { serveMedia } from "@shared/media";

/**
 * The CMS's photos during development. On Cloudflare worker.mjs answers /media/* first, so this never runs there.
 */
export async function GET(request: Request) {
  try {
    const { env, ctx } = await getCloudflareContext({ async: true });
    if (env.MEDIA) return await serveMedia(env.MEDIA, request, ctx);
  } catch (error) {
    console.error("CMS: photo not readable.", error);
  }
  return new Response("Not found", { status: 404 });
}
