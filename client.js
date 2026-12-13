/* @ml-hub476/b-dsh-workspace-organizer — built by build.mjs from src/. Do not edit by hand. */
window.__ModuleLoader__.load({id:"@ml-hub476/b-dsh-workspace-organizer",factory:require=>{var module={exports:{}};var exports=module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);

// src/organizer/stores.ts
var import_react = require("react");

// src/organizer/api.ts
var ROUTE = "/b-workspace-organizer";
var HEADERS = { "x-b-workspace-organizer": "1" };
var HostError = class extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
    this.name = "HostError";
  }
};
async function request(method, path, body, signal) {
  const init = {
    method,
    headers: body === void 0 ? HEADERS : { ...HEADERS, "content-type": "application/json" },
    cache: "no-store",
    credentials: "same-origin"
  };
  if (body !== void 0) init.body = JSON.stringify(body);
  if (signal !== void 0) init.signal = signal;
  const response = await fetch(ROUTE + path, init);
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new HostError(`The organizer service answered ${response.status} without JSON.`, response.status);
  }
  if (!response.ok) {
    const message = typeof payload?.error === "string" ? payload.error : `Request failed (${response.status}).`;
    throw new HostError(message, response.status);
  }
  return payload;
}
var api = {
  status: (signal) => request("GET", "/status", void 0, signal),
  refresh: (workspaceId, fetchRemote = false) => request("POST", "/refresh", { ...workspaceId === void 0 ? {} : { workspaceId }, fetch: fetchRemote }),
  changes: (repo, signal) => request("GET", `/changes?repo=${encodeURIComponent(repo)}`, void 0, signal),
  pull: (repo) => request("POST", "/pull", { repo }),
  push: (repo) => request("POST", "/push", { repo }),
  commit: (repo, message) => request("POST", "/commit", { repo, message }),
  forPath: (path, signal) => request("GET", `/for-path?path=${encodeURIComponent(path)}`, void 0, signal),
  diff: (repo, file, signal) => request("GET", `/diff?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent(file)}`, void 0, signal),
  compare: (repo, base, signal) => request("GET", `/compare?repo=${encodeURIComponent(repo)}&base=${base}`, void 0, signal),
  compareDiff: (repo, file, base, view, full, signal) => request("GET", `/compare-diff?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent(file)}&base=${base}&view=${view}${full ? "&full=1" : ""}`, void 0, signal),
  file: (repo, file, at, signal) => request("GET", `/file?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent(file)}&at=${at}`, void 0, signal),
  tree: (repo, signal) => request("GET", `/tree?repo=${encodeURIComponent(repo)}`, void 0, signal),
  apps: (signal) => request("GET", "/apps", void 0, signal),
  open: (repo, app, file, reveal = false) => request("POST", "/open", { repo, app, ...file === void 0 ? {} : { file }, reveal }),
  readState: () => request("GET", "/state"),
  writeState: (state) => request("PUT", "/state", state)
};

// src/organizer/stores.ts
function observable(initial) {
  let value = initial;
  const listeners = /* @__PURE__ */ new Set();
  return {
    get: () => value,
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const listener of [...listeners]) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }
  };
}
function useObservable(source) {
  return (0, import_react.useSyncExternalStore)(source.subscribe, source.get, source.get);
}
var git = observable({ phase: "idle", byWorkspace: {}, fetchIntervalMinutes: 10, pending: {} });
function applyStatus(payload) {
  const current = git.get();
  git.set({
    ...current,
    phase: "ready",
    byWorkspace: payload.workspaces ?? {},
    fetchIntervalMinutes: payload.fetchIntervalMinutes ?? current.fetchIntervalMinutes
  });
}
function applyRepo(repo) {
  const current = git.get();
  const byWorkspace = {};
  for (const [id, workspace] of Object.entries(current.byWorkspace)) {
    if (!workspace.repos.some((r2) => r2.id === repo.id)) {
      byWorkspace[id] = workspace;
      continue;
    }
    const repos = workspace.repos.map((r2) => r2.id === repo.id ? repo : r2);
    byWorkspace[id] = { ...workspace, repos, summary: { state: worstState(repos.map((r2) => r2.state)), repoCount: repos.length } };
  }
  git.set({ ...current, byWorkspace });
}
var SEVERITY = ["error", "conflict", "diverged", "behind", "dirty", "ahead", "no-upstream", "no-remote", "clean", "none"];
function worstState(states) {
  let best = SEVERITY.length - 1;
  for (const state of states) {
    const rank = SEVERITY.indexOf(state);
    if (rank !== -1 && rank < best) best = rank;
  }
  return SEVERITY[best];
}
function setPending(repo, kind) {
  const current = git.get();
  const pending = { ...current.pending };
  if (kind === null) delete pending[repo];
  else pending[repo] = kind;
  git.set({ ...current, pending });
}
var polling;
async function pollStatus() {
  polling?.abort();
  const controller = new AbortController();
  polling = controller;
  if (git.get().phase === "idle") git.set({ ...git.get(), phase: "loading" });
  try {
    applyStatus(await api.status(controller.signal));
  } catch (error) {
    if (controller.signal.aborted) return;
    if (git.get().phase !== "ready") git.set({ ...git.get(), phase: "unavailable" });
    console.warn("[b-dsh-workspace-organizer] git status unavailable", error);
  }
}
function startPolling(intervalMs = 2e4) {
  void pollStatus();
  const timer = setInterval(() => {
    if (document.visibilityState === "visible") void pollStatus();
  }, intervalMs);
  const onVisible = () => {
    if (document.visibilityState === "visible") void pollStatus();
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
    polling?.abort();
  };
}
async function runAction(repo, kind, call) {
  setPending(repo, kind);
  try {
    const result = await call();
    if (result.repo !== void 0) applyRepo(result.repo);
    return { ok: result.ok, output: result.output ?? "" };
  } catch (error) {
    return { ok: false, output: error instanceof Error ? error.message : String(error) };
  } finally {
    setPending(repo, null);
    void pollStatus();
  }
}
var gitActions = {
  pull: (repo) => runAction(repo, "pull", () => api.pull(repo)),
  push: (repo) => runAction(repo, "push", () => api.push(repo)),
  commit: (repo, message) => runAction(repo, "commit", () => api.commit(repo, message)),
  async refresh(workspaceId, fetchRemote = true) {
    try {
      applyStatus(await api.refresh(workspaceId, fetchRemote));
    } catch (error) {
      console.warn("[b-dsh-workspace-organizer] refresh failed", error);
    }
  }
};
var dialog = observable(null);
var panelTarget = observable(null);

// src/organizer/ui.tsx
var import_react3 = require("react");

// node_modules/clsx/dist/clsx.mjs
function r(e) {
  var t, f, n = "";
  if ("string" == typeof e || "number" == typeof e) n += e;
  else if ("object" == typeof e) if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
  } else for (f in e) e[f] && (n && (n += " "), n += f);
  return n;
}
function clsx() {
  for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
  return n;
}
var clsx_default = clsx;

// src/organizer/ui.tsx
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");

