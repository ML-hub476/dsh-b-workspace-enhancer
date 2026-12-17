# B-dsh Workspace Enhancer

Keeps a long workspace list tidy and tells you which projects need a git action.

## What you get

- **Fold the whole section.** Click the **Workspaces** title in the sidebar to fold or unfold the list. Search still works while it is folded.
- **Your own folders, as deep as you like.** Use the folder-plus button in the section header, or a workspace's **⋯ → Move to folder**. Folders hold subfolders and workspaces; workspaces still hold their sessions. Drag a workspace onto a folder to move it. Right-click a folder to add a subfolder, rename it, reorder it, move it, or delete it. Deleting a folder never deletes files or sessions; its contents move up one level.
- **Git status on every workspace.** A small chip after the workspace name:
  - ✓ green: up to date
  - ↓ blue with a number: new commits on GitHub, so an update is available
  - ● amber with a number: changed files not yet committed
  - ↑ amber with a number: commits not yet pushed
  - ! red: a conflict, both sides changed, or git could not be read
  - ○ grey: a local-only repository with no remote

  Repositories one folder down count too. For example, a `DSH_plugin` workspace shows each plugin repo inside it.
- **Update, Commit, Push.** Click the chip (or open the workspace's **⋯ → Git**):
  - **Update** runs `git pull --ff-only`. It only moves forward and stops with an explanation if your work would clash.
  - **Commit…** shows the changed files and asks for a message. It then commits every change, and can push straight after.
  - **Push** uploads your commits. It never force-pushes. A new branch is published with its upstream set.
  - **Check now** asks GitHub for news immediately. Otherwise this happens every 10 minutes.

- **See exactly what differs from GitHub.** **Click the git chip** after a workspace's name (right-click it, or use **⋯ → Git**, for Update / Commit / Push). One click opens the right sidebar on **Git changes** for that workspace. The session header chip opens the same page for the open session.
  - **Two coloured labels tell you which side you are on.** Blue is **GitHub** (the online copy of the main branch as of the last check). Amber is **This computer** (your files, committed or not).
  - **Compare** either *This computer vs GitHub* (every file that differs) or *Uncommitted only* (changes since your last commit).
  - **A folder tree** lists the differing files in their folders. Each file shows whether it changed here (↑), only on GitHub (↓), or on both sides (⇅), whether it is committed (a dot means not yet), and how many lines were added and removed. Tick *Also show unchanged files* to see the changed files among their neighbours.
  - **Click a file** to see *Changes* (old code vs new code, in one column or side by side, with the changed words highlighted, optionally the whole file), or switch to the whole file **on this computer** or **on GitHub** (read-only). A coloured bar always says which one you are reading.
  - **Open in…** (on the page header, each tree row and each file) opens the folder or file in Finder, VS Code, Cursor, Terminal or the default app.

## Workspace overview

Open the **Workspace** tab beside Chat / Trajectory / Context / Fleet (the Conversation View tabs), or open the right sidebar's **+** guide and pick **Workspace**. Both show the same overview for the open session:

- the session's workspace and its git state, per repository: branch, status, Up to date / Update / Commit / Push, and **View changes** opens the full Git changes page in the right sidebar;
- **Connectors**: DSH's official connectors (on / off / not installed) and the profile's custom MCP servers (on / off / failed, with the failure reason), read from DSH's own Connectors feature;
- **Open Connectors** takes you to Plugins → Connectors, where connectors are switched on or off and custom MCP servers are edited.

Connectors belong to the whole profile, not to one workspace, and the overview only reads them. From the Conversation View tab, **Open in right sidebar** puts the overview beside your conversation.

## At a glance in the sidebar

- **Session dots on every level.** A session row shows a dot: amber when it is waiting for you (an approval, a plan to review, a question), red when its last run failed, green when it finished and you have not looked yet, a spinner while it runs. The same dot now sits on the corner of the folder icon of every **workspace** and **folder** row, and beside the **Workspaces** title with a count. It shows the most urgent state of everything below it, in the order amber, red, green, spinner, even while the row is folded. Hover it for the full count ("2 waiting for you · 1 finished, not viewed yet").
- **Are my plugins up to date?** The **Plugins** row ends with an indicator:
  - a **green check**: every plugin that can be checked is current;
  - a **blue ↓ with a number**: that many plugins have a newer version. Hover to see which, for example "Agent Manager: 2 new commits on GitHub (0.2.2 → 0.3.0)";
  - a **grey ?**: some plugins could not be checked (offline, or a private repository).

  **Which plugins, which versions, and update them right there.** Open the **Plugins** page and choose the **Updates** tab. It lists every installed plugin with the version it has now, the newest version known, a status (Update available, Up to date, Could not check, Not compared) and where it was installed from. Where an update can be applied there is an **Update** button, and **Update all** when several can:
  - **npm and GitHub plugins**: DSH's own update replaces the installed version with the new one, and puts the old one back if that fails. A GitHub plugin needs a new version number to be updated this way.
  - **Local-folder plugins**: pulls the new commits from GitHub into the folder (fast-forward only: nothing is merged or forced). Reload or restart DSH afterwards to run the new code. A folder that has commits GitHub does not is left alone, with an explanation.
  - A plugin that needs permission to run build scripts is not updated; open its page and press Update there to approve them.

  Click a plugin's name to open its own page, which also shows a tag: "Newest: 0.96.0" or "Latest version". The number on the Plugins row counts the plugins marked "Update available".

  Plugins installed from npm are checked with DSH's own version check. Plugins installed from GitHub (`github:owner/repo#commit`) are checked against the repository. Plugins linked from a folder on this computer are checked against their GitHub copy, using the folder's git remote. Anything installed another way is left out rather than guessed. The check runs a few seconds after start, every 15 minutes, and when you return to the window after ten minutes; it only ever fetches, it never changes a plugin.

## Order and grouping

The **View options** menu (the sliders button above the list) has two choices, and both reach every level of the list, folders included.

**Order by**
- **Last updated** (the default): at every level, the row with the newest activity comes first, folders and Workspaces mixed. A Workspace counts as its newest session (or when it was added, if that is newer), a Workspace with nested Workspaces counts their activity too, and a folder counts as its newest Workspace. The list reorders itself as sessions are used.
- **Manual**: the order you set. Drag any folder or Workspace row to move it: drop it on the top or bottom edge of another row at the same level to place it before or after that row. Dropping a Workspace (or a folder) on the middle of a folder puts it inside. **Move up** and **Move down** in a row's **⋯** menu do the same one step at a time.
- Dragging or moving a row while Order by is Last updated switches to Manual, starting from the order you saw, exactly as dragging a session does. Switching back to Last updated forgets the manual order.

**Group by**
- **Workspace**: one row per Workspace (plus your folders), each holding its sessions.
- **Workspace tree**: the same, with a Workspace nested under another when its folder on disk is inside the other's.
- **In one list**: just sessions, newest first, with no folders (folders and Workspace rows only make sense when grouped).

## Settings

Add these under the plugin's `config:` in your profile patch:

| Setting | Default | Meaning |
|---|---|---|
| `fetchIntervalMinutes` | `10` | How often to ask the remote for news. `0` turns it off. |
| `scanChildren` | `true` | Also look for repositories one folder below each workspace. |
| `stateFile` | `~/.dsh/b-workspace-enhancer/state.json` | Where the folder layout is saved. |

## Limits

- The enhanced list is a copy of DeepSeek's own workspace list (version 0.2.2-rc.5). After a DSH update, the plugin may lag behind the built-in list until it is re-synced. If anything breaks, the built-in list shows instead.
- Git uses your Mac's own git login (Keychain or `gh`). If git would need to ask for a password, the action fails with a message instead of waiting.
