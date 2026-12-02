import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import * as observable from "./index.js";

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
const examples = Array.from(
  readme.matchAll(/^```typescript[ \t]*\r?\n([\s\S]*?)^```[ \t]*\r?$/gm),
  ([, source]) => source,
);

const expectedExamples = [
  { name: "Signal", logs: [["Hello!"], ["First message", "Hello!"]] },
  {
    name: "EventEmitter",
    logs: [["alice"], ["First login", "alice"], ["bob"]],
  },
  { name: "ObservableValue", logs: [[0], [2], [4]] },
  {
    name: "ObservableMap",
    logs: [
      ["add", "alice", 10],
      ["update", "alice", 11],
      ["delete", "alice", undefined],
    ],
  },
  {
    name: "ObservableSet",
    logs: [
      ["add", "alice"],
      ["add", "bob"],
      ["delete", "alice"],
      ["clear", undefined],
    ],
  },
  { name: "ObservableRegistry", logs: [[{ level: "debug" }]] },
];

describe("README examples", () => {
  it("has an expected result for every TypeScript example", () => {
    expect(examples).toHaveLength(expectedExamples.length);
  });

  for (const [index, { name, logs }] of expectedExamples.entries()) {
    it(name, () => {
      const { outputText } = ts.transpileModule(examples[index], {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ESNext,
        },
      });

      const log = vi.fn();
      const requireExampleImport = (specifier: string) => {
        expect(specifier).toBe("@fimbul-works/observable");
        return observable;
      };

      // Resolve the package import to the current source, even on a clean checkout.
      const run = new Function("require", "exports", "console", outputText);
      run(requireExampleImport, {}, { log });

      expect(log.mock.calls).toEqual(logs);
    });
  }
});