// src/organizer/runtime.ts
var import_react2 = require("react");
var NS = "bWorkspaceOrganizer";
var runtime = { locale: void 0, contextMenus: void 0, get: () => void 0 };
var en = {
  "meta.title": "Workspace organizer",
  "section.fold": "Fold the workspace list",
  "section.unfold": "Show the workspace list",
  "section.hiddenCount": "{n} hidden",
  "folder.new": "New folder…",
  "folder.addWorkspace": "Add workspace here…",
  "folder.addWorkspaceFailed": "Could not add that folder as a workspace.",
  "folder.addWorkspaceDone": "Added {name} to this folder.",
  "folder.newSub": "New subfolder…",
  "folder.rename": "Rename folder…",
  "folder.delete": "Delete folder…",
  "folder.moveUp": "Move up",
  "folder.moveDown": "Move down",
  "folder.moveTo": "Move folder to",
  "folder.topLevel": "Top level",
  "folder.menu": "Folder actions for {name}",
  "folder.count": "{n} workspaces",
  "folder.emptyHint": "Empty — right-click a workspace and choose Move to folder.",
  "folder.dialog.newTitle": "New folder",
  "folder.dialog.renameTitle": "Rename folder",
  "folder.dialog.name": "Folder name",
  "folder.dialog.placeholder": "For example: Research",
  "folder.dialog.create": "Create",
  "folder.dialog.save": "Save",
  "folder.dialog.deleteTitle": "Delete folder “{name}”?",
  "folder.dialog.deleteBody": "Its workspaces and subfolders move up one level. No files or sessions are deleted.",
  "folder.dialog.delete": "Delete folder",
  "workspace.moveTo": "Move to folder",
  "workspace.moveToNew": "New folder with this workspace…",
  "workspace.noFolder": "No folder (top level)",
  "git.menu": "Git",
  "git.update": "Update (pull)",
  "git.commit": "Commit…",
  "git.push": "Push",
  "git.check": "Check now",
  "git.repoHeader": "{name} · {branch}",
  "git.state.clean": "Up to date",
  "git.state.behind": "{n} new on GitHub — update available",
  "git.state.ahead": "{n} commits not pushed",
  "git.state.dirty": "{n} uncommitted changes",
  "git.state.diverged": "Both sides changed — needs a merge",
  "git.state.conflict": "Conflict — finish or abort the merge",
  "git.state.no-upstream": "Branch not on GitHub yet — push to publish",
  "git.state.no-remote": "Local only — no remote",
  "git.state.error": "Could not read git status",
  "git.state.none": "Not a git repository",
  "git.badge.aria": "Git status for {name}: {status}. Open git actions.",
  "git.busy.pull": "Updating…",
  "git.busy.push": "Pushing…",
  "git.busy.commit": "Committing…",
  "git.busy.fetch": "Checking GitHub…",
  "git.done.pull": "{name} is up to date.",
  "git.done.push": "{name} pushed.",
  "git.done.commit": "{name}: changes committed.",
  "git.failed.pull": "Update of {name} stopped.",
  "git.failed.push": "Push of {name} failed.",
  "git.failed.commit": "Commit in {name} failed.",
  "git.showDetails": "Details",
  "git.lastChecked": "Checked GitHub {when}",
  "git.neverChecked": "Not checked with GitHub yet",
  "git.changesSummary": "{staged} staged · {unstaged} changed · {untracked} new",
  "commit.title": "Commit changes in {name}",
  "commit.description": "Every changed file below is saved into git with your message. Nothing is uploaded until you push.",
  "commit.message": "Commit message",
  "commit.placeholder": "What did you change? e.g. “Add figure 3 draft”",
  "commit.loading": "Reading changed files…",
  "commit.none": "Nothing to commit — no changed files.",
  "commit.more": "…and {n} more",
  "commit.confirm": "Commit",
  "commit.confirmPush": "Commit and push",
  "output.title": "Git said",
  "panel.title": "Git changes",
  "panel.guide": "What changed in this session's workspace, file by file, with Update, Commit and Push.",
  "panel.openAria": "Open Git changes. {status}",
  "panel.noSession": "Open a session to see its git changes.",
  "panel.loading": "Reading git…",
  "panel.outside": "This session's folder is not inside a registered workspace.",
  "panel.noRepo": "No git repository in this workspace.",
  "panel.repos": "Repositories in this workspace",
  "panel.detached": "detached",
  "panel.noChanges": "No uncommitted changes.",
  "panel.group.conflict": "Conflicts",
  "panel.group.staged": "Staged",
  "panel.group.changed": "Changed",
  "panel.group.new": "New files",
  "panel.kind.modified": "M",
  "panel.kind.added": "A",
  "panel.kind.deleted": "D",
  "panel.kind.renamed": "R",
  "panel.kind.untracked": "N",
  "panel.kind.conflict": "!",
  "panel.openFile": "Open file",
  "panel.openFileNamed": "Open {name}",
  "panel.openFailed": "Could not open the file.",
  "panel.diffOf": "Changes in {name}",
  "panel.diffLoading": "Loading changes…",
  "panel.binary": "Binary file — no text diff.",
  "panel.tooBig": "File too large to show here.",
  "panel.noDiff": "No line changes (only mode or rename).",
  "panel.truncated": "…cut here — the change is too long to show in full.",
  "git.badge.hint": "Click: show changes in the right sidebar · Right-click: Update / Commit / Push",
  "panel.cantOpen": "Could not open the Git changes page.",
  "panel.needSession": "Open a session first, then click again — the right sidebar belongs to a session.",
  "git.viewChanges": "Show changes in right sidebar",
  "git.viewChangesNamed": "Show the changes of {name} in the right sidebar",
  "panel.pointed": "Showing workspace “{name}” — not the open session",
  "panel.backToSession": "Back to this session",
  "cmp.github": "GitHub",
  "cmp.github.short": "GitHub",
  "cmp.local": "This computer",
  "cmp.local.short": "This computer",
  "cmp.lastCommit": "Last commit",
  "cmp.localFile": "your file on this computer",
  "cmp.commonVersion": "the version you both had",
  "cmp.uncommitted": "{n} uncommitted",
  "cmp.toPush": "{n} commit(s) only here — to push",
  "cmp.toUpdate": "{n} commit(s) only on GitHub — to update",
  "cmp.compare": "What to compare",
  "cmp.base.online": "This computer vs GitHub",
  "cmp.base.onlineTip": "Every file that differs between your folder and the online copy of the main branch (as of the last check).",
  "cmp.base.head": "Uncommitted only",
  "cmp.base.headTip": "Only what you changed since your last commit.",
  "cmp.reload": "Reload",
  "cmp.noOnline": "This repository has no online copy to compare with, so only uncommitted changes are shown.",
  "cmp.noCommits": "This repository has no commits yet.",
  "cmp.staleNote": "GitHub has newer commits than this computer. Files marked ↓ come with Update.",
  "cmp.same": "No differences: this computer matches GitHub.",
  "cmp.filesDiffer": "{n} files differ",
  "cmp.filter": "Which files",
  "cmp.filter.all": "All {n}",
  "cmp.filter.local": "Changed here {n}",
  "cmp.filter.online": "Changed on GitHub {n}",
  "cmp.filter.localTip": "Files you changed on this computer (to push)",
  "cmp.filter.onlineTip": "Files changed on GitHub (an Update brings them in)",
  "cmp.search": "Filter files…",
  "cmp.tree": "Tree",
  "cmp.list": "List",
  "cmp.layoutTree": "Tree or list",
  "cmp.showAll": "Also show unchanged files",
  "cmp.key": "↑ changed here · ↓ changed on GitHub · ⇅ both · ● not committed",
  "cmp.noMatch": "No file matches.",
  "cmp.treeAria": "Files that differ, in folders",
  "cmp.truncatedList": "Only the first files are listed.",
  "cmp.pick": "Pick a file to read it or see what changed.",
  "cmp.folderTip": "{n} changed file(s) in this folder",
  "cmp.notCommitted": "Not committed yet",
  "cmp.status.A": "New file",
  "cmp.status.M": "Changed",
  "cmp.status.D": "Removed",
  "cmp.side.local": "Changed on this computer",
  "cmp.side.online": "Changed only on GitHub",
  "cmp.side.both": "Changed on both sides",
  "cmp.viewAs": "View",
  "cmp.view.changes": "Changes",
  "cmp.view.changesTip": "Old code vs new code, line by line",
  "cmp.view.localTip": "The whole file as it is on this computer",
  "cmp.view.githubTip": "The whole file as it is on GitHub (read-only)",
  "cmp.layout": "Layout",
  "cmp.unified": "Unified",
  "cmp.split": "Side by side",
  "cmp.fullFile": "Whole file",
  "cmp.fold.hideFiles": "Fold the file list",
  "cmp.fold.showFiles": "Show the file list",
  "cmp.fold.hideViewer": "Fold the file viewer",
  "cmp.fold.showViewer": "Show the file viewer",
  "cmp.fold.folded": "folded",
  "cmp.unchanged": "unchanged",
  "cmp.old": "Old",
  "cmp.new": "New",
  "cmp.legendAria": "Which side is old and which is new",
  "cmp.diffAria": "Line changes",
  "cmp.incomingNote": "Only GitHub changed this file. This is what Update would bring in — you do not have it yet.",
  "cmp.bothNote": "Both sides changed this file, so lines from both appear here.",
  "cmp.viewingGithub": "GitHub’s copy · {ref} @ {sha} · read-only, not your file",
  "cmp.viewingLocal": "Your file on this computer",
  "cmp.notOnGithub": "This file is not on GitHub (it is new here).",
  "cmp.notHere": "This file is not on this computer (removed here, or new on GitHub).",
  "cmp.githubFileAria": "GitHub’s copy of {name}",
  "cmp.localFileAria": "Local copy of {name}",
  "cmp.openIn": "Open in",
  "cmp.openFolder": "Open this folder in…",
  "cmp.openFile": "Open this file in…",
  "cmp.reveal": "Show in {app}",
  "cmp.openWith": "Open in {app}",
  "cmp.openFailed": "Could not open it in {app}.",
  "close": "Close",
  "cancel": "Cancel",
  "time.justNow": "just now",
  "time.minutes": "{n} min ago",
  "time.hours": "{n} h ago",
  "time.days": "{n} d ago"
};
var zh = {
  "meta.title": "工作区整理",
  "section.fold": "收起工作区列表",
  "section.unfold": "展开工作区列表",
  "section.hiddenCount": "已收起 {n} 个",
  "folder.new": "新建文件夹…",
  "folder.addWorkspace": "在这里添加工作区…",
  "folder.addWorkspaceFailed": "无法把这个文件夹添加为工作区。",
  "folder.addWorkspaceDone": "已把 {name} 加入这个文件夹。",
  "folder.newSub": "新建子文件夹…",
  "folder.rename": "重命名文件夹…",
  "folder.delete": "删除文件夹…",
  "folder.moveUp": "上移",
  "folder.moveDown": "下移",
  "folder.moveTo": "把文件夹移到",
  "folder.topLevel": "最上层",
  "folder.menu": "{name} 的文件夹操作",
  "folder.count": "{n} 个工作区",
  "folder.emptyHint": "空文件夹——右键工作区，选择“移到文件夹”。",
  "folder.dialog.newTitle": "新建文件夹",
  "folder.dialog.renameTitle": "重命名文件夹",
  "folder.dialog.name": "文件夹名称",
  "folder.dialog.placeholder": "例如：科研",
  "folder.dialog.create": "创建",
  "folder.dialog.save": "保存",
  "folder.dialog.deleteTitle": "删除文件夹“{name}”？",
  "folder.dialog.deleteBody": "其中的工作区和子文件夹会上移一层。不会删除任何文件或会话。",
  "folder.dialog.delete": "删除文件夹",
  "workspace.moveTo": "移到文件夹",
  "workspace.moveToNew": "新建文件夹并放入…",
  "workspace.noFolder": "不放文件夹（最上层）",
  "git.menu": "Git",
  "git.update": "更新（pull）",
  "git.commit": "提交…",
  "git.push": "推送（push）",
  "git.check": "立即检查",
  "git.repoHeader": "{name} · {branch}",
  "git.state.clean": "已是最新",
  "git.state.behind": "GitHub 上有 {n} 个新提交——可以更新",
  "git.state.ahead": "{n} 个提交还没推送",
  "git.state.dirty": "{n} 处改动还没提交",
  "git.state.diverged": "两边都有新改动——需要合并",
  "git.state.conflict": "有冲突——需要完成或放弃合并",
  "git.state.no-upstream": "这个分支还不在 GitHub 上——推送即可发布",
  "git.state.no-remote": "只在本机——没有远程仓库",
  "git.state.error": "无法读取 git 状态",
  "git.state.none": "不是 git 仓库",
  "git.badge.aria": "{name} 的 Git 状态：{status}。打开 Git 操作。",
  "git.busy.pull": "正在更新…",
  "git.busy.push": "正在推送…",
  "git.busy.commit": "正在提交…",
  "git.busy.fetch": "正在检查 GitHub…",
  "git.done.pull": "{name} 已是最新。",
  "git.done.push": "{name} 已推送。",
  "git.done.commit": "{name}：改动已提交。",
  "git.failed.pull": "{name} 的更新已停止。",
  "git.failed.push": "{name} 推送失败。",
  "git.failed.commit": "{name} 提交失败。",
  "git.showDetails": "详情",
  "git.lastChecked": "{when}检查过 GitHub",
  "git.neverChecked": "还没和 GitHub 核对过",
  "git.changesSummary": "已暂存 {staged} · 已修改 {unstaged} · 新文件 {untracked}",
  "commit.title": "提交 {name} 的改动",
  "commit.description": "下面所有改动的文件都会带着你的说明存进 git。推送之前不会上传。",
  "commit.message": "提交说明",
  "commit.placeholder": "改了什么？例如“加入图 3 草稿”",
  "commit.loading": "正在读取改动的文件…",
  "commit.none": "没有可提交的改动。",
  "commit.more": "……还有 {n} 个",
  "commit.confirm": "提交",
  "commit.confirmPush": "提交并推送",
  "output.title": "Git 的输出",
  "panel.title": "Git 改动",
  "panel.guide": "这个会话所在工作区改了什么，逐个文件查看，并可更新、提交、推送。",
  "panel.openAria": "打开 Git 改动。{status}",
  "panel.noSession": "打开一个会话即可查看它的 git 改动。",
  "panel.loading": "正在读取 git…",
  "panel.outside": "这个会话的文件夹不在任何已登记的工作区里。",
  "panel.noRepo": "这个工作区里没有 git 仓库。",
  "panel.repos": "这个工作区里的仓库",
  "panel.detached": "游离状态",
  "panel.noChanges": "没有未提交的改动。",
  "panel.group.conflict": "冲突",
  "panel.group.staged": "已暂存",
  "panel.group.changed": "已修改",
  "panel.group.new": "新文件",
  "panel.kind.modified": "改",
  "panel.kind.added": "增",
  "panel.kind.deleted": "删",
  "panel.kind.renamed": "名",
  "panel.kind.untracked": "新",
  "panel.kind.conflict": "!",
  "panel.openFile": "打开文件",
  "panel.openFileNamed": "打开 {name}",
  "panel.openFailed": "无法打开这个文件。",
  "panel.diffOf": "{name} 的改动",
  "panel.diffLoading": "正在读取改动…",
  "panel.binary": "二进制文件——没有文字对比。",
  "panel.tooBig": "文件太大，这里不显示。",
  "panel.noDiff": "没有行内容改动（只改了权限或名字）。",
  "panel.truncated": "……到此截断——改动太长，无法全部显示。",
  "git.badge.hint": "点击：在右侧栏查看改动 · 右键：更新 / 提交 / 推送",
  "panel.cantOpen": "无法打开 Git 改动页。",
  "panel.needSession": "请先打开一个会话，再点一次——右侧栏属于会话。",
  "git.viewChanges": "在右侧栏查看改动",
  "git.viewChangesNamed": "在右侧栏查看 {name} 的改动",
  "panel.pointed": "正在显示工作区“{name}”——不是当前会话",
  "panel.backToSession": "回到本会话",
  "cmp.github": "GitHub",
  "cmp.github.short": "GitHub",
  "cmp.local": "本机",
  "cmp.local.short": "本机",
  "cmp.lastCommit": "上次提交",
  "cmp.localFile": "你本机上的文件",
  "cmp.commonVersion": "双方原本都有的版本",
  "cmp.uncommitted": "{n} 处未提交",
  "cmp.toPush": "{n} 个提交只在本机——待推送",
  "cmp.toUpdate": "{n} 个提交只在 GitHub——待更新",
  "cmp.compare": "比较什么",
  "cmp.base.online": "本机 vs GitHub",
  "cmp.base.onlineTip": "你的文件夹与主分支在线副本（上次检查时）之间所有不同的文件。",
  "cmp.base.head": "仅未提交",
  "cmp.base.headTip": "只看上次提交之后你改动的部分。",
  "cmp.reload": "重新读取",
  "cmp.noOnline": "这个仓库没有可比较的在线副本，所以只显示未提交的改动。",
  "cmp.noCommits": "这个仓库还没有提交。",
  "cmp.staleNote": "GitHub 上的提交比本机新。标有 ↓ 的文件会在“更新”时带来。",
  "cmp.same": "没有差异：本机与 GitHub 一致。",
  "cmp.filesDiffer": "{n} 个文件不同",
  "cmp.filter": "显示哪些文件",
  "cmp.filter.all": "全部 {n}",
  "cmp.filter.local": "本机改动 {n}",
  "cmp.filter.online": "GitHub 改动 {n}",
  "cmp.filter.localTip": "你在本机改动的文件（待推送）",
  "cmp.filter.onlineTip": "GitHub 上改动的文件（更新时带来）",
  "cmp.search": "筛选文件…",
  "cmp.tree": "树形",
  "cmp.list": "列表",
  "cmp.layoutTree": "树形或列表",
  "cmp.showAll": "同时显示未改动的文件",
  "cmp.key": "↑ 本机改动 · ↓ GitHub 改动 · ⇅ 两边都改 · ● 未提交",
  "cmp.noMatch": "没有匹配的文件。",
  "cmp.treeAria": "有差异的文件，按文件夹排列",
  "cmp.truncatedList": "只列出了前面一部分文件。",
  "cmp.pick": "选一个文件，阅读它或查看改了什么。",
  "cmp.folderTip": "这个文件夹里有 {n} 个改动文件",
  "cmp.notCommitted": "还没有提交",
  "cmp.status.A": "新文件",
  "cmp.status.M": "已修改",
  "cmp.status.D": "已删除",
  "cmp.side.local": "本机改动的",
  "cmp.side.online": "只有 GitHub 改动的",
  "cmp.side.both": "两边都改动的",
  "cmp.viewAs": "查看方式",
  "cmp.view.changes": "改动",
  "cmp.view.changesTip": "逐行对比旧代码与新代码",
  "cmp.view.localTip": "本机上的完整文件",
  "cmp.view.githubTip": "GitHub 上的完整文件（只读）",
  "cmp.layout": "排版",
  "cmp.unified": "合并",
  "cmp.split": "左右对照",
  "cmp.fullFile": "整个文件",
  "cmp.fold.hideFiles": "收起文件列表",
  "cmp.fold.showFiles": "展开文件列表",
  "cmp.fold.hideViewer": "收起文件查看器",
  "cmp.fold.showViewer": "展开文件查看器",
  "cmp.fold.folded": "已收起",
  "cmp.unchanged": "未改动",
  "cmp.old": "旧",
  "cmp.new": "新",
  "cmp.legendAria": "哪边是旧、哪边是新",
  "cmp.diffAria": "逐行改动",
  "cmp.incomingNote": "这个文件只有 GitHub 改过。这是“更新”会带来的内容——你还没有。",
  "cmp.bothNote": "这个文件两边都改过，所以这里会出现两边的行。",
  "cmp.viewingGithub": "GitHub 上的副本 · {ref} @ {sha} · 只读，不是你的文件",
  "cmp.viewingLocal": "你本机上的文件",
  "cmp.notOnGithub": "这个文件不在 GitHub 上（是本机新增的）。",
  "cmp.notHere": "这个文件不在本机上（本机已删除，或是 GitHub 新增的）。",
  "cmp.githubFileAria": "{name} 在 GitHub 上的副本",
  "cmp.localFileAria": "{name} 的本机副本",
  "cmp.openIn": "打开方式",
  "cmp.openFolder": "用以下方式打开这个文件夹…",
  "cmp.openFile": "用以下方式打开这个文件…",
  "cmp.reveal": "在 {app} 中显示",
  "cmp.openWith": "用 {app} 打开",
  "cmp.openFailed": "无法用 {app} 打开。",
  "close": "关闭",
  "cancel": "取消",
  "time.justNow": "刚刚",
  "time.minutes": "{n} 分钟前",
  "time.hours": "{n} 小时前",
  "time.days": "{n} 天前"
};
function format(template, params) {
  if (params === void 0) return template;
  return template.replace(/\{(\w+)\}/g, (token, name2) => params[name2] === void 0 ? token : String(params[name2]));
}
var bound;
function tr(key, params) {
  let template;
  try {
    bound ??= runtime.locale?.bind(NS);
    const value = bound?.(key);
    if (typeof value === "string" && value !== key && value !== `${NS}.${key}`) template = value;
  } catch {
  }
  return format(template ?? en[key] ?? key, params);
}
var localeVersion = 0;
var localeListeners = /* @__PURE__ */ new Set();
function followLocale() {
  const off = runtime.locale?.subscribe(() => {
    localeVersion += 1;
    bound = void 0;
    for (const listener of [...localeListeners]) listener();
  });
  return () => {
    off?.();
  };
}
function subscribeLocale(listener) {
  localeListeners.add(listener);
  return () => {
    localeListeners.delete(listener);
  };
}
function useTr() {
  (0, import_react2.useSyncExternalStore)(subscribeLocale, () => localeVersion, () => localeVersion);
  return tr;
}
function notify(text, success, details) {
  const menus = runtime.contextMenus;
  if (menus === void 0) return;
  if (details !== void 0 && details.trim() !== "") {
    menus.notify(text, success, {
      label: tr("git.showDetails"),
      run: () => {
        dialog.set({ kind: "git-output", title: text, output: details });
      },
      failureLabel: text
    });
  } else {
    menus.notify(text, success);
  }
}
function useSessionCwd(sessionId) {
  const sessions = runtime.get("sessions");
  const list = sessions?.list;
  const snapshot = (0, import_react2.useSyncExternalStore)(
    (listener) => list?.subscribe(listener) ?? (() => {
    }),
    () => list?.getSnapshot() ?? {},
    () => list?.getSnapshot() ?? {}
  );
  if (sessionId === void 0) return void 0;
  return snapshot.byId?.[sessionId]?.cwd;
}
function relativeTime(epoch) {
  if (epoch === null) return "";
  const seconds = Math.max(0, (Date.now() - epoch) / 1e3);
  if (seconds < 60) return tr("time.justNow");
  if (seconds < 3600) return tr("time.minutes", { n: Math.floor(seconds / 60) });
  if (seconds < 86400) return tr("time.hours", { n: Math.floor(seconds / 3600) });
  return tr("time.days", { n: Math.floor(seconds / 86400) });
}
var PANEL_KIND = "b-organizer-git";
function openChangesPage(target) {
  const sidebar = runtime.get("sidebarRight");
  if (sidebar?.openTab === void 0) {
    notify(tr("panel.cantOpen"), false, "The right sidebar service is not available (sidebarRight).");
    return;
  }
  panelTarget.set(target === void 0 ? null : { path: target.path, label: target.label, ...target.repoId === void 0 ? {} : { repoId: target.repoId } });
  try {
    sidebar.openTab(PANEL_KIND);
    if (sidebar.isExpanded?.() === false) sidebar.toggleExpanded?.();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn("[b-dsh-workspace-organizer] could not open the Git page", error);
    if (/no session surface/i.test(message)) notify(tr("panel.needSession"), false);
    else notify(tr("panel.cantOpen"), false, message);
  }
}

