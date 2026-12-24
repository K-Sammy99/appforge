// Runs one learner program, away from the page, so a never-ending loop can be
// stopped without freezing anything. The page ends this worker after 10 seconds.
import { runInSandbox } from "@appforge/checker/sandbox";

self.onmessage = async (e: MessageEvent<{ path: string; source: string }>) => {
  const result = await runInSandbox(e.data.path, e.data.source);
  (self as unknown as Worker).postMessage(result);
};
