import { defineForgeClientProvider, defineForgeFacts } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { azureDevOpsDefinition } from "./shared/providers.js";
import { deriveMergeCapability, mergeFactsSchema } from "./shared/facts.js";

/** Same official Azure DevOps mark the built-in icon component uses. */
const AZURE_DEVOPS_ICON_PATH =
  "M0 8.877L2.247 5.91l8.405-3.416V.022l7.37 5.393L2.966 8.338v8.225L0 15.707zm24-4.45v14.651l-5.753 4.9-9.303-3.057v3.056l-5.978-7.416 15.057 1.798V5.415z";

function encodeBranch(branch: string): string {
  return branch.split("/").map(encodeURIComponent).join("/");
}

export default function contribute(client: PluginClientContext) {
  const remove = client.addForgeClientProvider(
    defineForgeClientProvider({
      definition: azureDevOpsDefinition,
      facts: defineForgeFacts({
        family: "azure-devops",
        schema: mergeFactsSchema,
        deriveMergeCapability,
      }),
      // Azure carries the branch and file in query parameters, so there is no
      // path infix to give; the suffix builders (contract patch) cover it.
      urlGrammar: {
        buildTreeSuffix: ({ branch }) => `?version=GB${encodeBranch(branch)}`,
        buildBlobSuffix: ({ branch, path, lineStart, lineEnd }) => {
          let suffix = `?path=/${encodeBranch(path)}&version=GB${encodeBranch(branch)}`;
          if (lineStart && lineStart > 0) {
            suffix += `&line=${lineStart}`;
            if (lineEnd && lineEnd > lineStart) suffix += `&lineEnd=${lineEnd}`;
          }
          return suffix;
        },
        referencePaths: [{ kind: "change_request", infix: "/pullrequest/", sigil: "!" }],
      },
      view: {
        icon: { kind: "svg-path", viewBox: [0, 0, 24, 24], path: AZURE_DEVOPS_ICON_PATH },
        brandColor: { light: "#0078D4", dark: "#3393E0" },
      },
    })
  );
  return () => {
    void remove();
  };
}
