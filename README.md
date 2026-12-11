# B-dsh Workspace Organizer

A DeepSeek Harness (DSH) plugin that:

1. lets you **fold the Workspaces section** of the sidebar;
2. lets you sort workspaces into **your own folders, nested as deep as you like** (folder → subfolder → workspace → sessions);
3. shows **git status on every workspace** (up to date / update available / uncommitted / unpushed), including repos one folder down;
4. gives you **Update (pull), Commit and Push** buttons. Pulls are fast-forward only, and pushes are never forced;
5. adds a **Git changes** page to the right sidebar that compares **this computer with GitHub's main**: a folder tree of what differs, old-vs-new code with the changed words highlighted, a clear blue (GitHub) / amber (this computer) label on every view, and **Open in** Finder, VS Code, Cursor or Terminal. One click on a workspace's git chip in the left sidebar opens it (right-click the chip for Update / Commit / Push).

See [docs/DETAIL.md](docs/DETAIL.md) for the user guide.

## How it is built

| Part | File(s) | Runs in |
|---|---|---|
| Host half: git engine, GitHub-vs-local comparison (`host/compare.js`), open-in-app (`host/openers.js`), folder-layout storage, HTTP routes under `/b-workspace-organizer` | `index.js`, `host/*.js` | DSH's Node process |
| Browser half: the organized workspace list | `client.js` (built), from `src/` | The DSH window |

- `src/browser/` is a copy of DeepSeek's own workspace list (`@deepseek-ai/dsh-client-ui-workspace` 0.2.2-rc.5, MIT). Every change we made is marked `[organizer]`; search for that word to find them all.
- `src/organizer/` is our own code: folders, git chip, menus, dialogs, stores.
- `src/client/index.tsx` swaps only the *component* in DSH's `sidebar.workspaces` seat. DSH's package keeps running and owning its services, and an error boundary falls back to the built-in list.
- `upstream/dsh-client-ui-workspace@<version>/` is the untouched original. The DSH update watch (`../dsh-update-watch`) compares it with each new DSH and tells you what changed.

## Develop

```sh
npm install --cache ./.npm-cache    # once: esbuild + clsx
npm run build                       # writes client.js
npm test                            # host git tests, compare tests, diff/tree logic (temp repos, no network)
```

After `npm run build`, refresh the DSH window. The plugin is installed as a link, so there is no reinstall. A change to `index.js` or `host/` needs a DSH restart.

## Re-syncing after a DSH update

1. Run the update watch. It lists the upstream files that changed.
2. Copy the new upstream into `upstream/dsh-client-ui-workspace@<new>/` and into `src/browser/`.
3. Re-apply the `[organizer]` edits. There are about a dozen, in `rows/WorkspaceBrowser.tsx` and `rows/Rows.tsx`.
4. `npm run build`, then test in the GUI.

## License

MIT. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
