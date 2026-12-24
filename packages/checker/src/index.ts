// Everything the checker offers. Browser code imports "@appforge/checker/core"
// instead, which leaves out the parts that need Node.js (disk access).
export * from "./core";
/** A practice folder on disk, read with Node's own file functions. Used by tests and the content validator. */
export { diskFolder } from "./disk";
