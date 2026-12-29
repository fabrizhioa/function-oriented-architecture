/** @type {import('eslint').Rule.RuleModule} */
export const noThisRule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow `this` expressions in FOPA codebases.",
      recommended: true,
    },
    schema: [],
    messages: {
      noThis:
        "FOPA forbids `this`. Pass dependencies via closure injection or explicit arguments.",
    },
  },
  create(context) {
    return {
      ThisExpression(node) {
        context.report({ node, messageId: "noThis" });
      },
    };
  },
};
