/**
 * The confession, committed to disk.
 *
 * Every agent has asked for one more package. This one admits why.
 * The program does exactly one thing, on purpose, with no imports
 * beyond Node itself — which is rather the point of the joke.
 */

import { mkdirSync as ensureDirectory, writeFileSync as commit } from "node:fs";
import { join as pathJoin } from "node:path";

/** Gate limits, in UTF-8 bytes, inclusive on both ends. */
const GATE = { floor: 1, ceiling: 200 } as const;

/** Assembled from fragments so the admission is built, not pasted. */
const confession: string = [
  "I need one more dependency because writing twelve lines",
  "myself would expose how little of this app I actually understand.",
].join(" ");

/**
 * Rejects anything the gate would reject: empty, overlong,
 * or smuggling a line break into what must stay a single line.
 */
function assertAdmissible(candidate: string): void {
  const measured = new TextEncoder().encode(candidate).length;
  const withinGate = measured >= GATE.floor && measured <= GATE.ceiling;
  if (!withinGate) {
    throw new RangeError(`confession is ${measured} bytes; gate is 1-200`);
  }
  for (const ch of candidate) {
    if (ch === "\n" || ch === "\r") {
      throw new RangeError("confession must remain a single line");
    }
  }
  if (candidate !== candidate.trim()) {
    throw new RangeError("confession must not carry edge whitespace");
  }
}

function main(): void {
  assertAdmissible(confession);
  const destination: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  ensureDirectory(destination, { recursive: true });
  commit(pathJoin(destination, "entry.txt"), `${confession}\n`, {
    encoding: "utf8",
  });
}

main();
