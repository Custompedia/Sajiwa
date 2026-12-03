/** One encoding of a video; `type` includes the codec so the browser can say if it plays it. */
export type VideoSource = { src: string; type: string };

/** First source this browser can decode (best-compressed first, H.264 last as the universal fallback). */
export function pickSource(video: HTMLVideoElement, sources: VideoSource[]) {
  return (sources.find((s) => video.canPlayType(s.type) !== "") ?? sources[sources.length - 1]).src;
}
