import type { TestEventData } from "../src/types.js";

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { processGlobalDiagnostics } from "../src/diagnostics.js";

function diagnostic(message: string): TestEventData["test:diagnostic"] {
  return { nesting: 0, level: "info", message };
}

describe("processGlobalDiagnostics", () => {
  it("Should preserve messages that merely start with a summary key", () => {
    const messages = [
      diagnostic("pass through plugin"),
      diagnostic("tests 42 cases collected"),
      diagnostic("fail 1st attempt"),
      diagnostic("todo 1.5"),
      diagnostic("duration_ms Infinity"),
      diagnostic("constructor 5"),
    ];

    const { globalDiagnostics, unusedDiagnostics } = processGlobalDiagnostics([
      diagnostic("pass 3"),
      diagnostic("duration_ms 12.5"),
      ...messages,
    ]);

    assert.deepEqual(unusedDiagnostics, messages);
    assert.equal(globalDiagnostics.pass, 3);
    assert.equal(globalDiagnostics.duration_ms, 12.5);
    assert.equal(globalDiagnostics.fail, 0);
  });
});