// src/organizer/ui.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var GIT_TARGET = "b-organizer-git";
function changeCount(repo) {
  return repo.staged + repo.unstaged + repo.untracked + repo.conflicted;
}
function repoStatusText(repo) {
  switch (repo.state) {
    case "behind":
      return tr("git.state.behind", { n: repo.behind });
    case "ahead":
      return tr("git.state.ahead", { n: repo.ahead });
    case "dirty":
      return tr("git.state.dirty", { n: changeCount(repo) });
    default:
      return tr(`git.state.${repo.state}`);
  }
}
function repoDetailParts(repo) {
  const parts = [];
  if (repo.state === "error" || repo.state === "conflict" || repo.state === "diverged" || repo.state === "no-remote" || repo.state === "no-upstream") parts.push(repoStatusText(repo));
  if (repo.behind > 0 && repo.state !== "diverged") parts.push(tr("git.state.behind", { n: repo.behind }));
  if (changeCount(repo) > 0) parts.push(tr("git.state.dirty", { n: changeCount(repo) }));
  if (repo.ahead > 0 && repo.state !== "diverged") parts.push(tr("git.state.ahead", { n: repo.ahead }));
  if (parts.length === 0) parts.push(tr("git.state.clean"));
  return parts;
}
function tokensOf(repos) {
  const tokens = { behind: 0, dirty: 0, ahead: 0, problem: false, noUpstream: false, local: false };
  for (const repo of repos) {
    tokens.behind += repo.behind;
    tokens.ahead += repo.ahead;
    tokens.dirty += changeCount(repo);
    if (repo.state === "error" || repo.state === "conflict" || repo.state === "diverged") tokens.problem = true;
    if (repo.state === "no-upstream") tokens.noUpstream = true;
    if (repo.state === "no-remote") tokens.local = true;
  }
  return tokens;
}
var Arrow = ({ up }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: up ? "M5 1.5 L5 8.5 M2 4.5 L5 1.5 L8 4.5" : "M5 8.5 L5 1.5 M2 5.5 L5 8.5 L8 5.5", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }) });
var Pencil = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "5", cy: "5", r: "3", fill: "currentColor" }) });
var Check = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2 5.2 L4.2 7.4 L8 2.8", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) });
var Bang = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 1.5 L5 6", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" }),
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "5", cy: "8.3", r: "0.9", fill: "currentColor" })
] });
var Spinner = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { className: "bwo-spin", width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 1 A4 4 0 1 1 1 5", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }) });
var Ring = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "5", cy: "5", r: "3.2", fill: "none", stroke: "currentColor", strokeWidth: "1.2" }) });
function BadgeBody({ repos, busy }) {
  const tokens = tokensOf(repos);
  const pieces = [];
  if (busy) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bwo-token", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spinner, {}) }, "busy"));
  if (tokens.problem) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bwo-token", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bang, {}) }, "problem"));
  if (tokens.behind > 0) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "bwo-token", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arrow, { up: false }),
    tokens.behind
  ] }, "behind"));
  if (tokens.dirty > 0) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "bwo-token", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}),
    tokens.dirty
  ] }, "dirty"));
  if (tokens.ahead > 0) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "bwo-token", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arrow, { up: true }),
    tokens.ahead
  ] }, "ahead"));
  else if (tokens.noUpstream) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bwo-token", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arrow, { up: true }) }, "pub"));
  if (pieces.length === 0) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bwo-token", children: tokens.local ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ring, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {}) }, "state"));
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: pieces });
}
var FILE_LIMIT = 12;
function CommitDialog({ repo, repoLabel: repoLabel2, pushAfter }) {
  const t = useTr();
  const [files, setFiles] = (0, import_react3.useState)(null);
  const [loadError, setLoadError] = (0, import_react3.useState)(null);
  const [message, setMessage] = (0, import_react3.useState)("");
  const [busy, setBusy] = (0, import_react3.useState)(false);
  (0, import_react3.useEffect)(() => {
    const controller = new AbortController();
    api.changes(repo, controller.signal).then((result) => {
      setFiles(result.files);
    }).catch((error) => {
      if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : String(error));
    });
    return () => {
      controller.abort();
    };
  }, [repo]);
  const close = () => {
    if (!busy) dialog.set(null);
  };
  const trimmed = message.trim();
  const blocked = busy || trimmed === "" || files === null || files.length === 0;
  const run = async (andPush) => {
    if (blocked) return;
    setBusy(true);
    const committed = await gitActions.commit(repo, trimmed);
    if (!committed.ok) {
      setBusy(false);
      notify(tr("git.failed.commit", { name: repoLabel2 }), false, committed.output);
      return;
    }
    if (andPush) {
      const pushed = await gitActions.push(repo);
      notify(pushed.ok ? tr("git.done.push", { name: repoLabel2 }) : tr("git.failed.push", { name: repoLabel2 }), pushed.ok, pushed.ok ? void 0 : pushed.output);
    } else {
      notify(tr("git.done.commit", { name: repoLabel2 }), true);
    }
    setBusy(false);
    dialog.set(null);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    import_dsh_client_ui_primitives.Modal,
    {
      open: true,
      onClose: close,
      closeLabel: t("close"),
      title: t("commit.title", { name: repoLabel2 }),
      description: t("commit.description"),
      footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Button, { variant: "outline", disabled: busy, onClick: close, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Button, { variant: "outline", disabled: blocked, onClick: () => {
          void run(false);
        }, children: t("commit.confirm") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Button, { variant: "primary", disabled: blocked, onClick: () => {
          void run(true);
        }, children: t("commit.confirmPush") })
      ] }),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "bwo-commit", children: [
        loadError !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "bwo-error", role: "alert", children: loadError }),
        files === null && loadError === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "bwo-muted", children: t("commit.loading") }),
        files !== null && files.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "bwo-muted", children: t("commit.none") }),
        files !== null && files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { className: "bwo-files", children: [
          files.slice(0, FILE_LIMIT).map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: "bwo-file", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: clsx_default("bwo-fileKind", `bwo-kind-${file.kind}`), children: file.kind[0].toUpperCase() }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bwo-filePath", title: file.path, children: file.path })
          ] }, file.path)),
          files.length > FILE_LIMIT && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: "bwo-muted", children: t("commit.more", { n: files.length - FILE_LIMIT }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "textarea",
          {
            className: "bwo-input bwo-textarea",
            value: message,
            rows: 3,
            maxLength: 5e3,
            placeholder: t("commit.placeholder"),
            "aria-label": t("commit.message"),
            "data-modal-autofocus": true,
            disabled: busy,
            onChange: (e) => {
              setMessage(e.target.value);
            },
            onKeyDown: (e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void run(pushAfter === true);
              }
            }
          }
        )
      ] })
    }
  );
}
function OutputDialog({ title, output }) {
  const t = useTr();
  const close = () => {
    dialog.set(null);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    import_dsh_client_ui_primitives.Modal,
    {
      open: true,
      onClose: close,
      closeLabel: t("close"),
      title,
      footer: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Button, { variant: "primary", onClick: close, children: t("close") }),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { className: "bwo-output", children: output })
    }
  );
}
function OrganizerDialogs() {
  const request2 = useObservable(dialog);
  if (request2 === null) return null;
  switch (request2.kind) {
    case "commit":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommitDialog, { repo: request2.repo, repoLabel: request2.repoLabel, pushAfter: request2.pushAfter }, request2.repo);
    case "git-output":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutputDialog, { title: request2.title, output: request2.output });
  }
}

// src/organizer/menus.ts
function repoLabel(repo) {
  return repo.relative === "" ? repo.name : repo.relative;
}
async function runGit(kind, repo) {
  const name2 = repoLabel(repo);
  const result = kind === "pull" ? await gitActions.pull(repo.id) : await gitActions.push(repo.id);
  notify(
    result.ok ? tr(`git.done.${kind}`, { name: name2 }) : tr(`git.failed.${kind}`, { name: name2 }),
    result.ok,
    result.ok ? void 0 : result.output
  );
}
function repoActions(repo, prefix) {
  const pending = git.get().pending[repo.id];
  const busy = pending !== void 0 || repo.busy !== null;
  const busyLabel = pending === void 0 ? repo.busy === null ? void 0 : tr(`git.busy.${repo.busy}`) : tr(`git.busy.${pending === "refresh" ? "fetch" : pending}`);
  const statusLine = busyLabel ?? repoDetailParts(repo).join(" · ");
  const checked = repo.lastFetchAt === null ? tr("git.neverChecked") : tr("git.lastChecked", { when: relativeTime(repo.lastFetchAt) });
  const canPull = !busy && repo.upstream !== null && repo.behind > 0 && repo.state !== "conflict";
  const canCommit = !busy && changeCount(repo) > 0 && repo.conflicted === 0;
  const canPush = !busy && repo.hasRemote && !repo.detached && (repo.upstream === null || repo.ahead > 0) && repo.state !== "conflict";
  return [
    {
      id: `${prefix}view`,
      label: tr("git.viewChanges"),
      icon: { key: "b-organizer.changes" },
      run: () => {
        openChangesPage({ path: repo.path, repoId: repo.id, label: repoLabel(repo) });
      }
    },
    { id: `${prefix}status`, label: `${repo.branch ?? "detached"} — ${statusLine}`, disabled: true, separatorBefore: true },
    { id: `${prefix}checked`, label: checked, disabled: true },
    {
      id: `${prefix}pull`,
      label: tr("git.update"),
      disabled: !canPull,
      separatorBefore: true,
      icon: { key: "b-organizer.pull" },
      run: () => runGit("pull", repo)
    },
    {
      id: `${prefix}commit`,
      label: tr("git.commit"),
      disabled: !canCommit,
      icon: { key: "b-organizer.commit" },
      run: () => {
        dialog.set({ kind: "commit", repo: repo.id, repoLabel: repoLabel(repo) });
      }
    },
    {
      id: `${prefix}push`,
      label: tr("git.push"),
      disabled: !canPush,
      icon: { key: "b-organizer.push" },
      run: () => runGit("push", repo)
    }
  ];
}
function gitMenu(workspaceId) {
  const entry = git.get().byWorkspace[workspaceId];
  if (entry === void 0 || entry.repos.length === 0) return [];
  const check = {
    id: "check",
    label: tr("git.check"),
    separatorBefore: true,
    icon: { key: "b-organizer.check" },
    run: async () => {
      await gitActions.refresh(workspaceId, true);
    }
  };
  if (entry.repos.length === 1) return [...repoActions(entry.repos[0], ""), check];
  return [
    ...entry.repos.map((repo, index) => ({
      id: `repo-${index}`,
      label: `${repoLabel(repo)} — ${repoDetailParts(repo)[0]}`,
      icon: { key: "b-organizer.repo" },
      children: repoActions(repo, `r${index}-`)
    })),
    check
  ];
}
function registerMenus(menus) {
  const disposers = [];
  disposers.push(menus.register({
    id: "b-organizer.workspace",
    target: "workspace",
    order: 120,
    resolve: (target) => {
      const { workspaceId } = target;
      const gitItems = gitMenu(workspaceId);
      if (gitItems.length === 0) return [];
      return [{ id: "git", label: tr("git.menu"), icon: { key: "b-organizer.repo" }, children: gitItems }];
    }
  }));
  disposers.push(menus.register({
    id: "b-organizer.git",
    target: GIT_TARGET,
    order: 100,
    resolve: (target) => gitMenu(target.workspaceId)
  }));
  return () => {
    for (const dispose of disposers.reverse()) dispose();
  };
}

