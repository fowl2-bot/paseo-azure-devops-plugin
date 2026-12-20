import {
  defineForgeServerProvider,
  type PluginServerContext,
} from "@getpaseo/plugin/server";
import { createAzureDevOpsService } from "./server/azure.js";
import { isAzureDevOpsHost } from "./server/remote.js";
import { azureDevOpsDefinition } from "./shared/providers.js";

/**
 * Azure DevOps as a local plugin forge, over the seam in getpaseo/paseo#4985.
 * The adapter itself is the validated built-in implementation; this entry point
 * only proves the plugin host can own it.
 */
export default function contribute(server: PluginServerContext) {
  if (typeof server.addForgeServerProvider !== "function") {
    throw new Error(
      "The Azure DevOps forge plugin needs a host with forge providers (#4985)"
    );
  }
  server.addForgeServerProvider(
    defineForgeServerProvider({
      definition: azureDevOpsDefinition,
      service: createAzureDevOpsService(),
      // Every organization has its own `{org}.visualstudio.com` host, so the
      // shape decides, not a fixed cloud-host list.
      probeHost: (host) => isAzureDevOpsHost(host),
    })
  );
  return () => {};
}
