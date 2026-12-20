import type { PluginForgeMergeCapability } from "@getpaseo/plugin";
import { z } from "zod";

/** Matches the server adapter's `forgeSpecific` envelope for Azure DevOps. */
export const mergeFactsSchema = z
  .object({
    forge: z.literal("azure-devops"),
    mergeable: z.enum(["MERGEABLE", "CONFLICTING", "UNKNOWN"]).optional().default("UNKNOWN"),
    state: z.enum(["open", "merged", "closed"]).optional().default("open"),
    hasMerged: z.boolean().optional().default(false),
    autoCompleteEnabled: z.boolean().optional().default(false),
    autoCompleteStrategy: z.string().nullable().optional().default(null),
  })
  .passthrough();

export type MergeFacts = z.infer<typeof mergeFactsSchema>;

export function deriveMergeCapability(facts: MergeFacts): PluginForgeMergeCapability {
  const isOpen = facts.state === "open" && !facts.hasMerged;
  return {
    directMergeReady: isOpen && facts.mergeable === "MERGEABLE" && !facts.autoCompleteEnabled,
    canEnableAutoMerge: isOpen && !facts.autoCompleteEnabled,
    autoMergeEnabled: facts.autoCompleteEnabled,
    canDisableAutoMerge: facts.autoCompleteEnabled,
    mergeBlockedByQueue: false,
    allowedMethods: ["merge", "squash"],
    preferredMethod:
      facts.autoCompleteStrategy === "squash"
        ? "squash"
        : facts.autoCompleteStrategy
          ? "merge"
          : null,
  };
}