// src/organizer/panel.tsx
var import_react5 = require("react");

// src/vendor/util-workspace-path/file-address.ts
var FILE_ADDRESS_PREFIX = "dsh-resource://file/";
function encodeSegment(segment) {
  return encodeURIComponent(segment).replace(/%3A/gi, ":");
}
function encodePath(path) {
  return path.split("/").map(encodeSegment).join("/");
}
function sessionFileAddress(sessionId, path) {
  const normalized = path.replace(/\\/g, "/").replace(/^(?:\.\/)+/, "");
  return `${FILE_ADDRESS_PREFIX}session/${encodeSegment(sessionId)}/${encodePath(normalized)}`;
}

// src/vendor/util-workspace-path/index.ts
function isWindowsStylePath(value) {
  return /^[A-Za-z]:[/\\]/.test(value) || value.startsWith("\\\\");
}
function isAbsoluteWorkspacePath(path) {
  return path.startsWith("/") || isWindowsStylePath(path);
}
function fileAddressFor(sessionId, cwd, path) {
  const normalized = path.replace(/\\/g, "/");
  if (!isAbsoluteWorkspacePath(normalized)) return sessionFileAddress(sessionId, normalized);
  const root = cwd === void 0 ? "" : cwd.replace(/\\/g, "/").replace(/\/+$/, "");
  if (root !== "" && normalized === root) return sessionFileAddress(sessionId, "");
  if (root !== "" && normalized.startsWith(`${root}/`)) return sessionFileAddress(sessionId, normalized.slice(root.length + 1));
  return sessionFileAddress(sessionId, normalized);
}

// src/organizer/compare.tsx
var import_react4 = require("react");

// src/organizer/diff.ts
function parseUnifiedDiff(diff) {
  const rows = [];
  let oldNo = 0;
  let newNo = 0;
  let inHunk = false;
  const lines = diff.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  for (const line of lines) {
    const header = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/.exec(line);
    if (header !== null) {
      oldNo = Number(header[1]);
      newNo = Number(header[2]);
      inHunk = true;
      rows.push({ kind: "hunk", text: header[3].trim(), oldStart: oldNo, newStart: newNo });
      continue;
    }
    if (!inHunk) continue;
    if (line.startsWith("\\")) continue;
    const sign = line[0];
    const text = line.slice(1);
    if (sign === "+") rows.push({ kind: "add", oldNo: null, newNo: newNo++, text });
    else if (sign === "-") rows.push({ kind: "del", oldNo: oldNo++, newNo: null, text });
    else rows.push({ kind: "ctx", oldNo: oldNo++, newNo: newNo++, text: sign === " " ? text : line });
  }
  return rows;
}
function markInline(rows) {
  const out = rows.map((row) => row.kind === "hunk" ? row : { ...row });
  let i = 0;
  while (i < out.length) {
    if (out[i].kind !== "del") {
      i += 1;
      continue;
    }
    let delEnd = i;
    while (delEnd < out.length && out[delEnd].kind === "del") delEnd += 1;
    let addEnd = delEnd;
    while (addEnd < out.length && out[addEnd].kind === "add") addEnd += 1;
    const pairs = Math.min(delEnd - i, addEnd - delEnd);
    for (let k = 0; k < pairs; k += 1) {
      const a = out[i + k];
      const b = out[delEnd + k];
      const [markA, markB] = differingParts(a.text, b.text);
      if (markA !== void 0) a.mark = markA;
      if (markB !== void 0) b.mark = markB;
    }
    i = addEnd;
  }
  return out;
}
function differingParts(a, b) {
  let start = 0;
  const max = Math.min(a.length, b.length);
  while (start < max && a[start] === b[start]) start += 1;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA -= 1;
    endB -= 1;
  }
  if (start === 0 && endA === a.length && endB === b.length) return [void 0, void 0];
  const range = (from, to) => to > from ? [from, to] : void 0;
  return [range(start, endA), range(start, endB)];
}
function toSplit(rows) {
  const out = [];
  let i = 0;
  while (i < rows.length) {
    const row = rows[i];
    if (row.kind === "hunk") {
      out.push({ kind: "hunk", text: row.text, left: null, right: null });
      i += 1;
      continue;
    }
    if (row.kind === "ctx") {
      out.push({ kind: "pair", left: row, right: row });
      i += 1;
      continue;
    }
    const dels = [];
    const adds = [];
    while (i < rows.length && rows[i].kind === "del") dels.push(rows[i++]);
    while (i < rows.length && rows[i].kind === "add") adds.push(rows[i++]);
    for (let k = 0; k < Math.max(dels.length, adds.length); k += 1) {
      out.push({ kind: "pair", left: dels[k] ?? null, right: adds[k] ?? null });
    }
  }
  return out;
}
function node(name2, path, dir) {
  return { name: name2, path, dir, children: [], changed: 0, local: 0, online: 0, both: 0, added: 0, deleted: 0 };
}
function buildTree(files, allPaths) {
  const root = node("", "", true);
  const byPath = /* @__PURE__ */ new Map([["", root]]);
  const place = (path, file) => {
    const parts = path.split("/");
    let parent = root;
    for (let i = 0; i < parts.length; i += 1) {
      const last = i === parts.length - 1;
      const here = parts.slice(0, i + 1).join("/");
      let child = byPath.get(here);
      if (child === void 0) {
        child = node(parts[i], here, !last);
        byPath.set(here, child);
        parent.children.push(child);
      }
      if (last && file !== void 0) child.file = file;
      parent = child;
    }
  };
  for (const path of allPaths ?? []) place(path);
  for (const file of files) place(file.path, file);
  const finish = (current) => {
    current.children.sort((a, b) => Number(b.dir) - Number(a.dir) || a.name.localeCompare(b.name));
    for (const child of current.children) {
      finish(child);
      if (child.file !== void 0) {
        child.changed = 1;
        child[child.file.side] += 1;
        child.added = child.file.added;
        child.deleted = child.file.deleted;
      }
      current.changed += child.changed;
      current.local += child.local;
      current.online += child.online;
      current.both += child.both;
      current.added += child.added;
      current.deleted += child.deleted;
    }
  };
  finish(root);
  return root;
}
function flatten(root, isOpen) {
  const rows = [];
  const walk = (children, depth) => {
    for (const child of children) {
      let shown = child;
      let label = child.name;
      while (shown.dir && shown.children.length === 1 && shown.children[0].dir) {
        shown = shown.children[0];
        label += `/${shown.name}`;
      }
      rows.push({ node: shown, depth, label });
      if (shown.dir && isOpen(shown.path)) walk(shown.children, depth + 1);
    }
  };
  walk(root.children, 0);
  return rows;
}
function firstChanged(root) {
  for (const child of root.children) {
    if (!child.dir && child.file !== void 0) return child;
    if (child.dir) {
      const found = firstChanged(child);
      if (found !== null) return found;
    }
  }
  return null;
}

