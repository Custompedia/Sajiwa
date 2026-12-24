// Entry of the Cloudflare Worker (wrangler.jsonc "main"): the OpenNext worker, plus byte ranges for videos and the
// photos of the CMS.
//
// Workers static assets answer a `Range` request with the whole file and a 200. Safari and iOS
// first probe a <video> with `Range: bytes=0-1` and only play it when that comes back as a 206,
// so requests for .mp4 files are routed here first (`run_worker_first` in wrangler.jsonc) and
// answered with the requested slice.
//
// /media/* are the photos uploaded in the CMS, straight from the R2 bucket without starting Next.js.
// Everything else goes to the OpenNext worker unchanged.
import openNext from "./.open-next/worker.js";
import { serveMedia } from "./shared/media.ts";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

const worker = {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (request.method === "GET" || request.method === "HEAD") {
      if (pathname.endsWith(".mp4")) return video(request, env);
      if (pathname.startsWith("/media/")) return serveMedia(env.MEDIA, request, ctx);
    }
    return openNext.fetch(request, env, ctx);
  },
};

export default worker;

async function video(request, env) {
  // the asset binding ignores Range anyway; ask for the whole file and slice it (the loops are a few MB)
  const asset = await env.ASSETS.fetch(new Request(request.url, { method: "GET" }));
  if (!asset.ok) return asset;

  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");
  const body = await asset.arrayBuffer();
  const size = body.byteLength;
  const head = request.method === "HEAD";

  const range = parseRange(request.headers.get("Range"), size);
  if (range === null) {
    headers.set("Content-Length", String(size));
    return new Response(head ? null : body, { status: 200, headers });
  }
  if (range === "unsatisfiable") {
    headers.set("Content-Range", `bytes */${size}`);
    headers.delete("Content-Length");
    return new Response(null, { status: 416, headers });
  }
  const [start, end] = range;
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(head ? null : body.slice(start, end + 1), { status: 206, headers });
}

/** A single `bytes=` range as [start, end] (inclusive); null to send the whole file, "unsatisfiable" for a 416. */
function parseRange(value, size) {
  const match = value && /^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if (!match) return null; // no Range, or several ranges: the whole file is a valid answer
  const [, from, to] = match;
  if (from === "" && to === "") return null;
  let start;
  let end;
  if (from === "") {
    // suffix range: the last N bytes
    start = Math.max(size - Number(to), 0);
    end = size - 1;
  } else {
    start = Number(from);
    end = to === "" ? size - 1 : Math.min(Number(to), size - 1);
  }
  if (start >= size || start > end) return "unsatisfiable";
  return [start, end];
}
