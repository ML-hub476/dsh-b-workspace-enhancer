# B-dsh Workspace Enhancer

A DeepSeek Harness (DSH) plugin that adds git on top of DSH's own Workspaces list:

1. shows **git status for every workspace** — up to date / update available / uncommitted / unpushed — including repos one folder down;
2. gives you **Update (pull), Commit and Push** from a Git submenu on every workspace's right-click menu. Pulls are fast-forward only, and pushes are never forced;
3. adds a **Git changes** page to the right sidebar that compares **this computer with GitHub's main**: a folder tree of what differs, old-vs-new code with the changed words highlighted, a clear blue (GitHub) / amber (this computer) label on every view, and **Open in** Finder, VS Code, Cursor or Terminal;
4. shows a **git status chip in the session header** that opens that page for the open session.
5. adds a **Workspace overview** in the **Conversation View tabs** (Workspace, beside Chat / Trajectory / Context / Fleet) and as a **right-sidebar page**: the open session's workspace and its git state (with Update / Commit / Push and a link to the full Git changes page), plus this profile's **DSH Connectors** — official connectors and custom MCP servers, with their on/off state and an **Open Connectors** action.

6. shows **what needs a look at every level of the sidebar**: the same dot a session row shows (amber = waiting for you, red = failed, green = finished and not viewed, spinner = running) now also sits on every workspace and folder row and beside the **Workspaces** title, as the most urgent state of everything below it, even while the row is folded;
7. puts an **up-to-date indicator on the Plugins row**: a green check when every plugin that can be checked is current, a blue ↓ number when some have a newer version (hover to see which, and from what to what), a grey ? when some could not be checked. The Plugins page gets an **Updates** tab (installed version, newest version and status of every plugin, with **Update** and **Update all** buttons) and a version tag on each plugin's own page. It checks npm plugins with DSH's own version check, GitHub-installed plugins against their repository, and linked local plugins against their GitHub copy.

8. makes **folders and Workspaces follow Order by** like sessions do: Last updated sorts every level by newest activity (folders and Workspaces mixed), and Manual lets you drag folders and Workspaces into any order, or move them with Move up / Move down.

DSH 0.3.0 ships its own Workspaces list (grouping, workspace tree, session actions), so this plugin no longer replaces that list. It adds the git features and the Workspace overview through DSH's own extension seats.

See [docs/DETAIL.md](docs/DETAIL.md) for the user guide.

## How it is built

| Part | File(s) | Runs in |
|---|---|---|
| Host half: git engine, plugin update check (`host/updates.js`), GitHub-vs-local comparison (`host/compare.js`), Connectors summary (`host/connectors.js`), open-in-app (`host/openers.js`), HTTP routes under `/b-workspace-enhancer` | `index.js`, `host/*.js` | DSH's Node process |
| Browser half: menus, dialogs, the session header chip, the Git changes page, the Workspace overview | `client.js` (built), from `src/` | The DSH window |

- `src/enhancer/` is our own code: git stores, menus, dialogs, the Git changes panel and the chip, and the Workspace overview (`overview.tsx`).
- `src/client/index.tsx` registers everything through DSH 0.3.0 extension seats (`sidebarRightTabs`, `sidebar.right.pane.tab`, `conversation.session.header.utilities`, `contextMenus`, `shell.overlay`). When a seat is unavailable the feature is skipped with a console warning, never an error.
- `upstream/dsh-client-ui-workspace@0.3.0-rc.5/` is the untouched copy of DSH's own workspace list that `src/browser/` was ported from, kept so a DSH update can be compared file by file.

## Develop

```sh
npm install --cache ./.npm-cache    # once: esbuild + clsx
npm run build                       # writes client.js
npm test                            # host git tests, compare tests, diff/tree logic (temp repos, no network)
```

After `npm run build`, refresh the DSH window. A change to `index.js` or `host/` needs a DSH restart.

## License

MIT. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