// src/organizer/compare.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function useFold(name2) {
  const key = `b-dsh-workspace-organizer.fold.${name2}`;
  const [open, setOpen] = (0, import_react4.useState)(() => {
    try {
      return window.localStorage.getItem(key) !== "closed";
    } catch {
      return true;
    }
  });
  const toggle = (0, import_react4.useCallback)(() => {
    setOpen((current) => {
      try {
        window.localStorage.setItem(key, current ? "closed" : "open");
      } catch {
      }
      return !current;
    });
  }, [key]);
  return [open, toggle];
}
function errorText(error) {
  return error instanceof Error ? error.message : String(error);
}
function Segmented({ value, options, onChange, label }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-seg", role: "radiogroup", "aria-label": label, children: options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "button",
    {
      type: "button",
      role: "radio",
      "aria-checked": option.id === value,
      title: option.title,
      className: clsx_default("bwo-segBtn", option.id === value && "bwo-segOn"),
      onClick: () => {
        onChange(option.id);
      },
      children: option.label
    },
    option.id
  )) });
}
function SideTag({ side, short }) {
  const t = useTr();
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: clsx_default("bwo-sideTag", side === "online" ? "bwo-sideOnline" : "bwo-sideLocal"), children: side === "online" ? t(short ? "cmp.github.short" : "cmp.github") : t(short ? "cmp.local.short" : "cmp.local") });
}
var appsCache = null;
function loadApps() {
  appsCache ??= api.apps().then((result) => result.apps).catch(() => {
    appsCache = null;
    return [];
  });
  return appsCache;
}
function OpenInMenu({ repo, file, dir, compact, label }) {
  const t = useTr();
  const [open, setOpen] = (0, import_react4.useState)(false);
  const [apps, setApps] = (0, import_react4.useState)([]);
  const [pos, setPos] = (0, import_react4.useState)(null);
  const box = (0, import_react4.useRef)(null);
  (0, import_react4.useEffect)(() => {
    if (!open) return;
    void loadApps().then(setApps);
    const onDown = (event) => {
      if (box.current !== null && !box.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);
  const run = (app) => {
    setOpen(false);
    api.open(repo, app.id, file, app.id === "finder").catch((error) => {
      notify(t("cmp.openFailed", { app: app.label }), false, errorText(error));
    });
  };
  const heading = file === void 0 || dir === true ? t("cmp.openFolder") : t("cmp.openFile");
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-openIn", ref: box, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        className: clsx_default(compact ? "bwo-pIcon" : "bwo-pBtn"),
        "aria-haspopup": "menu",
        "aria-expanded": open,
        title: heading,
        "aria-label": heading,
        onClick: (event) => {
          event.stopPropagation();
          const rect = event.currentTarget.getBoundingClientRect();
          setPos({ top: rect.bottom + 2, right: Math.max(4, window.innerWidth - rect.right) });
          setOpen((value) => !value);
        },
        children: compact ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9 3 H13 V7 M13 3 L7.5 8.5 M11 9.5 V12.5 a.5 .5 0 0 1-.5.5 H3.5 a.5 .5 0 0 1-.5-.5 V5.5 a.5 .5 0 0 1 .5-.5 H6.5", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          label ?? t("cmp.openIn"),
          " ▾"
        ] })
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-menu", role: "menu", "aria-label": heading, style: pos === null ? void 0 : { top: pos.top, right: pos.right }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-menuHead", children: heading }),
      apps.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-menuHead", children: "…" }),
      apps.map((app) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", role: "menuitem", className: "bwo-menuItem", onClick: (event) => {
        event.stopPropagation();
        run(app);
      }, children: app.id === "finder" && file !== void 0 && dir !== true ? t("cmp.reveal", { app: app.label }) : t("cmp.openWith", { app: app.label }) }, app.id))
    ] })
  ] });
}
function commitLine(info) {
  if (info === null) return "";
  const when = relativeTime(Date.parse(info.date));
  return `${info.short} · ${info.subject}${when === "" ? "" : ` · ${when}`}`;
}
function CompareBanner({ data, uncommitted }) {
  const t = useTr();
  const online = data.base === "online";
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-banner", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-bannerRow bwo-bannerOnline", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-bannerWho", children: online ? t("cmp.github") : t("cmp.lastCommit") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-bannerRef", title: data.ref ?? "", children: data.ref }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-bannerInfo", title: commitLine(online ? data.online : data.local), children: commitLine(online ? data.online : data.local) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-bannerRow bwo-bannerLocal", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-bannerWho", children: t("cmp.local") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-bannerRef", title: data.branch ?? "", children: data.branch ?? t("panel.detached") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-bannerInfo", children: [
        online ? commitLine(data.local) : "",
        uncommitted > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-bannerDirty", children: [
          online ? " · " : "",
          t("cmp.uncommitted", { n: uncommitted })
        ] })
      ] })
    ] }),
    online && (data.ahead > 0 || data.behind > 0) && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-bannerCounts", children: [
      data.ahead > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-sideLocalText", children: [
        "↑ ",
        t("cmp.toPush", { n: data.ahead })
      ] }),
      data.behind > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-sideOnlineText", children: [
        "↓ ",
        t("cmp.toUpdate", { n: data.behind })
      ] })
    ] })
  ] });
}
function Marked({ row }) {
  if (row.mark === void 0) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: row.text === "" ? " " : row.text });
  const [from, to] = row.mark;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    row.text.slice(0, from),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("mark", { className: row.kind === "add" ? "bwo-markAdd" : "bwo-markDel", children: row.text.slice(from, to) }),
    row.text.slice(to)
  ] });
}
function DiffTable({ diff, split }) {
  const t = useTr();
  const rows = (0, import_react4.useMemo)(() => markInline(parseUnifiedDiff(diff)), [diff]);
  const pairs = (0, import_react4.useMemo)(() => split ? toSplit(rows) : [], [rows, split]);
  if (rows.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: t("panel.noDiff") });
  if (split) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-dTable bwo-dSplit", role: "region", "aria-label": t("cmp.diffAria"), children: pairs.map((pair, index) => pair.kind === "hunk" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-dHunk", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
      "⋯ ",
      pair.text
    ] }) }, index) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-dPair", children: [pair.left, pair.right].map((row, side) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: clsx_default("bwo-dHalf", row === null ? "bwo-dEmpty" : row.kind === "add" ? "bwo-dAdd" : row.kind === "del" ? "bwo-dDel" : void 0), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-dNo", children: row === null ? "" : (side === 0 ? row.oldNo : row.newNo) ?? "" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-dText", children: row === null ? "" : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Marked, { row }) })
    ] }, side)) }, index)) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-dTable", role: "region", "aria-label": t("cmp.diffAria"), children: rows.map((row, index) => row.kind === "hunk" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-dHunk", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
    "⋯ ",
    row.text
  ] }) }, index) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: clsx_default("bwo-dRow", row.kind === "add" && "bwo-dAdd", row.kind === "del" && "bwo-dDel"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-dNo", children: row.oldNo ?? "" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-dNo", children: row.newNo ?? "" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-dSign", children: row.kind === "add" ? "+" : row.kind === "del" ? "−" : " " }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-dText", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Marked, { row }) })
  ] }, index)) });
}
function useAsync(load, deps) {
  const [state, setState] = (0, import_react4.useState)({ value: null, error: null });
  (0, import_react4.useEffect)(() => {
    const controller = new AbortController();
    setState({ value: null, error: null });
    load(controller.signal).then((value) => {
      setState({ value, error: null });
    }).catch((error) => {
      if (!controller.signal.aborted) setState({ value: null, error: errorText(error) });
    });
    return () => {
      controller.abort();
    };
  }, deps);
  return state;
}
function FileText({ repo, file, at }) {
  const t = useTr();
  const { value, error } = useAsync((signal) => api.file(repo, file, at, signal), [repo, file, at]);
  if (error !== null) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote bwo-error", children: error });
  if (value === null) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: t("panel.diffLoading") });
  if (!value.exists) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: at === "online" ? t("cmp.notOnGithub") : t("cmp.notHere") });
  if (value.binary) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: t("panel.binary") });
  if (value.truncated) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: t("panel.tooBig") });
  const lines = value.content.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-dTable", role: "region", "aria-label": t(at === "online" ? "cmp.githubFileAria" : "cmp.localFileAria", { name: file }), children: lines.map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-dRow", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-dNo", children: index + 1 }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-dText", children: line === "" ? " " : line })
  ] }, index)) });
}
function FileInspector({ repo, base, path, file, data, onOpenFile, open, onToggle }) {
  const t = useTr();
  const changed = file !== null;
  const [mode, setMode] = (0, import_react4.useState)(changed ? "changes" : "local");
  const [split, setSplit] = (0, import_react4.useState)(false);
  const [full, setFull] = (0, import_react4.useState)(false);
  (0, import_react4.useEffect)(() => {
    setMode(changed ? "changes" : "local");
  }, [path, base, changed]);
  const incoming = file?.side === "online";
  const view = incoming ? "incoming" : "local";
  const diff = useAsync(
    (signal) => mode === "changes" && changed && open ? api.compareDiff(repo, path, base, view, full, signal) : Promise.resolve(null),
    [repo, path, base, view, full, mode, open, changed, data.mergeBase, data.local?.sha, data.online?.sha]
  );
  const oldLabel = incoming ? t("cmp.commonVersion") : base === "online" ? `${t("cmp.github")} · ${data.ref ?? ""}` : t("cmp.lastCommit");
  const newLabel = incoming ? `${t("cmp.github")} · ${data.ref ?? ""}` : t("cmp.localFile");
  const modes = [
    ...changed ? [{ id: "changes", label: t("cmp.view.changes"), title: t("cmp.view.changesTip") }] : [],
    { id: "local", label: t("cmp.local.short"), title: t("cmp.view.localTip") }
  ];
  if (base === "online") modes.push({ id: "online", label: t("cmp.github.short"), title: t("cmp.view.githubTip") });
  const name2 = path.slice(path.lastIndexOf("/") + 1);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "bwo-inspect", "aria-label": t("panel.diffOf", { name: path }), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-inspectHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "bwo-inspectToggle", "aria-expanded": open, title: open ? t("cmp.fold.hideViewer") : t("cmp.fold.showViewer"), onClick: onToggle, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Chevron, { open }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-inspectName", title: path, children: name2 }),
        !changed && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-foldHint", children: t("cmp.unchanged") }),
        !open && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-foldHint", children: t("cmp.fold.folded") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-inspectBtns", children: [
        file?.status !== "D" && !incoming && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "bwo-pIcon", title: t("panel.openFile"), "aria-label": t("panel.openFileNamed", { name: name2 }), onClick: () => {
          onOpenFile(path);
        }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M3 2.5 h6 l4 4 V13 a.5 .5 0 0 1-.5.5 h-9.5 a.5 .5 0 0 1-.5-.5 Z M9 2.5 V6.5 H13", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinejoin: "round" }) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(OpenInMenu, { repo, file: path, compact: true })
      ] })
    ] }),
    open && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-inspectBar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Segmented, { value: mode, options: modes, onChange: setMode, label: t("cmp.viewAs") }),
        mode === "changes" && changed && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            Segmented,
            {
              value: split ? "split" : "unified",
              onChange: (id) => {
                setSplit(id === "split");
              },
              label: t("cmp.layout"),
              options: [{ id: "unified", label: t("cmp.unified") }, { id: "split", label: t("cmp.split") }]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "bwo-check", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: full, onChange: (event) => {
              setFull(event.target.checked);
            } }),
            t("cmp.fullFile")
          ] })
        ] })
      ] }),
      mode === "changes" && changed && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-legend", "aria-label": t("cmp.legendAria"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-legendOld", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "−" }),
            " ",
            t("cmp.old"),
            ": ",
            oldLabel
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-legendNew", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "+" }),
            " ",
            t("cmp.new"),
            ": ",
            newLabel
          ] })
        ] }),
        incoming && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-note bwo-noteOnline", children: t("cmp.incomingNote") }),
        !incoming && file?.side === "both" && base === "online" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-note", children: t("cmp.bothNote") }),
        diff.error !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote bwo-error", children: diff.error }) : diff.value === null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: t("panel.diffLoading") }) : diff.value.binary ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: t("panel.binary") }) : diff.value.diff === "" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: diff.value.truncated ? t("panel.tooBig") : t("panel.noDiff") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(DiffTable, { diff: diff.value.diff, split }),
          diff.value.truncated && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: t("panel.truncated") })
        ] })
      ] }),
      mode !== "changes" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: clsx_default("bwo-viewing", mode === "online" ? "bwo-viewingOnline" : "bwo-viewingLocal"), role: "status", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SideTag, { side: mode }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: mode === "online" ? t("cmp.viewingGithub", { ref: data.ref ?? "", sha: data.online?.short ?? "" }) : t("cmp.viewingLocal") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(FileText, { repo, file: path, at: mode })
      ] })
    ] })
  ] });
}
var SIDE_MARK = {
  local: { glyph: "↑", cls: "bwo-sideLocalText", key: "cmp.side.local" },
  online: { glyph: "↓", cls: "bwo-sideOnlineText", key: "cmp.side.online" },
  both: { glyph: "⇅", cls: "bwo-sideBothText", key: "cmp.side.both" }
};
function Chevron({ open }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { className: clsx_default("bwo-chev", open && "bwo-chevOpen"), width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M3 1.5 L7 5 L3 8.5", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function TreeRow({ node: node2, depth, label, open, selected, showSides, repo, onToggle, onSelect }) {
  const t = useTr();
  const file = node2.file;
  const changed = file !== void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { role: "treeitem", "aria-expanded": node2.dir ? open : void 0, "aria-selected": selected, className: clsx_default("bwo-tRow", selected && "bwo-tRowOn", !node2.dir && !changed && "bwo-tQuiet"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "bwo-tMain", style: { paddingInlineStart: 4 + depth * 14 }, onClick: node2.dir ? onToggle : onSelect, title: node2.path, children: [
      node2.dir ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Chevron, { open }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-chev" }),
      file !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: clsx_default("bwo-st", `bwo-st-${file.status}`), title: t(`cmp.status.${file.status}`), children: file.status }) : node2.dir ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-folderGlyph", "aria-hidden": "true", children: "▣" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-st bwo-st-none" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: clsx_default("bwo-tName", node2.dir && "bwo-tDir"), children: label }),
      node2.dir && node2.changed > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-tCounts", title: t("cmp.folderTip", { n: node2.changed }), children: [
        showSides && node2.local + node2.both > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-sideLocalText", children: [
          "↑",
          node2.local + node2.both
        ] }),
        showSides && node2.online + node2.both > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-sideOnlineText", children: [
          "↓",
          node2.online + node2.both
        ] }),
        !showSides && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: node2.changed })
      ] }),
      file !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-tCounts", children: [
        file.uncommitted && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-dirtyDot", title: t("cmp.notCommitted"), children: "●" }),
        showSides && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: SIDE_MARK[file.side].cls, title: t(SIDE_MARK[file.side].key), children: SIDE_MARK[file.side].glyph }),
        file.binary ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-num", children: "bin" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          file.added > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-numAdd", children: [
            "+",
            file.added
          ] }),
          file.deleted > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-numDel", children: [
            "−",
            file.deleted
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-tOpen", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(OpenInMenu, { repo, file: node2.path, dir: node2.dir, compact: true }) })
  ] });
}
function ComparePane({ repo, signature, onOpenFile }) {
  const t = useTr();
  const [base, setBase] = (0, import_react4.useState)("online");
  const [tick, setTick] = (0, import_react4.useState)(0);
  const [selected, setSelected] = (0, import_react4.useState)(null);
  const [layout, setLayout] = (0, import_react4.useState)("tree");
  const [showAll, setShowAll] = (0, import_react4.useState)(false);
  const [side, setSide] = (0, import_react4.useState)("all");
  const [query, setQuery] = (0, import_react4.useState)("");
  const [toggled, setToggled] = (0, import_react4.useState)({});
  const [noOnline, setNoOnline] = (0, import_react4.useState)(false);
  const [treeOpen, toggleTree] = useFold("files");
  const [fileOpen, toggleFile] = useFold("viewer");
  const cmp = useAsync((signal) => api.compare(repo, base, signal), [repo, base, signature, tick]);
  const [data, setData] = (0, import_react4.useState)(null);
  const [error, setError] = (0, import_react4.useState)(null);
  (0, import_react4.useEffect)(() => {
    if (cmp.value !== null) {
      setData(cmp.value);
      setError(null);
    } else if (cmp.error !== null) setError(cmp.error);
  }, [cmp.value, cmp.error]);
  (0, import_react4.useEffect)(() => {
    setData(null);
    setSelected(null);
    setToggled({});
    setSide("all");
    setQuery("");
    setNoOnline(false);
    setBase("online");
  }, [repo]);
  (0, import_react4.useEffect)(() => {
    if (data?.reason === "no-online") {
      setNoOnline(true);
      if (base === "online") setBase("head");
    }
  }, [data, base]);
  const allFiles = useAsync(
    (signal) => showAll ? api.tree(repo, signal) : Promise.resolve({ paths: [] }),
    [repo, showAll, signature, tick]
  );
  const files = data?.files ?? [];
  const q = query.trim().toLowerCase();
  const treeLayout = layout === "tree" || files.length === 0;
  const shown = (0, import_react4.useMemo)(() => files.filter((file) => (side === "all" || (side === "local" ? file.side !== "online" : file.side !== "local")) && (q === "" || file.path.toLowerCase().includes(q))), [files, side, q]);
  const tree = (0, import_react4.useMemo)(() => buildTree(shown, showAll && treeLayout ? (allFiles.value?.paths ?? []).filter((p) => q === "" || p.toLowerCase().includes(q)) : void 0), [shown, showAll, treeLayout, allFiles.value, q]);
  const rows = (0, import_react4.useMemo)(() => {
    if (!treeLayout) return shown.map((file) => ({ node: { name: file.path, path: file.path, dir: false, children: [], file, changed: 1, local: 0, online: 0, both: 0, added: file.added, deleted: file.deleted }, depth: 0, label: file.path }));
    const many = shown.length > 60;
    return flatten(tree, (path) => toggled[path] ?? (many ? path.split("/").length <= 1 : true));
  }, [tree, treeLayout, shown, toggled]);
  const chosen = files.find((file) => file.path === selected) ?? null;
  const unchangedOk = chosen === null && selected !== null && showAll && (allFiles.value === null || allFiles.value.paths.includes(selected));
  (0, import_react4.useEffect)(() => {
    if (data === null || selected !== null) return;
    const first = firstChanged(tree);
    if (first !== null) setSelected(first.path);
  }, [data, tree, selected]);
  (0, import_react4.useEffect)(() => {
    if (data !== null && selected !== null && !files.some((file) => file.path === selected) && !(showAll && (allFiles.value === null || allFiles.value.paths.includes(selected)))) setSelected(null);
  }, [data, files, selected, showAll, allFiles.value]);
  const reload = (0, import_react4.useCallback)(() => {
    setTick((n) => n + 1);
  }, []);
  const online = base === "online" && data?.ref != null;
  const uncommittedCount = files.filter((file) => file.uncommitted).length;
  const sums = (0, import_react4.useMemo)(() => ({
    added: files.reduce((n, file) => n + file.added, 0),
    deleted: files.reduce((n, file) => n + file.deleted, 0),
    here: files.filter((file) => file.side !== "online").length,
    github: files.filter((file) => file.side !== "local").length
  }), [files]);
  if (data === null) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-pEmpty bwo-cmpLoading", children: error !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-error", children: error }) : t("panel.loading") });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-cmp", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-cmpTop", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        Segmented,
        {
          value: base,
          onChange: (id) => {
            setBase(id);
            setSelected(null);
            setSide("all");
          },
          label: t("cmp.compare"),
          options: [
            { id: "online", label: t("cmp.base.online"), title: t("cmp.base.onlineTip") },
            { id: "head", label: t("cmp.base.head"), title: t("cmp.base.headTip") }
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "bwo-pBtn bwo-pBtnQuiet", onClick: reload, title: t("cmp.reload"), children: "↻" })
    ] }),
    noOnline && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-note", children: t("cmp.noOnline") }),
    data.reason === "no-commits" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-note", children: t("cmp.noCommits") }),
    data.ref !== null && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CompareBanner, { data, uncommitted: uncommittedCount }),
    online && data.behind > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-note bwo-noteOnline", children: t("cmp.staleNote") }),
    data.ref !== null && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "button",
        {
          type: "button",
          className: "bwo-foldHead",
          "aria-expanded": treeOpen,
          title: treeOpen ? t("cmp.fold.hideFiles") : t("cmp.fold.showFiles"),
          onClick: toggleTree,
          disabled: files.length === 0 && !showAll,
          children: [
            (files.length > 0 || showAll) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Chevron, { open: treeOpen }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-foldTitle", children: files.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: online ? t("cmp.same") : t("panel.noChanges") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: t("cmp.filesDiffer", { n: files.length }) }),
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-numAdd", children: [
                "+",
                sums.added
              ] }),
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwo-numDel", children: [
                "−",
                sums.deleted
              ] })
            ] }) }),
            (files.length > 0 || showAll) && !treeOpen && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwo-foldHint", children: t("cmp.fold.folded") })
          ]
        }
      ),
      files.length === 0 && !showAll && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "bwo-check bwo-checkAll", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: showAll, onChange: (event) => {
          setShowAll(event.target.checked);
        } }),
        t("cmp.showAll")
      ] }),
      (files.length > 0 || showAll) && treeOpen && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        online && files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-filters", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Segmented, { value: side, onChange: setSide, label: t("cmp.filter"), options: [
          { id: "all", label: t("cmp.filter.all", { n: files.length }) },
          { id: "local", label: `↑ ${t("cmp.filter.local", { n: sums.here })}`, title: t("cmp.filter.localTip") },
          { id: "online", label: `↓ ${t("cmp.filter.online", { n: sums.github })}`, title: t("cmp.filter.onlineTip") }
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwo-treeBar", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { className: "bwo-search", type: "search", value: query, placeholder: t("cmp.search"), "aria-label": t("cmp.search"), onChange: (event) => {
            setQuery(event.target.value);
          } }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Segmented, { value: treeLayout ? "tree" : "list", onChange: setLayout, label: t("cmp.layoutTree"), options: [{ id: "tree", label: t("cmp.tree") }, { id: "list", label: t("cmp.list") }] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "bwo-check bwo-checkAll", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: showAll, disabled: !treeLayout, onChange: (event) => {
            setShowAll(event.target.checked);
          } }),
          t("cmp.showAll")
        ] }),
        online && files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-keyLine", children: t("cmp.key") })
      ] }),
      (files.length > 0 || showAll) && treeOpen && (rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-pEmpty", children: t("cmp.noMatch") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "bwo-tree", role: "tree", "aria-label": t("cmp.treeAria"), children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        TreeRow,
        {
          node: row.node,
          depth: row.depth,
          label: row.label,
          open: toggled[row.node.path] ?? (shown.length > 60 ? row.node.path.split("/").length <= 1 : true),
          selected: row.node.path === selected,
          showSides: online,
          repo,
          onToggle: () => {
            setToggled((current) => ({ ...current, [row.node.path]: !(current[row.node.path] ?? (shown.length > 60 ? row.node.path.split("/").length <= 1 : true)) }));
          },
          onSelect: () => {
            if (!row.node.dir) setSelected(row.node.path);
          }
        },
        row.node.path
      )) })),
      data.truncated && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-diffNote", children: t("cmp.truncatedList") }),
      chosen !== null || unchangedOk ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(FileInspector, { repo, base, path: selected, file: chosen, data, onOpenFile, open: fileOpen, onToggle: toggleFile }) : (files.length > 0 || showAll) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwo-pEmpty", children: t("cmp.pick") })
    ] })
  ] });
}

