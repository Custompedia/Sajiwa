/*
 * Section setups (SplitText, initial states, ScrollTriggers) used to run all
 * at once in the commit that hydrates the page: one long main-thread task.
 * `inOrder` runs them one per task instead, in the order they were queued,
 * which is the order the sections appear on the page. That order matters:
 * a ScrollTrigger must be created after any pinned section above it.
 *
 * Nothing visible changes: until its setup runs a section simply keeps its
 * server-rendered state, exactly as it does before hydration, and the whole
 * queue drains within a few frames of the page becoming interactive.
 */
const queue: (() => void)[] = [];
let channel: MessageChannel | null = null;
let pumping = false;

function pump() {
  const job = queue.shift();
  if (!job) {
    pumping = false;
    return;
  }
  // post first, so a throwing setup cannot stall the sections after it
  channel!.port2.postMessage(null);
  job();
}

/** Queue `job`; returns a function that cancels it if it has not run yet. */
export function inOrder(job: () => void) {
  queue.push(job);
  if (!pumping) {
    pumping = true;
    // MessageChannel rather than setTimeout: no 4 ms clamp, not throttled in background tabs
    channel ??= new MessageChannel();
    channel.port1.onmessage = pump;
    channel.port2.postMessage(null);
  }
  return () => {
    const i = queue.indexOf(job);
    if (i >= 0) queue.splice(i, 1);
  };
}
