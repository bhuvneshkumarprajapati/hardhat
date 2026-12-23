import type { TestEventData } from "./types.js";
import type * as GithubActionsCoreT from "@actions/core";

import path from "node:path";
import { fileURLToPath } from "node:url";

import { formatError, parseStackLine } from "./error-formatting.js";
import { cleanupTestFailError } from "./node-test-error-utils.js";

// We don't load github actions core on local runs
let core: typeof GithubActionsCoreT | undefined;

export async function annotatePR(
  event: TestEventData["test:fail"],
): Promise<void> {
  if (
    process.env.GITHUB_ACTIONS === undefined ||
    process.env.NO_GITHUB_ACTIONS_ANNOTATIONS !== undefined
  ) {
    return;
  }

  if (core === undefined) {
    core = await import("@actions/core");
  }

  const error = event.details.error;

  const location = getLocation(error);
  if (location === undefined) {
    return;
  }

  core.error(formatError(error), {
    file: location.file,
    startLine: location.line,
    startColumn: location.column,
    title: event.name,
  });
}

export function getLocation(
  error: Error,
): { file: string; line: number; column: number } | undefined {
  error = cleanupTestFailError(error);

  const workspace = process.env.GITHUB_WORKSPACE ?? process.cwd();
  for (const frame of error.stack?.split("\n") ?? []) {
    const { reference } = parseStackLine(frame);
    if (
      reference?.lineNumber === undefined ||
      reference.columnNumber === undefined
    ) {
      continue;
    }

    let file = reference.location;
    if (file.startsWith("file://")) {
      try {
        file = fileURLToPath(file);
      } catch {
        // A malformed frame should not prevent subsequent annotations.
        continue;
      }
    }

    if (!path.isAbsolute(file)) {
      continue;
    }

    const relativePath = path.relative(workspace, file);
    if (
      relativePath === "" ||
      relativePath === ".." ||
      relativePath.startsWith(".." + path.sep) ||
      path.isAbsolute(relativePath)
    ) {
      continue;
    }

    return {
      file: relativePath,
      line: Number(reference.lineNumber),
      column: Number(reference.columnNumber),
    };
  }

  return undefined;
}