// src/organizer/panel.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var PANEL_ID = "@ml-hub476/b-dsh-workspace-organizer/git";
function useSessionGit(cwd, active) {
  const [data, setData] = (0, import_react5.useState)({ phase: "loading", payload: null, error: null });
  const [tick, setTick] = (0, import_react5.useState)(0);
  const generation = useObservable(git);
  const reload = (0, import_react5.useCallback)(() => {
    setTick((n) => n + 1);
  }, []);
  (0, import_react5.useEffect)(() => {
    if (cwd === void 0 || !active) return;
    const controller = new AbortController();
    api.forPath(cwd, controller.signal).then((payload) => {
      setData({ phase: "ready", payload, error: null });
    }).catch((error) => {
      if (controller.signal.aborted) return;
      setData((prev) => ({ ...prev, phase: prev.payload === null ? "error" : "ready", error: error instanceof Error ? error.message : String(error) }));
    });
    return () => {
      controller.abort();
    };
  }, [cwd, active, tick, generation.byWorkspace]);
  return { data, reload };
}
function RepoSection({ repo, workspaceId, onChanged, onOpenFile }) {
  const t = useTr();
  const pending = useObservable(git).pending[repo.id];
  const [checking, setChecking] = (0, import_react5.useState)(false);
  const signature = `${repo.checkedAt ?? 0}:${changeCount(repo)}:${repo.ahead}:${repo.behind}:${repo.lastFetchAt ?? 0}`;
  const busy = pending !== void 0 || repo.busy !== null || checking;
  const label = repo.relative === "" ? repo.name : repo.relative;
  const run = async (kind) => {
    const result = kind === "pull" ? await gitActions.pull(repo.id) : await gitActions.push(repo.id);
    notify(result.ok ? tr(`git.done.${kind}`, { name: label }) : tr(`git.failed.${kind}`, { name: label }), result.ok, result.ok ? void 0 : result.output);
    onChanged();
  };
  const canPull = !busy && repo.upstream !== null && repo.behind > 0 && repo.state !== "conflict";
  const canCommit = !busy && changeCount(repo) > 0 && repo.conflicted === 0;
  const canPush = !busy && repo.hasRemote && !repo.detached && (repo.upstream === null || repo.ahead > 0) && repo.state !== "conflict";
  const busyText = pending !== void 0 ? tr(`git.busy.${pending === "refresh" ? "fetch" : pending}`) : repo.busy !== null ? tr(`git.busy.${repo.busy}`) : checking ? tr("git.busy.fetch") : null;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "bwo-pRepo", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "bwo-pRepoHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "bwo-pRepoTitle", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "bwo-pRepoName", title: repo.path, children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "bwo-pBranch", children: repo.detached ? t("panel.detached") : repo.branch ?? "—" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: clsx_default("bwo-badge", "bwo-badgeStatic"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(BadgeBody, { repos: [repo], busy }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-pStatus", children: busyText ?? repoDetailParts(repo).join(" · ") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "bwo-pActions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "bwo-pBtn", disabled: !canPull, onClick: () => {
          void run("pull");
        }, children: t("git.update") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "button",
          {
            type: "button",
            className: "bwo-pBtn bwo-pBtnPrimary",
            disabled: !canCommit,
            onClick: () => {
              dialog.set({ kind: "commit", repo: repo.id, repoLabel: label });
            },
            children: t("git.commit")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "bwo-pBtn", disabled: !canPush, onClick: () => {
          void run("push");
        }, children: t("git.push") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "button",
          {
            type: "button",
            className: "bwo-pBtn bwo-pBtnQuiet",
            disabled: busy,
            onClick: () => {
              setChecking(true);
              void gitActions.refresh(workspaceId, true).finally(() => {
                setChecking(false);
                onChanged();
              });
            },
            children: t("git.check")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(OpenInMenu, { repo: repo.id })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ComparePane, { repo: repo.id, signature, onOpenFile: (relative) => {
      onOpenFile(`${repo.path}/${relative}`);
    } }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "bwo-pFoot", children: [
      repo.lastFetchAt === null ? t("git.neverChecked") : t("git.lastChecked", { when: relativeTime(repo.lastFetchAt) }),
      repo.remoteUrl !== null && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
        " · ",
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "bwo-pRemote", title: repo.remoteUrl, children: repo.remoteUrl.replace(/^https?:\/\//, "").replace(/\.git$/, "") })
      ] })
    ] })
  ] });
}
function GitPanelBody(props) {
  const t = useTr();
  const { tab, panel } = props.useTabInfo();
  const sessionCwd = useSessionCwd(props.sessionId);
  const target = useObservable(panelTarget);
  (0, import_react5.useEffect)(() => {
    if (target !== null && target.claimedBy === void 0 && tab.visible) panelTarget.set({ ...target, claimedBy: props.sessionId });
  }, [target, tab.visible, props.sessionId]);
  const pointed = target !== null && (target.claimedBy === void 0 || target.claimedBy === props.sessionId) ? target : null;
  const cwd = pointed?.path ?? sessionCwd;
  const { data, reload } = useSessionGit(cwd, tab.visible);
  const [chosen, setChosen] = (0, import_react5.useState)(null);
  (0, import_react5.useEffect)(() => {
    if (pointed?.repoId !== void 0) setChosen(pointed.repoId);
  }, [pointed?.repoId, pointed?.path]);
  const reloadRef = (0, import_react5.useRef)(reload);
  reloadRef.current = reload;
  (0, import_react5.useEffect)(() => tab.actions.bindCommands?.({ refresh: () => {
    reloadRef.current();
  } }), [tab.actions]);
  const onOpenFile = (0, import_react5.useCallback)((absolutePath) => {
    const address = fileAddressFor(props.sessionId, cwd, absolutePath);
    try {
      if (panel.isFloating) tab.actions.openResource(address);
      else tab.actions.openResource(address, { paneId: panel.id });
    } catch (error) {
      notify(tr("panel.openFailed"), false, error instanceof Error ? error.message : String(error));
    }
  }, [props.sessionId, cwd, panel.id, panel.isFloating, tab.actions]);
  if (cwd === void 0) return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-panel", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-pEmpty", children: t("panel.noSession") }) });
  if (data.phase === "loading" && data.payload === null) return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-panel", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-pEmpty", children: t("panel.loading") }) });
  if (data.payload === null) return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-panel", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-pEmpty bwo-error", children: data.error ?? t("git.state.error") }) });
  const payload = data.payload;
  if (payload.repos.length === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "bwo-panel", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-pPath", title: cwd, children: cwd }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-pEmpty", children: payload.workspaceId === null ? t("panel.outside") : t("panel.noRepo") })
    ] });
  }
  const ordered = [...payload.repos].sort((a, b) => Number(b.id === payload.focusRepo) - Number(a.id === payload.focusRepo));
  const selected = ordered.find((repo) => repo.id === chosen) ?? ordered[0];
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "bwo-panel", children: [
    pointed !== null && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "bwo-pointed", role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("panel.pointed", { name: pointed.label }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "bwo-pBtn bwo-pBtnQuiet", onClick: () => {
        panelTarget.set(null);
      }, children: t("panel.backToSession") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-pPath", title: cwd, children: payload.workspacePath ?? cwd }),
    ordered.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "bwo-pTabs", role: "tablist", "aria-label": t("panel.repos"), children: ordered.map((repo) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": repo.id === selected.id,
        className: clsx_default("bwo-pTab", repo.id === selected.id && "bwo-pTabOn"),
        title: repoDetailParts(repo).join(" · "),
        onClick: () => {
          setChosen(repo.id);
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: repo.relative === "" ? repo.name : repo.relative }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "bwo-badge bwo-badgeStatic", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(BadgeBody, { repos: [repo], busy: false }) })
        ]
      },
      repo.id
    )) }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(RepoSection, { repo: selected, workspaceId: payload.workspaceId ?? void 0, onChanged: reload, onOpenFile }, selected.id)
  ] });
}
function GitGuideArt() {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("svg", { width: "40", height: "40", viewBox: "0 0 40 40", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "4", y: "4", width: "32", height: "32", rx: "8", fill: "var(--dsw-alias-bg-layer-2)" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "14", cy: "13", r: "3", fill: "none", stroke: "var(--dsw-alias-brand-primary)", strokeWidth: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "14", cy: "27", r: "3", fill: "none", stroke: "var(--dsw-alias-brand-primary)", strokeWidth: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "26", cy: "17", r: "3", fill: "none", stroke: "var(--dsw-alias-state-warn-primary)", strokeWidth: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M14 16 V24 M26 20 C26 24 18 23 15.5 25", fill: "none", stroke: "var(--dsw-alias-label-secondary)", strokeWidth: "2", strokeLinecap: "round" })
  ] });
}
function SessionGitChip(props) {
  useTr();
  const cwd = useSessionCwd(props.sessionId);
  const snapshot = useObservable(git);
  const repos = (0, import_react5.useMemo)(() => {
    if (cwd === void 0) return [];
    let best;
    for (const workspace of Object.values(snapshot.byWorkspace)) {
      const inside = cwd === workspace.path || cwd.startsWith(`${workspace.path}/`);
      if (inside && (best === void 0 || workspace.path.length > best.path.length)) best = workspace;
    }
    return best?.repos ?? [];
  }, [cwd, snapshot.byWorkspace]);
  if (repos.length === 0) return null;
  const status = repos.map((repo) => `${repo.relative || repo.name}: ${repoDetailParts(repo).join(", ")}`).join("\n");
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "button",
    {
      type: "button",
      className: "bwo-headerChip",
      title: `${tr("panel.title")}
${status}`,
      "aria-label": tr("panel.openAria", { status }),
      onClick: () => {
        openChangesPage();
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(BadgeBody, { repos, busy: false })
      ]
    }
  );
}

