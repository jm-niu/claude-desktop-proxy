export const MODEL_ALIASES = Object.freeze({
  "claude-deepseek-v4-pro": "deepseek-v4-pro",
  "claude-deepseek-v4-flash": "deepseek-v4-flash"
});

export function rewriteModelName(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return body;
  }

  const mappedModel = MODEL_ALIASES[body.model];
  if (!mappedModel) {
    return body;
  }

  return {
    ...body,
    model: mappedModel
  };
}
