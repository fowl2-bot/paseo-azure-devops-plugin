import type { PluginForgeDefinition } from "@getpaseo/plugin";

/**
 * Same shape the built-in adapter describes, so the app renders Azure DevOps
 * nouns (`!123` for pull requests, `#123` for work items) once the plugin's
 * client provider is registered.
 */
export const azureDevOpsDefinition = {
  id: "azure-devops",
  displayName: "Azure DevOps",
  changeRequestAbbrev: "PR",
  changeRequestNoun: "pull request",
  changeRequestNumberPrefix: "!",
  issueNumberPrefix: "#",
  signIn: { cli: "az", command: "az login" },
  cloudHosts: ["dev.azure.com", "ssh.dev.azure.com"],
} as const satisfies PluginForgeDefinition;