// src/client/index.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var name = "b-dsh-workspace-organizer";
var inject = ["slots", "contextMenus", "locale", "sessions", "sidebarRight", "sidebarRightTabs"];
var PACKAGE = "@ml-hub476/b-dsh-workspace-organizer";
var glyph = (d) => function Glyph() {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "bwo-menuIcon", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d, fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) }) });
};
var ICONS = {
  "b-organizer.pull": glyph("M8 2.5 V11 M4.5 7.5 L8 11 L11.5 7.5 M3 13.5 H13"),
  "b-organizer.push": glyph("M8 13 V4.5 M4.5 8 L8 4.5 L11.5 8 M3 2.5 H13"),
  "b-organizer.commit": glyph("M2 8 H5.5 M10.5 8 H14 M8 5.5 A2.5 2.5 0 1 1 8 10.5 A2.5 2.5 0 1 1 8 5.5"),
  "b-organizer.check": glyph("M13 8 A5 5 0 1 1 11.5 4.4 M13 2.5 V5 H10.5"),
  "b-organizer.changes": glyph("M2.5 3 H13.5 V13 H2.5 Z M10 3 V13 M4.5 6.5 H7.5 M4.5 9.5 H7.5"),
  "b-organizer.repo": glyph("M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11")
};
function apply(ctx) {
  const slots = ctx.get("slots");
  if (slots === void 0) return;
  runtime.locale = ctx.get("locale");
  runtime.contextMenus = ctx.get("contextMenus");
  runtime.get = (service) => {
    try {
      return ctx[service] ?? ctx.get(service);
    } catch {
      return void 0;
    }
  };
  ctx.effect(() => {
    const tag = document.createElement("style");
    tag.dataset.plugin = PACKAGE;
    tag.textContent = "\n/* B-dsh Workspace Organizer — styles for the pieces it adds.\r\n   Every class starts with `bwo-`; colours come only from DSH theme tokens. */\r\n\r\n/* ---- Section fold ------------------------------------------------- */\r\n.bwo-sectionFold {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 4px;\r\n  border: none;\r\n  background: transparent;\r\n  padding: 0 4px 0 0;\r\n  margin: 0;\r\n  font: inherit;\r\n  color: inherit;\r\n  cursor: pointer;\r\n  border-radius: var(--dsw-radius-sm);\r\n}\r\n.bwo-sectionFold > span {\r\n  overflow: hidden;\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\r\n}\r\n.bwo-sectionFold:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }\r\n@media (hover: hover) {\r\n  .bwo-sectionFold:hover { color: var(--dsw-alias-label-secondary); }\r\n}\r\n.bwo-sectionArrow {\r\n  flex: none;\r\n  width: 10px;\r\n  height: 10px;\r\n  transition: transform 150ms ease-in-out;\r\n}\r\n.bwo-sectionArrowOpen { transform: rotate(90deg); }\r\n\r\n/* ---- Git chip ----------------------------------------------------- */\r\n.bwo-badge {\r\n  flex: none;\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 5px;\r\n  height: 18px;\r\n  padding: 0 5px;\r\n  margin-inline-start: 2px;\r\n  border: none;\r\n  border-radius: 9px;\r\n  background: transparent;\r\n  font: inherit;\r\n  font-size: 11px;\r\n  line-height: 18px;\r\n  font-variant-numeric: tabular-nums;\r\n  cursor: pointer;\r\n  color: var(--dsw-alias-label-secondary);\r\n}\r\n.bwo-badgeStatic { cursor: default; }\r\n.bwo-badge:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 0; }\r\n@media (hover: hover) {\r\n  .bwo-badge:not(.bwo-badgeStatic):hover {\r\n    background: var(--dsw-alias-bg-layer-2);\r\n  }\r\n}\r\n.bwo-token { display: inline-flex; align-items: center; gap: 1px; }\r\n.bwo-count { opacity: 0.7; }\r\n\r\n.bwo-tone-ok { color: var(--dsw-alias-state-success-primary); }\r\n.bwo-tone-info { color: var(--dsw-alias-brand-primary); }\r\n.bwo-tone-warn { color: var(--dsw-alias-state-warn-primary); }\r\n.bwo-tone-bad { color: var(--dsw-alias-state-error-primary); }\r\n.bwo-tone-quiet { color: var(--dsw-alias-label-secondary); }\r\n/* An all-clear chip stays quiet until you look for it. */\r\n.bwo-tone-ok.bwo-badge { opacity: 0.75; }\r\n\r\n.bwo-spin { animation: bwo-spin 0.9s linear infinite; }\r\n@keyframes bwo-spin { to { transform: rotate(360deg); } }\r\n@media (prefers-reduced-motion: reduce) { .bwo-spin { animation: none; } }\r\n\r\n/* ---- Folder rows -------------------------------------------------- */\r\n.bwo-folderIcon { color: var(--dsw-alias-label-secondary); }\r\n.bwo-folderTitle { font-weight: 500; }\r\n.bwo-folderCount {\r\n  flex: none;\r\n  font-size: 11px;\r\n  color: var(--dsw-alias-label-secondary);\r\n  font-variant-numeric: tabular-nums;\r\n}\r\n.bwo-dropTarget {\r\n  background-color: var(--dsw-alias-bg-layer-2);\r\n  box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary);\r\n}\r\n\r\n/* ---- Dialogs ------------------------------------------------------ */\r\n.bwo-input {\r\n  width: 100%;\r\n  box-sizing: border-box;\r\n  padding: 8px 10px;\r\n  border: 1px solid var(--dsw-alias-border-l2);\r\n  border-radius: var(--dsw-radius-md);\r\n  background: var(--dsw-alias-bg-base);\r\n  color: var(--dsw-alias-label-primary);\r\n  font: inherit;\r\n  font-size: 14px;\r\n  line-height: 20px;\r\n}\r\n.bwo-input:focus { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -1px; }\r\n.bwo-textarea { resize: vertical; min-height: 64px; }\r\n.bwo-commit { display: flex; flex-direction: column; gap: 10px; }\r\n.bwo-files {\r\n  list-style: none;\r\n  margin: 0;\r\n  padding: 6px 8px;\r\n  max-height: 180px;\r\n  overflow: auto;\r\n  border: 1px solid var(--dsw-alias-border-l1);\r\n  border-radius: var(--dsw-radius-md);\r\n  background: var(--dsw-alias-bg-layer-1);\r\n  font-size: 12px;\r\n  line-height: 20px;\r\n}\r\n.bwo-file { display: flex; gap: 8px; min-width: 0; }\r\n.bwo-fileKind {\r\n  flex: none;\r\n  width: 14px;\r\n  text-align: center;\r\n  font-weight: 600;\r\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\r\n}\r\n.bwo-kind-modified, .bwo-kind-renamed { color: var(--dsw-alias-state-warn-primary); }\r\n.bwo-kind-added, .bwo-kind-untracked { color: var(--dsw-alias-state-success-primary); }\r\n.bwo-kind-deleted, .bwo-kind-conflict { color: var(--dsw-alias-state-error-primary); }\r\n.bwo-filePath {\r\n  min-width: 0;\r\n  overflow: hidden;\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\r\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\r\n}\r\n.bwo-muted { color: var(--dsw-alias-label-secondary); font-size: 13px; }\r\n.bwo-error { color: var(--dsw-alias-state-error-primary); font-size: 13px; }\r\n.bwo-output {\r\n  margin: 0;\r\n  max-height: 320px;\r\n  overflow: auto;\r\n  white-space: pre-wrap;\r\n  word-break: break-word;\r\n  font-size: 12px;\r\n  line-height: 18px;\r\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\r\n  color: var(--dsw-alias-label-primary);\r\n}\r\n.bwo-danger { color: var(--dsw-alias-state-error-primary); }\r\n\r\n/* ---- Menu glyphs -------------------------------------------------- */\r\n.bwo-menuIcon { display: inline-flex; width: 16px; height: 16px; align-items: center; justify-content: center; }\r\n\r\n/* ---- Session header chip ----------------------------------------- */\r\n.bwo-headerChip {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 5px;\r\n  height: 24px;\r\n  padding: 0 7px;\r\n  border: none;\r\n  border-radius: var(--dsw-radius-sm);\r\n  background: transparent;\r\n  color: var(--dsw-alias-label-secondary);\r\n  font: inherit;\r\n  font-size: 12px;\r\n  font-variant-numeric: tabular-nums;\r\n  cursor: pointer;\r\n}\r\n.bwo-headerChip .bwo-token { gap: 2px; }\r\n@media (hover: hover) { .bwo-headerChip:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); } }\r\n.bwo-headerChip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\r\n\r\n/* ---- Right-sidebar Git page -------------------------------------- */\r\n.bwo-panel {\r\n  height: 100%;\r\n  overflow: auto;\r\n  box-sizing: border-box;\r\n  padding: 10px 12px 16px;\r\n  font-size: 13px;\r\n  line-height: 20px;\r\n  color: var(--dsw-alias-label-primary);\r\n}\r\n.bwo-pPath {\r\n  font-size: 12px;\r\n  color: var(--dsw-alias-label-secondary);\r\n  overflow: hidden;\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\r\n  direction: rtl;\r\n  text-align: left;\r\n  margin-bottom: 8px;\r\n}\r\n.bwo-pTabs { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }\r\n.bwo-pTab {\r\n  display: inline-flex; align-items: center; gap: 4px;\r\n  height: 26px; padding: 0 8px;\r\n  border: 1px solid var(--dsw-alias-border-l1);\r\n  border-radius: var(--dsw-radius-md);\r\n  background: transparent;\r\n  color: var(--dsw-alias-label-secondary);\r\n  font: inherit; font-size: 12px; cursor: pointer;\r\n}\r\n.bwo-pTabOn { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); }\r\n.bwo-pTab .bwo-badge { padding: 0; height: auto; }\r\n.bwo-pRepo { display: flex; flex-direction: column; gap: 8px; }\r\n.bwo-pRepoHead {\r\n  display: flex; flex-direction: column; gap: 6px;\r\n  padding: 10px;\r\n  border: 1px solid var(--dsw-alias-border-l1);\r\n  border-radius: var(--dsw-radius-md);\r\n  background: var(--dsw-alias-bg-layer-1);\r\n}\r\n.bwo-pRepoTitle { display: flex; align-items: center; gap: 8px; min-width: 0; }\r\n.bwo-pRepoName { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.bwo-pBranch {\r\n  flex: none;\r\n  font-size: 11px; line-height: 18px; padding: 0 6px;\r\n  border-radius: 9px;\r\n  background: var(--dsw-alias-bg-layer-2);\r\n  color: var(--dsw-alias-label-secondary);\r\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\r\n}\r\n.bwo-pStatus { color: var(--dsw-alias-label-secondary); font-size: 12px; }\r\n.bwo-pActions { display: flex; flex-wrap: wrap; gap: 6px; }\r\n.bwo-pBtn {\r\n  height: 28px; padding: 0 10px;\r\n  border: 1px solid var(--dsw-alias-border-l2);\r\n  border-radius: var(--dsw-radius-md);\r\n  background: var(--dsw-alias-bg-base);\r\n  color: var(--dsw-alias-label-primary);\r\n  font: inherit; font-size: 12px; cursor: pointer;\r\n}\r\n.bwo-pBtn:disabled { opacity: 0.45; cursor: default; }\r\n.bwo-pBtnPrimary:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\r\n.bwo-pBtnQuiet { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }\r\n@media (hover: hover) { .bwo-pBtn:not(:disabled):hover { background: var(--dsw-alias-bg-layer-2); } }\r\n.bwo-pBtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }\r\n.bwo-pEmpty { color: var(--dsw-alias-label-secondary); padding: 8px 2px; }\r\n.bwo-pGroupHead {\r\n  font-size: 11px; font-weight: 600; letter-spacing: 0.02em; text-transform: uppercase;\r\n  color: var(--dsw-alias-label-secondary);\r\n  padding: 6px 2px 2px;\r\n}\r\n.bwo-pGroupCount { font-weight: 400; margin-left: 4px; }\r\n.bwo-pFiles { list-style: none; margin: 0; padding: 0; }\r\n.bwo-pFileRow { display: flex; align-items: center; border-radius: var(--dsw-radius-sm); }\r\n@media (hover: hover) { .bwo-pFileRow:hover { background: var(--dsw-alias-bg-layer-2); } }\r\n.bwo-pFileRowOpen { background: var(--dsw-alias-bg-layer-1); }\r\n.bwo-pFileMain {\r\n  flex: 1; min-width: 0;\r\n  display: flex; align-items: baseline; gap: 6px;\r\n  height: 26px; padding: 0 4px;\r\n  border: none; background: transparent; color: inherit;\r\n  font: inherit; font-size: 13px; text-align: left; cursor: pointer;\r\n}\r\n.bwo-pFileMain:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\r\n.bwo-pFileName { flex: none; max-width: 60%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.bwo-pFileDir { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: var(--dsw-alias-label-secondary); }\r\n.bwo-pIcon {\r\n  flex: none; width: 24px; height: 24px;\r\n  display: inline-flex; align-items: center; justify-content: center;\r\n  border: none; border-radius: var(--dsw-radius-sm); background: transparent;\r\n  color: var(--dsw-alias-label-secondary); cursor: pointer;\r\n}\r\n@media (hover: hover) { .bwo-pIcon:hover { color: var(--dsw-alias-label-primary); } }\r\n.bwo-diff {\r\n  margin: 2px 0 8px 22px;\r\n  border: 1px solid var(--dsw-alias-border-l1);\r\n  border-radius: var(--dsw-radius-sm);\r\n  overflow: auto;\r\n  max-height: 360px;\r\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\r\n  font-size: 11.5px;\r\n  line-height: 17px;\r\n}\r\n.bwo-diffLine { white-space: pre; padding: 0 8px; min-width: max-content; }\r\n.bwo-diffAdd { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }\r\n.bwo-diffDel { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent); }\r\n.bwo-diffHunk { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-1); }\r\n.bwo-diffNote { margin: 2px 0 8px 22px; font-size: 12px; color: var(--dsw-alias-label-secondary); }\r\n.bwo-pFoot { font-size: 11px; color: var(--dsw-alias-label-secondary); padding-top: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n\r\n/* ---- \"This computer vs GitHub\" ------------------------------------\r\n   blue = GitHub (online, read-only here)   amber = this computer (local)\r\n   green / red = lines added / removed, going from old to new            */\r\n.bwo-sideOnlineText { color: var(--dsw-alias-brand-primary); }\r\n.bwo-sideLocalText { color: var(--dsw-alias-state-warn-primary); }\r\n.bwo-sideBothText { color: var(--dsw-alias-label-primary); }\r\n.bwo-sideTag {\r\n  display: inline-block; flex: none;\r\n  font-size: 11px; line-height: 18px; font-weight: 600; padding: 0 7px; border-radius: 9px;\r\n}\r\n.bwo-sideOnline { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); }\r\n.bwo-sideLocal { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); }\r\n\r\n.bwo-pointed {\r\n  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;\r\n  margin-bottom: 8px; padding: 6px 8px; font-size: 12px;\r\n  border: 1px solid var(--dsw-alias-brand-primary); border-radius: var(--dsw-radius-md);\r\n  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);\r\n}\r\n\r\n.bwo-cmp { display: flex; flex-direction: column; gap: 8px; min-width: 0; }\r\n.bwo-cmpTop { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }\r\n.bwo-seg { display: inline-flex; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); overflow: hidden; max-width: 100%; }\r\n.bwo-segBtn {\r\n  height: 26px; padding: 0 9px; border: none; border-inline-start: 1px solid var(--dsw-alias-border-l1);\r\n  background: transparent; color: var(--dsw-alias-label-secondary);\r\n  font: inherit; font-size: 12px; cursor: pointer; white-space: nowrap;\r\n}\r\n.bwo-segBtn:first-child { border-inline-start: none; }\r\n.bwo-segOn { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }\r\n@media (hover: hover) { .bwo-segBtn:not(.bwo-segOn):hover { background: var(--dsw-alias-bg-layer-1); } }\r\n.bwo-segBtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\r\n\r\n.bwo-banner { display: flex; flex-direction: column; gap: 4px; }\r\n.bwo-bannerRow {\r\n  display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 6px 8px;\r\n  border-radius: var(--dsw-radius-md); border-inline-start: 4px solid; font-size: 12px; line-height: 18px;\r\n}\r\n.bwo-bannerOnline { border-color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); }\r\n.bwo-bannerLocal { border-color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent); }\r\n.bwo-bannerWho { flex: none; font-weight: 700; text-transform: uppercase; font-size: 11px; letter-spacing: 0.03em; min-width: 78px; }\r\n.bwo-bannerOnline .bwo-bannerWho { color: var(--dsw-alias-brand-primary); }\r\n.bwo-bannerLocal .bwo-bannerWho { color: var(--dsw-alias-state-warn-primary); }\r\n.bwo-bannerRef { flex: none; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 600; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.bwo-bannerInfo { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); }\r\n.bwo-bannerDirty { color: var(--dsw-alias-state-warn-primary); font-weight: 600; }\r\n.bwo-bannerCounts { display: flex; gap: 12px; flex-wrap: wrap; font-size: 12px; padding: 0 2px; }\r\n\r\n.bwo-note {\r\n  font-size: 12px; padding: 5px 8px; border-radius: var(--dsw-radius-sm);\r\n  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary);\r\n}\r\n.bwo-noteOnline { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); color: var(--dsw-alias-label-primary); }\r\n.bwo-sumLine { font-size: 13px; }\r\n.bwo-numAdd { color: var(--dsw-alias-state-success-primary); font-variant-numeric: tabular-nums; }\r\n.bwo-numDel { color: var(--dsw-alias-state-error-primary); font-variant-numeric: tabular-nums; }\r\n.bwo-num { color: var(--dsw-alias-label-secondary); font-size: 11px; }\r\n.bwo-filters { display: flex; }\r\n.bwo-treeBar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }\r\n.bwo-search {\r\n  flex: 1; min-width: 90px; height: 26px; box-sizing: border-box; padding: 0 8px;\r\n  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md);\r\n  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px;\r\n}\r\n.bwo-search:focus { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -1px; }\r\n.bwo-check { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--dsw-alias-label-secondary); cursor: pointer; }\r\n.bwo-check input { margin: 0; }\r\n.bwo-keyLine { font-size: 11px; color: var(--dsw-alias-label-secondary); }\r\n\r\n/* tree */\r\n.bwo-tree {\r\n  list-style: none; margin: 0; padding: 2px;\r\n  max-height: 36vh; overflow: auto;\r\n  border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-md);\r\n}\r\n.bwo-tRow { display: flex; align-items: center; border-radius: var(--dsw-radius-sm); }\r\n@media (hover: hover) { .bwo-tRow:hover { background: var(--dsw-alias-bg-layer-2); } }\r\n.bwo-tRowOn, .bwo-tRowOn:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); }\r\n.bwo-tQuiet .bwo-tName { color: var(--dsw-alias-label-secondary); }\r\n.bwo-tMain {\r\n  flex: 1; min-width: 0; display: flex; align-items: center; gap: 5px; height: 24px; padding-inline-end: 4px;\r\n  border: none; background: transparent; color: inherit; font: inherit; font-size: 12.5px; text-align: left; cursor: pointer;\r\n}\r\n.bwo-tMain:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\r\n.bwo-chev { flex: none; width: 10px; height: 10px; transition: transform 120ms ease-in-out; color: var(--dsw-alias-label-secondary); }\r\n.bwo-chevOpen { transform: rotate(90deg); }\r\n.bwo-folderGlyph { flex: none; width: 14px; text-align: center; font-size: 9px; color: var(--dsw-alias-label-secondary); }\r\n.bwo-st {\r\n  flex: none; width: 14px; height: 14px; line-height: 14px; text-align: center; border-radius: 3px;\r\n  font-size: 10px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\r\n}\r\n.bwo-st-A { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 16%, transparent); }\r\n.bwo-st-M { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); }\r\n.bwo-st-D { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent); }\r\n.bwo-st-none { background: transparent; }\r\n.bwo-tName { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.bwo-tDir { font-weight: 500; }\r\n.bwo-tCounts { margin-inline-start: auto; flex: none; display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-variant-numeric: tabular-nums; }\r\n.bwo-dirtyDot { color: var(--dsw-alias-state-warn-primary); font-size: 9px; }\r\n.bwo-tOpen { flex: none; display: none; }\r\n@media (hover: hover) { .bwo-tRow:hover .bwo-tOpen { display: inline-flex; } }\r\n.bwo-tRow:focus-within .bwo-tOpen { display: inline-flex; }\r\n\r\n/* open-in menu */\r\n.bwo-openIn { display: inline-flex; }\r\n.bwo-menu {\r\n  position: fixed; z-index: 2000; min-width: 180px; padding: 4px;\r\n  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md);\r\n  background: var(--dsw-alias-bg-base); box-shadow: 0 6px 24px rgba(0, 0, 0, 0.22);\r\n  display: flex; flex-direction: column;\r\n}\r\n.bwo-menuHead { padding: 4px 8px; font-size: 11px; color: var(--dsw-alias-label-secondary); }\r\n.bwo-menuItem {\r\n  text-align: left; height: 28px; padding: 0 8px; border: none; border-radius: var(--dsw-radius-sm);\r\n  background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; cursor: pointer;\r\n}\r\n@media (hover: hover) { .bwo-menuItem:hover { background: var(--dsw-alias-bg-layer-2); } }\r\n.bwo-menuItem:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\r\n\r\n/* file inspector */\r\n.bwo-inspect { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding-top: 4px; border-top: 2px solid var(--dsw-alias-border-l1); }\r\n.bwo-inspectHead { display: flex; align-items: center; gap: 6px; }\r\n.bwo-inspectName { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.bwo-inspectBtns { flex: none; display: inline-flex; gap: 2px; }\r\n.bwo-inspectBar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }\r\n.bwo-legend { display: flex; flex-direction: column; gap: 2px; font-size: 12px; }\r\n.bwo-legendOld, .bwo-legendNew { padding: 1px 8px; border-radius: var(--dsw-radius-sm); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.bwo-legendOld { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }\r\n.bwo-legendNew { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }\r\n.bwo-legendOld b { color: var(--dsw-alias-state-error-primary); }\r\n.bwo-legendNew b { color: var(--dsw-alias-state-success-primary); }\r\n.bwo-viewing {\r\n  display: flex; align-items: center; gap: 8px; padding: 5px 8px; font-size: 12px; border-radius: var(--dsw-radius-sm); border-inline-start: 4px solid;\r\n}\r\n.bwo-viewingOnline { border-color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); }\r\n.bwo-viewingLocal { border-color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 11%, transparent); }\r\n\r\n/* diff tables */\r\n.bwo-dTable {\r\n  border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm);\r\n  overflow: auto; max-height: 55vh;\r\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; line-height: 17px;\r\n}\r\n.bwo-dRow { display: flex; min-width: max-content; }\r\n.bwo-dNo {\r\n  flex: none; width: 38px; padding: 0 5px; text-align: right; user-select: none;\r\n  color: var(--dsw-alias-label-secondary); opacity: 0.8; font-variant-numeric: tabular-nums;\r\n}\r\n.bwo-dSign { flex: none; width: 14px; text-align: center; user-select: none; font-weight: 700; }\r\n.bwo-dText { white-space: pre; padding-inline-end: 8px; }\r\n.bwo-dAdd { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 15%, transparent); }\r\n.bwo-dDel { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 15%, transparent); }\r\n.bwo-dAdd .bwo-dSign { color: var(--dsw-alias-state-success-primary); }\r\n.bwo-dDel .bwo-dSign { color: var(--dsw-alias-state-error-primary); }\r\n.bwo-dAdd .bwo-dNo { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }\r\n.bwo-dDel .bwo-dNo { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }\r\n.bwo-markAdd { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 42%, transparent); color: inherit; border-radius: 2px; }\r\n.bwo-markDel { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 42%, transparent); color: inherit; border-radius: 2px; }\r\n.bwo-dHunk { min-width: max-content; padding: 1px 8px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-1); }\r\n.bwo-dSplit .bwo-dPair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }\r\n.bwo-dSplit .bwo-dHunk { min-width: 0; }\r\n.bwo-dHalf { display: flex; min-width: 0; border-inline-start: 1px solid var(--dsw-alias-border-l1); }\r\n.bwo-dHalf:first-child { border-inline-start: none; }\r\n.bwo-dSplit .bwo-dText { white-space: pre-wrap; word-break: break-all; min-width: 0; flex: 1; }\r\n.bwo-dEmpty { background: var(--dsw-alias-bg-layer-1); }\r\n.bwo-cmpLoading { padding: 12px 2px; }\r\n\r\n/* foldable sections */\r\n.bwo-foldHead {\r\n  display: flex; align-items: center; gap: 6px; width: 100%; box-sizing: border-box; min-height: 28px; padding: 2px 6px;\r\n  border: none; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1);\r\n  color: inherit; font: inherit; font-size: 13px; text-align: left; cursor: pointer;\r\n}\r\n.bwo-foldHead:disabled { cursor: default; background: transparent; padding-inline-start: 2px; }\r\n@media (hover: hover) { .bwo-foldHead:not(:disabled):hover { background: var(--dsw-alias-bg-layer-2); } }\r\n.bwo-foldHead:focus-visible, .bwo-inspectToggle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\r\n.bwo-foldTitle { flex: 1; min-width: 0; }\r\n.bwo-foldHint { flex: none; font-size: 11px; color: var(--dsw-alias-label-secondary); }\r\n.bwo-inspectToggle {\r\n  flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px; min-height: 28px; padding: 2px 6px;\r\n  border: none; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1);\r\n  color: inherit; font: inherit; text-align: left; cursor: pointer;\r\n}\r\n@media (hover: hover) { .bwo-inspectToggle:hover { background: var(--dsw-alias-bg-layer-2); } }\r\n\r\n/* ---- GitHub = white card, light-grey stripe -------------------------\r\n   Always a white card with dark text (in every theme), edged by a light-grey\r\n   stripe. This computer stays amber. */\r\n.bwo-sideOnlineText { color: var(--dsw-alias-label-primary); font-weight: 600; }\r\n.bwo-sideOnline { background: #ffffff; color: #1f2328; box-shadow: inset 0 0 0 1px #d0d7de; }\r\n.bwo-bannerOnline,\r\n.bwo-viewingOnline,\r\n.bwo-noteOnline {\r\n  background: #ffffff;\r\n  color: #1f2328;\r\n  border-color: #d0d7de;\r\n  border-inline-start: 4px solid #d0d7de;\r\n  box-shadow: inset 0 0 0 1px #eaeef2;\r\n}\r\n.bwo-bannerOnline .bwo-bannerWho,\r\n.bwo-bannerOnline .bwo-bannerRef,\r\n.bwo-viewingOnline span { color: #1f2328; }\r\n.bwo-bannerOnline .bwo-bannerInfo { color: #57606a; }\r\n";
    document.head.appendChild(tag);
    return () => {
      tag.remove();
    };
  }, "b-organizer: styles");
  const locale = runtime.locale;
  if (locale !== void 0) {
    ctx.effect(() => {
      const offs = [locale.register(NS, "en", en), locale.register(NS, "zh", zh)];
      return () => {
        for (const off of offs) off();
      };
    }, "b-organizer: locale");
    ctx.effect(followLocale, "b-organizer: follow language");
  }
  ctx.effect(() => startPolling(), "b-organizer: git polling");
  const menus = ctx.get("contextMenus");
  if (menus !== void 0) ctx.effect(() => registerMenus(menus), "b-organizer: menus");
  try {
    slots.inject("contextMenu.icon", function* () {
      for (const [key, Icon] of Object.entries(ICONS)) yield slots.register({ name: "contextMenu.icon", key }, Icon);
    });
  } catch (error) {
    console.warn("[b-dsh-workspace-organizer] menu icon seat unavailable", error);
  }
  try {
    slots.inject("shell.overlay", () => slots.register({ name: "shell.overlay", id: "b-organizer.dialogs" }, OrganizerDialogs));
  } catch (error) {
    console.warn("[b-dsh-workspace-organizer] overlay seat unavailable", error);
  }
  const tabs = runtime.get("sidebarRightTabs");
  if (tabs !== void 0) {
    ctx.effect(() => tabs.register({
      id: PANEL_ID,
      kind: PANEL_KIND,
      priority: "extension",
      title: () => tr("panel.title"),
      guide: [{ id: "changes", order: 35, title: () => tr("panel.title"), description: () => tr("panel.guide"), icon: GitGuideArt }]
    }), "b-organizer: git page type");
    try {
      slots.inject("sidebar.right.pane.tab", () => slots.register({ name: "sidebar.right.pane.tab", key: PANEL_ID }, GitPanelBody));
    } catch (error) {
      console.warn("[b-dsh-workspace-organizer] right sidebar seat unavailable", error);
    }
  }
  try {
    slots.inject("conversation.session.header.utilities", () => slots.register(
      { name: "conversation.session.header.utilities", id: "b-organizer.git-chip", order: 40 },
      SessionGitChip
    ));
  } catch (error) {
    console.warn("[b-dsh-workspace-organizer] session header seat unavailable", error);
  }
}

return module.exports}});
