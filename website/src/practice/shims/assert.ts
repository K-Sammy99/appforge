// A browser stand-in for Node's "assert", which snack-sdk uses for simple checks.
export default function assert(value: unknown, message?: string): asserts value {
  if (!value) throw new Error(message ?? "Assertion failed");
}
