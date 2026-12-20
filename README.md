# Azure DevOps forge for Paseo (local plugin)

Azure DevOps as a forge for [Paseo](https://paseo.sh), delivered as a local plugin
instead of a built-in adapter. It registers a `ForgeService` through the forge
plugin seam proposed in [getpaseo/paseo#4985](https://github.com/getpaseo/paseo/pull/4985),
so Azure DevOps pull requests, checks, reviews and web links appear in Paseo
without those forges being maintained in core.

Status: **experimental**, for the people following
[#13490](https://github.com/getpaseo/paseo/discussions/13490) and
[#4537](https://github.com/getpaseo/paseo/discussions/4537). The seam it targets is
a draft pull request, not a release. Nothing here is supported by Paseo.

## What it does

- Discovers the forge from the workspace's git remote: `dev.azure.com/{org}/{project}`,
  legacy `{org}.visualstudio.com`, and `ssh.dev.azure.com:v3/...` clone URLs.
- Pull request list, status on the current branch, timeline (comment threads,
  with Azure's system events filtered), checks from branch policy evaluations,
  reviewer votes as the review decision, create, complete and auto-complete.
- Azure Boards work items through WIQL, degrading to an empty list when the
  credential cannot read them instead of failing the pane.
- Authentication: `AZURE_DEVOPS_PAT`, `AZURE_DEVOPS_EXT_PAT` or
  `SYSTEM_ACCESSTOKEN`, otherwise an `az account get-access-token` token for the
  Azure DevOps resource. There is no anonymous mode: a proxy that injects the
  credential is configured with a placeholder PAT.

The adapter is the same code that was reviewed as a built-in in
[getpaseo/paseo#13872](https://github.com/getpaseo/paseo/pull/13872), ported to
the plugin contract.

## Host requirement

This plugin needs host changes that are not in any Paseo release:

1. The forge plugin seam from
   [`dwyanewang:paseo` `feat/plugin-host-infrastructure`](https://github.com/dwyanewang/paseo/tree/feat/plugin-host-infrastructure)
   (draft PR #4985), built from that branch.
2. The reference patch in [`patches/`](patches/0001-forge-plugin-query-urls.patch),
   which lets a forge grammar carry Azure's query-parameter branch and file URLs.
   Without it, the plugin still works but the branch/file "open on the web"
   actions are absent — the plugin then omits `urlGrammar` entirely.

```bash
git clone -b feat/plugin-host-infrastructure https://github.com/dwyanewang/paseo.git paseo
cd paseo && git am /path/to/paseo-azure-devops-plugin/patches/0001-forge-plugin-query-urls.patch
npm install
node scripts/postinstall-patches.mjs      # npm may gate install scripts
npm run build:client && npm run build:plugin && npm run build:server
```

The branch reports version `0.8.0`, so the plugin's `requirements.paseo` cannot
tell it apart from a release; the plugin checks for `addForgeServerProvider` at
startup and fails with a readable error on a host that lacks it.

## Install

```bash
# from the Paseo checkout that runs the daemon
node /path/to/paseo/packages/cli/dist/index.js plugin add /path/to/paseo-azure-devops-plugin
node /path/to/paseo/packages/cli/dist/index.js plugin ls
```

Or install it from **Settings → Plugins**, then approve the plugin in the app when
prompted. The daemon must have a credential in its environment
(`AZURE_DEVOPS_PAT=...`), because the plugin reads the token from the daemon
process; there is no settings screen yet.

## Development

```bash
npm install                    # devDependencies only
npm run link:sdk -- ../paseo   # or PASEO_CHECKOUT=/path/to/paseo
npm run typecheck
```

`server/azure.ts` is the adapter, `server/remote.ts` the clone-URL parser,
`index.server.ts` registers the provider, `index.client.tsx` the definition,
facts and URL grammar. Reload after an edit with `paseo plugin reload azure-devops`.

## Known gaps

- Branch and file web links need the patch above (see
  [#4985 feedback](https://github.com/getpaseo/paseo/pull/4985#issuecomment-7860387921)).
- No settings screen: the credential comes from the daemon environment, and every
  organization the daemon can reach shares it.
- Plugin brand icons are part of the client contribution, but the host currently
  renders PR tabs with its own state icons, so the Azure DevOps mark only appears
  where the host consumes forge icons.

## License

Apache-2.0, see [LICENSE](LICENSE). Portions derive from the Paseo repository.
