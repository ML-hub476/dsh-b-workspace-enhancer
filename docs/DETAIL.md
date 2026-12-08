# B-dsh Workspace Organizer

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

## Settings

Add these under the plugin's `config:` in your profile patch:

| Setting | Default | Meaning |
|---|---|---|
| `fetchIntervalMinutes` | `10` | How often to ask the remote for news. `0` turns it off. |
| `scanChildren` | `true` | Also look for repositories one folder below each workspace. |
| `stateFile` | `~/.dsh/b-workspace-organizer/state.json` | Where the folder layout is saved. |

## Limits

- The organized list is a copy of DeepSeek's own workspace list (version 0.2.2-rc.5). After a DSH update, the plugin may lag behind the built-in list until it is re-synced. If anything breaks, the built-in list shows instead.
- Git uses your Mac's own git login (Keychain or `gh`). If git would need to ask for a password, the action fails with a message instead of waiting.
