import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { pathToFileURL } from "node:url";

import { getLocation } from "../src/github-actions.js";

const workspace = process.env.GITHUB_WORKSPACE ?? process.cwd();

describe("GitHub Actions annotations", () => {
  it("Should find the first workspace frame after an external frame", () => {
    const error = new Error("failure");
    const file = path.join(workspace, "test", "example file.ts");
    error.stack = [
      "Error: failure",
      "    at fn (node:internal/test_runner/test:42:1)",
      `    at ${pathToFileURL(file).href}:12:3`,
    ].join("\n");

    assert.deepEqual(getLocation(error), {
      file: path.join("test", "example file.ts"),
      line: 12,
      column: 3,
    });
  });

  it("Should ignore siblings with the same path prefix", () => {
    const error = new Error("failure");
    const file = path.join(`${workspace}-other`, "test.ts");
    error.stack = `Error: failure\n    at fn (${file}:4:2)`;

    assert.equal(getLocation(error), undefined);
  });
});
