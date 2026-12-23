import type { TestEventData } from "./types.js";

export interface GlobalDiagnostics {
  tests: number;
  suites: number;
  pass: number;
  fail: number;
  cancelled: number;
  skipped: number;
  todo: number;
  // eslint-disable-next-line @typescript-eslint/naming-convention -- keeping this aligned with the node:test event
  duration_ms: number;
}

/**
 * This function receives all the diagnostics that have been emitted by the test
 * run, and tries to parse a set of well-known global diagnostics that node:test
 * emits to report the overall status of the test run.
 *
 * If the diagnostics are not recognized, or can't be parsed effectively, they
 * are returned as `unusedDiagnostics`, so that we can print them at the end.
 */
export function processGlobalDiagnostics(
  diagnostics: Array<TestEventData["test:diagnostic"]>,
): {
  globalDiagnostics: GlobalDiagnostics;
  unusedDiagnostics: Array<TestEventData["test:diagnostic"]>;
} {
  const globalDiagnostics: GlobalDiagnostics = {
    tests: 0,
    suites: 0,
    pass: 0,
    fail: 0,
    cancelled: 0,
    skipped: 0,
    todo: 0,
    duration_ms: 0,
  };

  const unusedDiagnostics = [];
  for (const diagnostic of diagnostics) {
    if (diagnostic.nesting !== 0) {
      unusedDiagnostics.push(diagnostic);
      continue;
    }

    // User diagnostics can start with a summary key. Only consume a complete
    // counter or duration, never a numeric prefix of a longer message.
    const match = /^(\w+) (\d+(?:\.\d+)?)$/.exec(diagnostic.message);
    if (match === null || !Object.hasOwn(globalDiagnostics, match[1])) {
      unusedDiagnostics.push(diagnostic);
      continue;
    }

    /* eslint-disable-next-line @typescript-eslint/consistent-type-assertions --
    We checked that this is a key of globalDiagnostics */
    const name = match[1] as keyof GlobalDiagnostics;
    const value = Number(match[2]);
    if (
      !Number.isFinite(value) ||
      (name !== "duration_ms" && !Number.isSafeInteger(value))
    ) {
      unusedDiagnostics.push(diagnostic);
      continue;
    }

    globalDiagnostics[name] = value;
  }

  return { globalDiagnostics, unusedDiagnostics };
}
