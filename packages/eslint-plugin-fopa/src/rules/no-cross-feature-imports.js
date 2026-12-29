import path from "node:path";

const extractFeatureName = (filePath) => {
  const normalized = filePath.replace(/\\/g, "/");
  const match = normalized.match(/(?:^|\/)features\/([^/]+)\//);
  return match ? match[1] : null;
};

/** @type {import('eslint').Rule.RuleModule} */
export const noCrossFeatureImportsRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Enforce feature isolation: prevent importing internal files from another feature.",
      recommended: true,
    },
    schema: [],
    messages: {
      crossFeature:
        "Feature '{{from}}' cannot import internal file '{{importPath}}' from feature '{{to}}'. Import from the feature public entry point (index) or shared/types instead.",
    },
  },
  create(context) {
    const filename = context.filename || "";
    const currentFeature = extractFeatureName(filename);
    if (!currentFeature) return {};

    return {
      ImportDeclaration(node) {
        const source = String(node.source.value || "");
        let targetFeature = null;
        let isInternalImport = false;

        // Check alias-style imports like @/features/billing/factory
        const aliasMatch = source.match(
          /(?:^|\/)features\/([^/]+)(?:\/(.*))?$/
        );
        if (aliasMatch) {
          targetFeature = aliasMatch[1];
          const subPath = aliasMatch[2] || "";
          isInternalImport =
            subPath !== "" && subPath !== "index" && subPath !== "types";
        } else if (source.startsWith(".")) {
          // Resolve relative imports
          const resolved = path.resolve(path.dirname(filename), source);
          const normalized = resolved.replace(/\\/g, "/");
          const relMatch = normalized.match(
            /(?:^|\/)features\/([^/]+)(?:\/(.*))?$/
          );
          if (relMatch) {
            targetFeature = relMatch[1];
            const subPath = (relMatch[2] || "").replace(/\.(ts|tsx|js|mjs)$/, "");
            isInternalImport =
              subPath !== "" && subPath !== "index" && subPath !== "types";
          }
        }

        if (
          targetFeature &&
          targetFeature !== currentFeature &&
          isInternalImport
        ) {
          context.report({
            node: node.source,
            messageId: "crossFeature",
            data: {
              from: currentFeature,
              to: targetFeature,
              importPath: source,
            },
          });
        }
      },
    };
  },
};
