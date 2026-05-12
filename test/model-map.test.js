import assert from "node:assert/strict";
import test from "node:test";
import { rewriteModelName } from "../src/model-map.js";

test("rewrites Claude-prefixed DeepSeek Pro model", () => {
  assert.deepEqual(rewriteModelName({ model: "claude-deepseek-v4-pro" }), {
    model: "deepseek-v4-pro"
  });
});

test("rewrites Claude-prefixed DeepSeek Flash model", () => {
  assert.deepEqual(rewriteModelName({ model: "claude-deepseek-v4-flash" }), {
    model: "deepseek-v4-flash"
  });
});

test("keeps unknown model names unchanged", () => {
  assert.deepEqual(rewriteModelName({ model: "deepseek-v4-pro" }), {
    model: "deepseek-v4-pro"
  });
});
