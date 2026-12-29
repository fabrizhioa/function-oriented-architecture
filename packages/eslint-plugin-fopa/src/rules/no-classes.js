/** @type {import('eslint').Rule.RuleModule} */
export const noClassesRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow class declarations and class expressions in FOPA codebases.",
      recommended: true,
    },
    schema: [],
    messages: {
      noClass:
        "FOPA forbids classes. Use a function factory with closure injection instead.",
    },
  },
  create(context) {
    return {
      ClassDeclaration(node) {
        context.report({ node, messageId: "noClass" });
      },
      ClassExpression(node) {
        context.report({ node, messageId: "noClass" });
      },
    };
  },
};
