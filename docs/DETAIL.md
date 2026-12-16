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
