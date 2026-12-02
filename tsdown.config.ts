import { defineConfig, type UserConfig } from "tsdown";

const entryPoints: Record<string, string> = {
  bundle: "src/index.ts",
  Signal: "src/signal.ts",
  EventEmitter: "src/event-emitter.ts",
  Set: "src/set.ts",
  Map: "src/map.ts",
  Registry: "src/registry.ts",
};

const commonConfig: UserConfig = {
  platform: "neutral",
  format: ["esm"],
  target: "es2022",
  dts: true,
  treeshake: true,
  outDir: "bundles",
  inputOptions: {
    experimental: {
      attachDebugInfo: "none",
    },
  },
  deps: {
    alwaysBundle: ["@fimbul-works/hvat"],
  },
};

export default defineConfig(
  Object.entries(entryPoints).map(([key, entry]) => ({
    entry: {
      [key]: entry,
    },
    ...commonConfig,
  })),
);
