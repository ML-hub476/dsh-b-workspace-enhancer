/* @ml-hub476/b-dsh-workspace-enhancer — built by build.mjs from src/. Do not edit by hand. */
window.__ModuleLoader__.load({id:"@ml-hub476/b-dsh-workspace-enhancer",factory:require=>{var module={exports:{}};var exports=module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all2) => {
  for (var name2 in all2)
    __defProp(target, name2, { get: all2[name2], enumerable: true });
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
var import_react12 = require("react");

// src/browser/client/rows/WorkspaceBrowser.tsx
var import_react7 = require("react");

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

// src/browser/client/rows/WorkspaceDialogs.tsx
var import_react = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");

// src/browser/client/rows/WorkspaceBrowser.module.css
var WorkspaceBrowser_default = {
  root: "WorkspaceBrowser_root",
  rail: "WorkspaceBrowser_rail",
  searchExpanded: "WorkspaceBrowser_searchExpanded",
  iconButton: "WorkspaceBrowser_iconButton",
  searchButton: "WorkspaceBrowser_searchButton",
  clearButton: "WorkspaceBrowser_clearButton",
  viewOptionsMenu: "WorkspaceBrowser_viewOptionsMenu",
  sectionHeader: "WorkspaceBrowser_sectionHeader",
  searchSpacingMotion: "WorkspaceBrowser_searchSpacingMotion",
  sectionLabel: "WorkspaceBrowser_sectionLabel",
  sectionLabelHidden: "WorkspaceBrowser_sectionLabelHidden",
  searchSlot: "WorkspaceBrowser_searchSlot",
  searchSlotExpanded: "WorkspaceBrowser_searchSlotExpanded",
  headerActions: "WorkspaceBrowser_headerActions",
  headerActionsHidden: "WorkspaceBrowser_headerActionsHidden",
  search: "WorkspaceBrowser_search",
  wide: "WorkspaceBrowser_wide",
  searchInput: "WorkspaceBrowser_searchInput",
  listArea: "WorkspaceBrowser_listArea",
  treeBody: "WorkspaceBrowser_treeBody",
  "wide-in": "WorkspaceBrowser_wide-in",
  list: "WorkspaceBrowser_list",
  flatList: "WorkspaceBrowser_flatList",
  searchTree: "WorkspaceBrowser_searchTree",
  groupSection: "WorkspaceBrowser_groupSection",
  searchStatus: "WorkspaceBrowser_searchStatus",
  skeletonRow: "WorkspaceBrowser_skeletonRow",
  skeletonDot: "WorkspaceBrowser_skeletonDot",
  skeletonBars: "WorkspaceBrowser_skeletonBars",
  skeletonBar: "WorkspaceBrowser_skeletonBar",
  "search-skeleton": "WorkspaceBrowser_search-skeleton",
  skeletonBarWide: "WorkspaceBrowser_skeletonBarWide",
  listTopDropIndicator: "WorkspaceBrowser_listTopDropIndicator",
  workspaceDropBefore: "WorkspaceBrowser_workspaceDropBefore",
  workspaceDropAfter: "WorkspaceBrowser_workspaceDropAfter",
  listTopDropActive: "WorkspaceBrowser_listTopDropActive",
  sessionOverflowButton: "WorkspaceBrowser_sessionOverflowButton",
  empty: "WorkspaceBrowser_empty",
  emptyState: "WorkspaceBrowser_emptyState",
  emptyAction: "WorkspaceBrowser_emptyAction",
  renameInput: "WorkspaceBrowser_renameInput",
  renameError: "WorkspaceBrowser_renameError",
  deleteAction: "WorkspaceBrowser_deleteAction",
  deleteStatus: "WorkspaceBrowser_deleteStatus",
  archiveActivity: "WorkspaceBrowser_archiveActivity"
};

// src/browser/client/rows/WorkspaceDialogs.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function WorkspaceDialogs({ request: request2, workspaces, renameWorkspace, deleteWorkspace, settleWorkspaceAction, t }) {
  const composingRef = (0, import_react.useRef)(false);
  const renameTarget = request2.action === "rename" ? request2 : null;
  const [renameDraft, setRenameDraft] = (0, import_react.useState)(request2.displayTitle);
  const [renaming, setRenaming] = (0, import_react.useState)(false);
  const [renameError, setRenameError] = (0, import_react.useState)(null);
  const renameTrimmed = renameDraft.trim();
  const renameDuplicate = renameTarget !== null && renameTrimmed !== "" && workspaces.some((w) => w.workspaceId !== renameTarget.workspaceId && w.title === renameTrimmed);
  const renameBlocked = renaming || renameTrimmed === "" || renameTarget === null || renameTrimmed === renameTarget.storedTitle || renameDuplicate;
  const closeRename = (0, import_react.useCallback)(() => {
    if (renaming) return;
    settleWorkspaceAction();
    setRenameError(null);
  }, [renaming, settleWorkspaceAction]);
  const confirmRename = (0, import_react.useCallback)(() => {
    if (renameBlocked) return;
    setRenaming(true);
    setRenameError(null);
    renameWorkspace(renameTarget.workspaceId, renameTrimmed).then(() => {
      setRenaming(false);
      settleWorkspaceAction();
    }).catch((reason) => {
      setRenaming(false);
      setRenameError(reason instanceof Error ? reason.message : String(reason));
    });
  }, [renameBlocked, renameTarget, renameTrimmed, renameWorkspace, settleWorkspaceAction]);
  const deleteTarget = request2.action === "delete" ? request2 : null;
  const [deleting, setDeleting] = (0, import_react.useState)(false);
  const [deleteCommittedId, setDeleteCommittedId] = (0, import_react.useState)(null);
  const [deleteError, setDeleteError] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    if (deleteCommittedId === null || workspaces.some((workspace) => workspace.workspaceId === deleteCommittedId)) return;
    setDeleting(false);
    setDeleteCommittedId(null);
    settleWorkspaceAction();
  }, [deleteCommittedId, workspaces, settleWorkspaceAction]);
  const closeDelete = (0, import_react.useCallback)(() => {
    if (deleting) return;
    settleWorkspaceAction();
    setDeleteError(null);
  }, [deleting, settleWorkspaceAction]);
  const confirmDelete = (0, import_react.useCallback)(() => {
    if (deleting || deleteTarget === null) return;
    setDeleting(true);
    setDeleteCommittedId(null);
    setDeleteError(null);
    deleteWorkspace(deleteTarget.workspaceId).then(() => {
      setDeleteCommittedId(deleteTarget.workspaceId);
    }).catch((reason) => {
      setDeleting(false);
      setDeleteError(reason instanceof Error ? reason.message : String(reason));
    });
  }, [deleteTarget, deleteWorkspace, deleting]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      import_dsh_client_ui_primitives.Modal,
      {
        open: renameTarget !== null,
        onClose: closeRename,
        closeLabel: t("close"),
        title: t("rename.workspace.title"),
        footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Button, { variant: "outline", disabled: renaming, onClick: closeRename, children: t("cancel") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Button, { variant: "primary", disabled: renameBlocked, onClick: confirmRename, children: t("rename") })
        ] }),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: WorkspaceBrowser_default.renameInput,
              value: renameDraft,
              "aria-label": t("field.workspaceName"),
              "data-modal-autofocus": true,
              disabled: renaming,
              onFocus: (e) => {
                e.target.select();
              },
              onChange: (e) => {
                setRenameDraft(e.target.value);
                setRenameError(null);
              },
              onCompositionStart: () => {
                composingRef.current = true;
              },
              onCompositionEnd: () => {
                composingRef.current = false;
              },
              onKeyDown: (e) => {
                if (e.key === "Enter" && !composingRef.current) {
                  e.preventDefault();
                  confirmRename();
                }
              }
            }
          ),
          renameDuplicate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: WorkspaceBrowser_default.renameError, role: "alert", children: t("conflict.named", { name: renameTrimmed }) }),
          renameError !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: WorkspaceBrowser_default.renameError, role: "alert", children: renameError })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      import_dsh_client_ui_primitives.Modal,
      {
        open: deleteTarget !== null,
        onClose: closeDelete,
        closeLabel: t("close"),
        title: t("delete.workspace"),
        ...deleteTarget === null ? {} : { description: t("delete.desc", { name: deleteTarget.displayTitle }) },
        footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Button, { variant: "outline", disabled: deleting, onClick: closeDelete, children: t("cancel") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            import_dsh_client_ui_primitives.Button,
            {
              variant: "outline",
              className: WorkspaceBrowser_default.deleteAction,
              disabled: deleting,
              onClick: confirmDelete,
              children: t("delete.workspace")
            }
          )
        ] }),
        children: [
          deleting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: WorkspaceBrowser_default.deleteStatus, role: "status", children: t("delete.pending") }),
          deleteError !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: WorkspaceBrowser_default.renameError, role: "alert", children: deleteError })
        ]
      }
    )
  ] });
}

// src/browser/client/rows/WorkspaceBrowser.tsx
var import_dsh_client_ui_primitives5 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/vendor/default-workspace.ts
var DEFAULT_WORKSPACE_DIRECTORY = "default-workspace";
function workspaceDisplayTitle(title, localizedDefault) {
  return title === DEFAULT_WORKSPACE_DIRECTORY ? localizedDefault : title;
}

// src/vendor/session-directories/index.ts
function projectedString(values, key) {
  if (values === void 0)
    return void 0;
  const value = Reflect.get(values, key);
  return typeof value === "string" ? value : void 0;
}
function selectSessionDirectory(state, sessionId) {
  return projectedString(state.projectionsBySession[sessionId]?.values, "workingDirectory") ?? projectedString(state.byId[sessionId]?.projectionValues, "workingDirectory") ?? state.byId[sessionId]?.cwd;
}

// node_modules/fuzzysort/fuzzysort.js
function single(search, target) {
  if (!search || !target) return null;
  let query = getQuery(search);
  if (!isPrepared(target)) target = getPrepared(target);
  if ((query.bitflags & target._bitflags) !== query.bitflags) return null;
  let result = !query.hasSpace && query.lowerCodes.length === 2 ? algorithm2(query, target) : algorithm(query, target);
  return result && materialize(result);
}
function go(search, targets, options) {
  if (targets instanceof SnapshotTargets) return goSnapshot(search, targets, options);
  let key = options?.key;
  let keys = !key && options?.keys;
  let firstTarget = targets[0];
  if (!key && !keys && typeof firstTarget === "object" && firstTarget !== null && !isPrepared(firstTarget)) {
    throw new Error("fuzzysort: key or keys is required when searching object targets");
  }
  if (!search) return all(targets, options);
  let query = getQuery(search);
  if (keys) return goKeys(query, targets, options);
  let searchBitflags = query.bitflags;
  let twoChar = !query.hasSpace && query.lowerCodes.length === 2;
  let threshold = denormalizeScore(options?.threshold ?? 0.5);
  let limit = getLimit(options);
  let scoreFn = options?.scoreFn;
  let resultCount = 0;
  let limited = 0;
  let getter = key && makeGetter(key);
  for (let i = 0; i < targets.length; i++) {
    let obj = targets[i];
    let target = key ? getter === null ? obj[key] : getter(obj) : obj;
    if (!target) continue;
    if (!isPrepared(target)) target = getPrepared(target);
    if ((searchBitflags & target._bitflags) !== searchBitflags) continue;
    let result = twoChar ? algorithm2(query, target) : algorithm(query, target);
    if (result === null) continue;
    let resultScore = result._score;
    if (scoreFn) {
      result = materialize(result, key ? obj : void 0);
      resultScore = scoreFn(result);
      if (!resultScore) continue;
      result._score = resultScore = denormalizeScore(resultScore);
    }
    if (resultScore < threshold) continue;
    let room = resultCount < limit;
    if (room) resultCount++;
    else {
      limited++;
      if (resultScore <= heap.peek()._score) continue;
    }
    if (!scoreFn) result = materialize(result, key ? obj : void 0);
    room ? heap.add(result) : heap.replaceTop(result);
  }
  return finishResults(resultCount, limited);
}
function highlight(result, open = "<b>", close = "</b>", threshold = 0.5) {
  let callback = typeof open === "function" ? open : null;
  let target = result.target;
  if (result._bestKeyScore !== void 0 && normalizeScore(result._score) < normalizeScore(result._bestKeyScore) * threshold) return callback ? [target] : target;
  let raw = result._indexes;
  let indexes = raw === void 0 ? result.indexes : raw.slice(0, raw.len ?? raw.length).sort((a, b) => a - b);
  if (!indexes.length) return callback ? [target] : target;
  let output = callback ? [] : "";
  let lastIndex = 0;
  let matchI = 0;
  for (let i = 0; i < indexes.length; ) {
    let start = indexes[i++];
    let end = start + 1;
    while (indexes[i] === end) {
      i++;
      end++;
    }
    let before = target.slice(lastIndex, start);
    let match = target.slice(start, end);
    if (callback) output.push(before, callback(match, matchI++));
    else output += before + open + match + close;
    lastIndex = end;
  }
  if (callback) output.push(target.slice(lastIndex));
  else output += target.slice(lastIndex);
  return output;
}
function score(result) {
  let value = result.score;
  return value === void 0 ? normalizeScore(result._score) : value;
}
function remap(mappings) {
  for (let char in mappings) {
    remappings[char] = mappings[char];
    if (char.charCodeAt(0) < 128) customAsciiRemappings = true;
  }
  cleanup();
}
function prepare(target) {
  return prepTarget(target);
}
function snapshot(targets, options) {
  return new SnapshotTargets(targets, options);
}
function cleanup() {
  targetCache.clear();
  searchCache.clear();
  heap.clear();
  simpleMatch = [];
  strictMatch = [];
  seen = [];
  seenAt = [];
  changes = [];
  partials = [];
  spaceScores = [];
  partIndexes = [];
  winnerIndexes = [];
  winnerScores = [];
  winnerKeys = [];
  keyTargets = [];
  keyResults = [];
  candidateBitOffsets = [];
  seenGeneration = 0;
}
function goSnapshotValues(search, snapshot2, options, singleChar) {
  let targets = snapshot2._targets;
  let objects = snapshot2._objects;
  let threshold = denormalizeScore(options?.threshold ?? 0.5);
  let limit = getLimit(options);
  let scoreFn = options?.scoreFn;
  let searchLen = search.lowerCodes.length;
  let shortSearch = !search.hasSpace && searchLen <= 3;
  let twoChar = !search.hasSpace && searchLen === 2;
  let rows = snapshot2._candidateRows;
  let rowsLength = snapshot2._candidateLength;
  let matchedRows = snapshot2._rows;
  let matchedCount = 0;
  let resultCount = 0;
  let limited = 0;
  for (let n = 0; n < rowsLength; n++) {
    let i = rows === null ? n : rows[n];
    let target = targets[i];
    if (target === noTarget || (search.bitflags & target._bitflags) !== search.bitflags) continue;
    let targetShort = shortSearch && target.target.length < 65535;
    let cutoff = !scoreFn && threshold === -INF && resultCount >= limit ? heap.peek()._score : -INF;
    let result;
    if (singleChar && targetShort) result = algorithm1(search, target, snapshot2._first, i);
    else if (twoChar && targetShort) {
      let start = snapshot2._offsets[i];
      let end = snapshot2._offsets[i + 1];
      result = algorithm2(search, target, snapshot2._beginnings, start, end, cutoff);
    } else if (twoChar) result = algorithm2(search, target, null, 0, 0, cutoff);
    else if (targetShort) {
      let start = snapshot2._offsets[i];
      let end = snapshot2._offsets[i + 1];
      result = algorithm(search, target, false, false, false, true, snapshot2._beginnings, start, end, cutoff);
    } else result = algorithm(search, target, false, false, false, true, null, 0, 0, cutoff);
    if (result === null) continue;
    matchedRows[matchedCount++] = i;
    if (result === prunedMatch) {
      limited++;
      continue;
    }
    let resultScore = result._score;
    if (scoreFn) {
      result = materialize(result, objects?.[i]);
      resultScore = scoreFn(result);
      if (!resultScore) continue;
      result._score = resultScore = denormalizeScore(resultScore);
    }
    if (resultScore < threshold) continue;
    let room = resultCount < limit;
    if (room) resultCount++;
    else {
      limited++;
      if (resultScore <= heap.peek()._score) continue;
    }
    if (objects && !scoreFn) result = materialize(result, objects[i]);
    room ? heap.add(result) : heap.replaceTop(result);
  }
  snapshot2._matchedRowsLen = matchedCount;
  return finishResults(resultCount, limited, !objects && !scoreFn && materialize);
}
function goSnapshot(search, snapshot2, options) {
  if (options?.key || options?.keys) throw new Error("fuzzysort: key/keys must be provided to snapshot(), not go()");
  snapshot2._finish();
  if (!search) return allSnapshot(snapshot2, options);
  let query = getQuery(search);
  let backtrack = snapshot2._backtrack(query, options);
  if (backtrack) return backtrack;
  snapshot2._beginSearch(query);
  try {
    let results;
    if (snapshot2._mode < 2) {
      let searchLen = query.lowerCodes.length;
      let code = query.lowerCodes[0];
      let singleChar = searchLen === 1 && code >= 97 && code <= 122;
      results = goSnapshotValues(query, snapshot2, options, singleChar);
    } else results = goKeys(query, snapshot2._objects, options, snapshot2);
    snapshot2._endSearch(query);
    snapshot2._remember(query, results, options);
    return results;
  } catch (error) {
    snapshot2._resetSearch();
    throw error;
  }
}
function goKeys(query, objects, options, snapshot2) {
  let indexed = snapshot2 !== void 0;
  let keys = indexed ? null : options.keys;
  let getters = indexed ? null : keys.map(makeGetter);
  let targets = indexed ? snapshot2._targets : null;
  let keysLength = indexed ? snapshot2._keysLength : keys.length;
  let searchBitflags = query.bitflags;
  let hasSpace = query.hasSpace;
  let spaceCount = query.parts.length;
  let threshold = denormalizeScore(options?.threshold ?? 0.5);
  let limit = getLimit(options);
  let searchLen = query.lowerCodes.length;
  let short = indexed && !hasSpace && searchLen <= 3;
  let twoChar = !hasSpace && searchLen === 2;
  let code = query.lowerCodes[0];
  let singleChar = short && searchLen === 1 && code >= 97 && code <= 122;
  let scoreFn = options?.scoreFn;
  let deferMaterialization = indexed && !scoreFn && (limit !== INF || threshold > -INF);
  let rows = indexed ? snapshot2._candidateRows : null;
  let rowsLength = indexed ? snapshot2._candidateLength : objects.length;
  let matchedRows = indexed ? snapshot2._rows : null;
  let matchedCount = 0;
  let resultCount = 0;
  let limited = 0;
  outer: for (let n = 0; n < rowsLength; n++) {
    let i = rows === null ? n : rows[n];
    let row = i * keysLength;
    if (indexed) {
      if ((searchBitflags & snapshot2._bitflags[i]) !== searchBitflags) continue;
    } else {
      let obj = objects[i];
      let keysBitflags = 0;
      for (let k = 0; k < keysLength; k++) {
        let target = getters[k] === null ? obj[keys[k]] : getters[k](obj);
        if (!target) target = noTarget;
        else if (!isPrepared(target)) target = getPrepared(target);
        keyTargets[k] = target;
        keysBitflags |= target._bitflags;
      }
      if ((searchBitflags & keysBitflags) !== searchBitflags) continue;
    }
    if (hasSpace) for (let s = 0; s < spaceCount; s++) {
      spaceScores[s] = winnerScores[s] = -INF;
      winnerKeys[s] = -1;
    }
    for (let k = 0; k < keysLength; k++) {
      let target = indexed ? targets[row + k] : keyTargets[k];
      if (target === noTarget) {
        keyResults[k] = noTarget;
        continue;
      }
      if (hasSpace && indexed) {
        let possible = false;
        for (let s = 0; s < spaceCount; s++) {
          let partBitflags = query.parts[s].bitflags;
          if ((partBitflags & target._bitflags) === partBitflags) {
            possible = true;
            break;
          }
        }
        if (!possible) {
          keyResults[k] = noTarget;
          continue;
        }
      } else if (!hasSpace && (searchBitflags & target._bitflags) !== searchBitflags) {
        keyResults[k] = noTarget;
        continue;
      }
      let match;
      if (indexed) {
        let valueRow = row + k;
        let targetShort = short && target.target.length < 65535;
        if (singleChar && targetShort) match = algorithm1(query, target, snapshot2._first, valueRow);
        else if (twoChar && targetShort) {
          let start = snapshot2._offsets[valueRow];
          let end = snapshot2._offsets[valueRow + 1];
          match = algorithm2(query, target, snapshot2._beginnings, start, end);
        } else if (twoChar) match = algorithm2(query, target);
        else if (targetShort) {
          let start = snapshot2._offsets[valueRow];
          let end = snapshot2._offsets[valueRow + 1];
          match = algorithm(query, target, false, false, false, true, snapshot2._beginnings, start, end);
        } else match = algorithm(query, target, false, hasSpace);
      } else match = twoChar ? algorithm2(query, target) : algorithm(query, target, false, hasSpace);
      if (match === null) {
        keyResults[k] = noTarget;
        continue;
      }
      keyResults[k] = deferMaterialization ? match : materialize(match);
      if (hasSpace) {
        mergePartScores(spaceCount);
        for (let s = 0; s < spaceCount; s++) {
          let partScore = partials[s];
          if (partScore <= winnerScores[s]) continue;
          winnerScores[s] = partScore;
          winnerKeys[s] = k;
          let source = partIndexes[s];
          let winner = winnerIndexes[s] ||= [];
          winner.length = source.length;
          for (let j = 0; j < source.length; j++) winner[j] = source[j];
        }
      }
    }
    if (hasSpace) {
      for (let s = 0; s < spaceCount; s++) if (winnerKeys[s] !== -1) {
        appendIndexes(keyResults[winnerKeys[s]]._indexes, winnerIndexes[s]);
      }
    }
    let resultScore;
    if (hasSpace) {
      resultScore = 0;
      for (let s = 0; s < spaceCount; s++) {
        let partScore = spaceScores[s];
        if (partScore === -INF) continue outer;
        resultScore += partScore;
      }
    } else {
      resultScore = mergeScores(keyResults, keysLength);
      if (resultScore === -INF) continue;
    }
    if (indexed) matchedRows[matchedCount++] = i;
    let result = deferMaterialization ? null : captureKeysResult(keyResults, keysLength, objects[i], resultScore, hasSpace);
    if (scoreFn) {
      resultScore = scoreFn(result);
      if (!resultScore) continue;
      result._score = resultScore = denormalizeScore(resultScore);
    }
    if (resultScore < threshold) continue;
    let room = resultCount < limit;
    if (room) resultCount++;
    else {
      limited++;
      if (resultScore <= heap.peek()._score) continue;
    }
    if (result === null) result = captureKeysResult(keyResults, keysLength, objects[i], resultScore, hasSpace);
    room ? heap.add(result) : heap.replaceTop(result);
  }
  if (indexed) snapshot2._matchedRowsLen = matchedCount;
  return finishResults(resultCount, limited, deferMaterialization && materializeKeys);
}
function allSnapshot(snapshot2, options) {
  let results = [];
  let targets = snapshot2._targets;
  let objects = snapshot2._objects;
  let keysLength = snapshot2._keysLength;
  let total = keysLength === void 0 ? targets.length : objects.length;
  results.total = total;
  let limit = getLimit(options);
  for (let i = 0, length = Math.min(total, limit); i < length; i++) {
    if (keysLength === void 0) {
      results.push(newResult(targets[i].target, -INF, objects?.[i]));
      continue;
    }
    let row = i * keysLength;
    for (let k = 0; k < keysLength; k++) {
      let target = targets[row + k];
      keyResults[k] = target === noTarget ? noTarget : newResult(target.target, -INF);
    }
    results.push(captureKeysResult(keyResults, keysLength, objects[i], -INF));
  }
  return results;
}
function all(targets, options) {
  let results = [];
  results.total = targets.length;
  let limit = getLimit(options);
  let key = options?.key;
  let keys = !key && options?.keys;
  if (keys) {
    let getters = keys.map(makeGetter);
    for (let obj of targets) {
      for (let k = keys.length - 1; k >= 0; k--) {
        let target = getters[k] === null ? obj[keys[k]] : getters[k](obj);
        if (!target) keyResults[k] = noTarget;
        else {
          if (!isPrepared(target)) target = getPrepared(target);
          target._score = -INF;
          target._indexes.len = 0;
          keyResults[k] = target;
        }
      }
      results.push(captureKeysResult(keyResults, keys.length, obj, -INF));
      if (results.length >= limit) break;
    }
    return results;
  }
  let getter = key && makeGetter(key);
  for (let obj of targets) {
    let target = key ? getter === null ? obj[key] : getter(obj) : obj;
    if (target == null) continue;
    if (!isPrepared(target)) target = getPrepared(target);
    if (key) target = newResult(target.target, -INF, obj);
    else {
      target._score = -INF;
      target._indexes.len = 0;
    }
    results.push(target);
    if (results.length >= limit) break;
  }
  return results;
}
function finishResults(length, limited, transform) {
  if (!length) return noResults;
  let results = new Array(length);
  for (let i = length - 1; i >= 0; i--) {
    let result = heap.poll();
    if (transform) result = transform(result);
    if (result instanceof KeysResult && !result._partWinners) markBestKeyScore(result);
    results[i] = result;
  }
  results.total = length + limited;
  return results;
}
function materializeKeys(result) {
  for (let k = 0; k < result.length; k++) if (result[k] !== noTarget) result[k] = materialize(result[k]);
  return result;
}
function algorithm1(search, target, firstTable, row) {
  let matchI = target._targetLower.indexOf(search._lower);
  if (matchI === -1) return null;
  let beginning = firstTable[row * 26 + search.lowerCodes[0] - 97];
  let strict = beginning !== 0;
  if (strict) matchI = beginning - 1;
  let score2 = matchI === 0 ? 0 : -matchI * matchI * 0.2;
  if (!strict) score2 *= 1e3;
  else if (target._beginningsLen > 24) score2 *= (target._beginningsLen - 24) * 10;
  target._score = score2 - target._targetLowerCodes.length + 1;
  target._indexes[0] = matchI;
  target._indexes.len = 1;
  return target;
}
function algorithm2(search, target, beginnings = null, start = 0, end = 0, cutoff = -INF) {
  let targetCodes = target._targetLowerCodes;
  let targetLen = targetCodes.length;
  let firstCode = search.lowerCodes[0];
  let secondCode = search.lowerCodes[1];
  let first = 0;
  while (targetCodes[first] !== firstCode) if (++first >= targetLen) return null;
  let second = first + 1;
  while (targetCodes[second] !== secondCode) if (++second >= targetLen) return null;
  if (cutoff !== -INF && scoreCeiling(2, targetLen) <= cutoff) return prunedMatch;
  if (beginnings === null) {
    beginnings = target._beginnings;
    if (beginnings === null) target._beginnings = beginnings = makeBeginnings(target);
    end = beginnings.length;
  }
  let substringI = target._targetLower.indexOf(search._lower, first);
  let substring = substringI !== -1;
  let low = lowerBound(beginnings, start, end, substringI);
  let substringStart = substring && low < end && beginnings[low] === substringI;
  let strict = substringStart && substringI === first;
  if (!strict) {
    let firstBeginning = start;
    while (firstBeginning < end && beginnings[firstBeginning] < first) firstBeginning++;
    for (let backtracks = 0; firstBeginning < end; ) {
      let strictFirst = beginnings[firstBeginning];
      if (targetCodes[strictFirst] !== firstCode) {
        firstBeginning++;
        continue;
      }
      let consecutive = strictFirst + 1;
      if (targetCodes[consecutive] === secondCode) {
        first = strictFirst;
        second = consecutive;
        strict = true;
        break;
      }
      let secondBeginning = firstBeginning + 1;
      while (secondBeginning < end && beginnings[secondBeginning] <= consecutive) secondBeginning++;
      while (secondBeginning < end && targetCodes[beginnings[secondBeginning]] !== secondCode) secondBeginning++;
      if (secondBeginning < end) {
        first = strictFirst;
        second = beginnings[secondBeginning];
        strict = true;
        break;
      }
      if (++backtracks > 200) break;
      firstBeginning++;
    }
  }
  if (substring && !substringStart) {
    while (low < end && beginnings[low] <= substringI) low++;
    for (; low < end; low++) {
      let index = beginnings[low];
      if (targetCodes[index] === firstCode && targetCodes[index + 1] === secondCode) {
        substringI = index;
        substringStart = true;
        break;
      }
    }
  }
  if (substring && (!strict || substringStart)) {
    first = substringI;
    second = substringI + 1;
  }
  let resultScore = second - first === 1 ? 0 : first - second * 2 - 11;
  if (first) resultScore -= first * first * 0.2;
  if (!strict) resultScore *= 1e3;
  else if (end - start > 24) resultScore *= (end - start - 24) * 10;
  let lengthPenalty = (targetLen - 2) / 2;
  resultScore -= lengthPenalty;
  if (substring) resultScore /= 5;
  if (substringStart) resultScore /= 5;
  resultScore -= lengthPenalty;
  let substringEnd = substring && second === first + 1 && (second + 1 === targetLen || isBeginning(beginnings, start, end, second + 1));
  target._score = substringEnd ? resultScore + Math.min(4, -resultScore / 2) : resultScore;
  target._indexes[0] = first;
  target._indexes[1] = second;
  target._indexes.len = 2;
  return target;
}
function algorithm(search, target, spaces = false, partial = false, changed = false, singleMatch = true, beginnings = null, start = 0, end = 0, cutoff = -INF) {
  if (!spaces && search.hasSpace) return algorithmSpaces(search, target, partial);
  let searchCodes = search.lowerCodes;
  let targetCodes = target._targetLowerCodes;
  let searchLen = searchCodes.length;
  let targetLen = targetCodes.length;
  let searchCode = searchCodes[0];
  let searchI = 0;
  let targetI = 0;
  for (; ; ) {
    if (searchCode === targetCodes[targetI]) {
      simpleMatch[searchI] = targetI;
      if (++searchI === searchLen) break;
      searchCode = searchCodes[searchI];
    }
    if (++targetI >= targetLen) return null;
  }
  if (cutoff !== -INF && searchLen > 1 && scoreCeiling(searchLen, targetLen) <= cutoff) return prunedMatch;
  if (searchLen === 1 && !changed && singleMatch) {
    let matchI;
    let strict2;
    if (target._singleMatchCode === searchCode) {
      matchI = target._singleMatchIndex;
      strict2 = target._singleMatchStrict;
    } else if (target._nextBeginningIndexes !== null) {
      let next2 = target._nextBeginningIndexes;
      targetI = simpleMatch[0] === 0 ? 0 : next2[simpleMatch[0] - 1];
      while (targetI < targetLen && searchCode !== targetCodes[targetI]) targetI = next2[targetI];
      strict2 = targetI < targetLen;
      matchI = strict2 ? targetI : simpleMatch[0];
    } else {
      prepareSingleMatch(target, searchCode, simpleMatch[0]);
      matchI = target._singleMatchIndex;
      strict2 = target._singleMatchStrict;
    }
    let resultScore = matchI === 0 ? 0 : -matchI * matchI * 0.2;
    if (!strict2) resultScore *= 1e3;
    else if (target._beginningsLen > 24) resultScore *= (target._beginningsLen - 24) * 10;
    target._score = resultScore - (targetLen - 1);
    target._indexes[0] = matchI;
    target._indexes.len = 1;
    return target;
  }
  searchI = 0;
  let strict = false;
  let strictLen = 0;
  let next = target._nextBeginningIndexes;
  if (beginnings === null && next === null) next = target._nextBeginningIndexes = makeNextBeginnings(target);
  let beginningLen = beginnings === null ? changed ? 0 : target._beginningsLen : end - start;
  if (!beginningLen) {
    beginningLen = 1;
    for (let i = next[0]; i < targetLen; i = next[i]) beginningLen++;
    if (!changed) target._beginningsLen = beginningLen;
  }
  let substringI = searchLen <= 1 ? -1 : target._targetLower.indexOf(search._lower, simpleMatch[0]);
  let isSubstring = substringI !== -1;
  let substringStart = isSubstring && (substringI === 0 || (beginnings ? isBeginning(beginnings, start, end, substringI) : next[substringI - 1] === substringI));
  if (substringStart && substringI === simpleMatch[0]) strict = true;
  else {
    targetI = simpleMatch[0] === 0 ? 0 : beginnings ? nextBeginning(beginnings, start, end, simpleMatch[0] - 1, targetLen) : next[simpleMatch[0] - 1];
    let backtracks = 0;
    if (targetI !== targetLen) for (; ; ) {
      if (targetI >= targetLen) {
        if (searchI <= 0 || ++backtracks > 200) break;
        searchI--;
        let previous = strictMatch[--strictLen];
        targetI = beginnings ? nextBeginning(beginnings, start, end, previous, targetLen) : next[previous];
      } else if (searchCodes[searchI] === targetCodes[targetI]) {
        strictMatch[strictLen++] = targetI;
        if (++searchI === searchLen) {
          strict = true;
          break;
        }
        targetI++;
      } else targetI = beginnings ? nextBeginning(beginnings, start, end, targetI, targetLen) : next[targetI];
    }
  }
  if (isSubstring && !substringStart) {
    if (beginnings) {
      for (let b = start; b < end; b++) {
        let i = beginnings[b];
        if (i <= substringI) continue;
        let s = 0;
        for (; s < searchLen && searchCodes[s] === targetCodes[i + s]; s++) ;
        if (s === searchLen) {
          substringI = i;
          substringStart = true;
          break;
        }
      }
    } else for (let i = 0; i < next.length; i = next[i]) {
      if (i <= substringI) continue;
      let s = 0;
      for (; s < searchLen && searchCodes[s] === targetCodes[i + s]; s++) ;
      if (s === searchLen) {
        substringI = i;
        substringStart = true;
        break;
      }
    }
  }
  let matches;
  if (!strict) {
    if (isSubstring) for (let i = 0; i < searchLen; i++) simpleMatch[i] = substringI + i;
    matches = simpleMatch;
  } else if (substringStart) {
    for (let i = 0; i < searchLen; i++) simpleMatch[i] = substringI + i;
    matches = simpleMatch;
  } else matches = strictMatch;
  let matchEnd = matches[searchLen - 1] + 1;
  let substringEnd = isSubstring && matchEnd - matches[0] === searchLen && (matchEnd === targetLen || (beginnings ? isBeginning(beginnings, start, end, matchEnd) : next[matchEnd - 1] === matchEnd));
  target._score = calculateScore(matches, searchLen, targetLen, strict, beginningLen, isSubstring, substringStart, substringEnd);
  for (let i = 0; i < searchLen; i++) target._indexes[i] = matches[i];
  target._indexes.len = searchLen;
  return target;
}
function mergePartScores(length) {
  for (let i = 0; i < length; i++) {
    let partial = partials[i];
    let best = spaceScores[i];
    if (partial > -1e3 && best > -INF) best = Math.max(best, (best + partial) / 4);
    spaceScores[i] = Math.max(best, partial);
  }
}
function appendIndexes(indexes, additions) {
  let length = indexes.len;
  outer: for (let i = 0; i < additions.length; i++) {
    let index = additions[i];
    for (let j = 0; j < length; j++) if (indexes[j] === index) continue outer;
    indexes[length++] = index;
  }
  indexes.len = length;
}
function mergeScores(results, length) {
  let total = -INF;
  for (let i = 0; i < length; i++) {
    let score2 = results[i]._score;
    if (score2 > -1e3 && total > -INF) total = Math.max(total, (total + score2) / 4);
    if (score2 > total) total = score2;
  }
  return total;
}
function calculateScore(matches, searchLen, targetLen, strict, beginningLen, substring, substringStart, substringEnd) {
  let score2 = 0;
  let groups = 0;
  for (let i = 1; i < searchLen; i++) if (matches[i] - matches[i - 1] !== 1) {
    score2 -= matches[i];
    groups++;
  }
  let unmatchedDistance = matches[searchLen - 1] - matches[0] - (searchLen - 1);
  score2 -= (12 + unmatchedDistance) * groups;
  if (matches[0] !== 0) score2 -= matches[0] * matches[0] * 0.2;
  if (!strict) score2 *= 1e3;
  else if (beginningLen > 24) score2 *= (beginningLen - 24) * 10;
  let lengthPenalty = (targetLen - searchLen) / 2;
  score2 -= lengthPenalty;
  let substringBonus = 1 + searchLen * searchLen;
  if (substring) score2 /= substringBonus;
  if (substringStart) score2 /= substringBonus;
  score2 -= lengthPenalty;
  return substringEnd ? score2 + Math.min(4, -score2 / 2) : score2;
}
function algorithmSpaces(search, target, partial) {
  let seenLen = 0;
  let generation = ++seenGeneration;
  let score2 = 0;
  let result = null;
  let previousFirst = 0;
  let searches = search.parts;
  let changesLen = 0;
  let matched = false;
  for (let i = 0; i < searches.length; i++) {
    partials[i] = -INF;
    if (partial) (partIndexes[i] ||= []).length = 0;
    result = algorithm(searches[i], target, false, false, changesLen !== 0, false);
    if (result === null) {
      if (partial) continue;
      resetBeginnings(target, changesLen);
      return null;
    }
    matched = true;
    if (i < searches.length - 1) {
      let indexes = result._indexes;
      let consecutive = true;
      for (let j = 0; j < indexes.len - 1; j++) if (indexes[j + 1] - indexes[j] !== 1) {
        consecutive = false;
        break;
      }
      if (consecutive) {
        let beginning = indexes[indexes.len - 1] + 1;
        let previous = target._nextBeginningIndexes[beginning - 1];
        for (let j = beginning - 1; j >= 0 && target._nextBeginningIndexes[j] === previous; j--) {
          target._nextBeginningIndexes[j] = beginning;
          changes[changesLen * 2] = j;
          changes[changesLen * 2 + 1] = previous;
          changesLen++;
        }
      }
    }
    if (partial) {
      let indexes = partIndexes[i];
      indexes.length = result._indexes.len;
      for (let j = 0; j < indexes.length; j++) indexes[j] = result._indexes[j];
    }
    let partScore = result._score / searches.length;
    score2 += partScore;
    partials[i] = partScore;
    if (result._indexes[0] < previousFirst) score2 -= (previousFirst - result._indexes[0]) * 2;
    previousFirst = result._indexes[0];
    if (!partial) for (let j = 0; j < result._indexes.len; j++) {
      let index = result._indexes[j];
      if (seenAt[index] === generation) continue;
      seenAt[index] = generation;
      seen[seenLen++] = index;
    }
  }
  if (partial && !matched) return null;
  resetBeginnings(target, changesLen);
  if (target._bitflags & SPACE_BIT) {
    let spacedResult = algorithm(search, target, true);
    if (spacedResult !== null && spacedResult._score > score2) {
      if (partial) {
        let searchFrom = 0;
        for (let i = 0; i < searches.length; i++) {
          partials[i] = spacedResult._score / searches.length;
          let part = searches[i]._lower;
          let searchI = search._lower.indexOf(part, searchFrom);
          let indexes = partIndexes[i];
          indexes.length = part.length;
          for (let j = 0; j < part.length; j++) indexes[j] = spacedResult._indexes[searchI + j];
          searchFrom = searchI + part.length;
        }
        if (spacedResult._score < GOOD_PART_SCORE) spacedResult._indexes.len = 0;
      }
      return spacedResult;
    }
  }
  if (partial) {
    result = target;
    let targetLower = target._targetLower;
    for (let i = 1; i < searches.length; i++) {
      let previous = partIndexes[i - 1];
      if (!previous.length || !partIndexes[i].length) continue;
      let previousEnd = previous[previous.length - 1] + 1;
      let at = previousEnd;
      let code;
      while ((code = targetLower.charCodeAt(at)) === 32 || code >= 9 && code <= 13) at++;
      let part = searches[i]._lower;
      if (!targetLower.startsWith(part, at)) continue;
      for (let j = previousEnd; j < at; j++) previous.push(j);
      let indexes = partIndexes[i];
      indexes.length = part.length;
      for (let j = 0; j < part.length; j++) indexes[j] = at + j;
    }
    result._indexes.len = 0;
    for (let i = 0; i < searches.length; i++) if (partials[i] * searches.length >= GOOD_PART_SCORE) {
      appendIndexes(result._indexes, partIndexes[i]);
    }
  } else {
    for (let i = 0; i < seenLen; i++) result._indexes[i] = seen[i];
    result._indexes.len = seenLen;
  }
  result._score = score2;
  return result;
}
function resetBeginnings(target, changesLen) {
  for (let i = changesLen - 1; i >= 0; i--) {
    target._nextBeginningIndexes[changes[i * 2]] = changes[i * 2 + 1];
  }
}
var SnapshotTargets = class {
  constructor(targets, options) {
    this._mode = options?.keys ? 2 : options?.key ? 1 : 0;
    this._keys = this._mode === 2 ? options.keys.slice() : [options?.key];
    this._input = targets.slice();
    this._index = 0;
    this._done = false;
    this._error = null;
    this._scheduled = null;
    if (targets.length === 0) this._finish();
    else this._schedule();
  }
  _schedule() {
    if (this._scheduled !== null) return;
    this._scheduled = scheduleTask((deadline) => {
      this._scheduled = null;
      this._run(deadline);
    });
  }
  _cancel() {
    if (this._scheduled !== null) this._scheduled();
    this._scheduled = null;
  }
  _initialize() {
    if (this._targets) return;
    let keysLength = this._mode === 2 ? this._keys.length : 1;
    let valueCount = this._input.length * keysLength;
    let rowCount = this._input.length;
    this._targets = new Array(valueCount);
    this._first = new Uint16Array(valueCount * 26);
    this._offsets = new Uint32Array(valueCount + 1);
    this._buildingBeginnings = [];
    this._rowCount = rowCount;
    this._rowWords = rowCount + 31 >> 5;
    this._rowBits = new Uint32Array(this._rowWords * 32);
    this._rows = new Uint32Array(rowCount);
    this._lastRowsLen = 0;
    this._matchedRowsLen = 0;
    this._lastQuery = null;
    this._candidateRows = null;
    this._candidateLength = rowCount;
    this._history = [];
    if (this._mode) {
      this._objects = this._input;
      this._getters = this._keys.map(makeGetter);
    }
    if (this._mode === 2) {
      this._keysLength = keysLength;
      this._bitflags = new Int32Array(rowCount);
    }
  }
  _run(deadline) {
    if (this._done || this._error) return;
    let end = Date.now() + 4;
    let hasTime = () => deadline && !deadline.didTimeout ? deadline.timeRemaining() > 1 : Date.now() < end;
    try {
      this._initialize();
      do
        this._prepareOne();
      while (this._index < this._input.length && hasTime());
      if (this._index === this._input.length) this._complete();
      else this._schedule();
    } catch (error) {
      this._error = error;
      this._done = true;
    }
  }
  _indexRow(row, bitflags) {
    let flags = bitflags >>> 0;
    let word = row >> 5;
    let mask = 1 << (row & 31);
    let words = this._rowWords;
    let bits = this._rowBits;
    while (flags) {
      let lowest = flags & -flags;
      let bit = 31 - Math.clz32(lowest);
      bits[bit * words + word] |= mask;
      flags = (flags & flags - 1) >>> 0;
    }
  }
  _prepareOne() {
    let i = this._index++;
    let mode = this._mode;
    let obj = this._input[i];
    let keysLength = mode === 2 ? this._keysLength : 1;
    let bitflags = 0;
    for (let k = 0; k < keysLength; k++) {
      let value = mode === 0 ? obj : this._getters[k] === null ? obj[this._keys[k]] : this._getters[k](obj);
      let row = mode === 2 ? i * keysLength + k : i;
      let prepared = this._targets[row] = value ? prepTarget(value) : noTarget;
      if (prepared !== noTarget) indexBeginnings(prepared, this._first, row, this._buildingBeginnings);
      this._offsets[row + 1] = this._buildingBeginnings.length;
      bitflags |= prepared._bitflags;
    }
    if (mode === 2) this._bitflags[i] = bitflags;
    this._indexRow(i, bitflags);
  }
  _complete() {
    this._beginnings = Uint16Array.from(this._buildingBeginnings);
    this._buildingBeginnings = this._input = this._getters = this._keys = null;
    this._done = true;
  }
  _bitOffsets(bitflags) {
    let offsetsLen = 0;
    let words = this._rowWords;
    for (let bit = 0; bit < 32; bit++) if (bitflags & 1 << bit) candidateBitOffsets[offsetsLen++] = bit * words;
    return offsetsLen;
  }
  _matchRows(bitflags, fill = false, stop = INF) {
    let offsetsLen = this._bitOffsets(bitflags);
    if (!offsetsLen) {
      if (fill) {
        this._candidateRows = null;
        this._candidateLength = this._rowCount;
      }
      return this._rowCount;
    }
    let bits = this._rowBits;
    let words = this._rowWords;
    let rowsLen = 0;
    for (let word = 0; word < words; word++) {
      let matches = bits[candidateBitOffsets[0] + word];
      for (let i = 1; i < offsetsLen && matches; i++) matches &= bits[candidateBitOffsets[i] + word];
      if (!fill) {
        rowsLen += bitCount(matches);
        if (rowsLen >= stop) return rowsLen;
        continue;
      }
      while (matches) {
        let lowest = matches & -matches;
        this._rows[rowsLen++] = (word << 5) + 31 - Math.clz32(lowest);
        matches = (matches & matches - 1) >>> 0;
      }
    }
    if (fill) {
      this._candidateRows = this._rows;
      this._candidateLength = rowsLen;
    }
    return rowsLen;
  }
  _beginSearch(query) {
    this._matchedRowsLen = 0;
    let previousQuery = this._lastQuery;
    let previousLength = this._lastRowsLen;
    this._lastQuery = null;
    let bitflags = query.bitflags >>> 0;
    if (previousQuery !== null && query._lower.startsWith(previousQuery)) {
      let staticCount = this._matchRows(bitflags, false, previousLength);
      if (previousLength <= staticCount) {
        this._candidateRows = this._rows;
        this._candidateLength = previousLength;
        return;
      }
    }
    this._matchRows(bitflags, true);
  }
  _endSearch(query) {
    this._lastRowsLen = this._matchedRowsLen;
    this._matchedRowsLen = 0;
    this._lastQuery = query._lower || null;
    this._candidateRows = null;
    this._candidateLength = 0;
  }
  _backtrack(query, options) {
    let history = this._history;
    if (history.length < 2 || options?.scoreFn || options?.threshold !== void 0) return null;
    let limit = getLimit(options);
    if (limit === INF) return null;
    let current = history[history.length - 1];
    let value = query._lower;
    if (current.query === value && current.limit === limit && current.results) return copyResults(current.results);
    if (value.length >= current.query.length || !current.query.startsWith(value)) return null;
    let i = history.length - 2;
    while (i >= 0 && history[i].query.length > value.length) i--;
    let entry = history[i];
    if (!entry || entry.query !== value || entry.limit !== limit) return null;
    history.length = i + 1;
    if (!entry.results) return null;
    this._resetSearch();
    return copyResults(entry.results);
  }
  _remember(query, results, options) {
    let history = this._history;
    let limit = getLimit(options);
    if (options?.scoreFn || options?.threshold !== void 0 || limit === INF || results.length > 256) {
      history.length = 0;
      return;
    }
    let value = query._lower;
    let last = history[history.length - 1];
    if (last && !value.startsWith(last.query)) history.length = 0;
    else if (last?.query === value && last.limit === limit) history.pop();
    history.push({ query: value, limit, results: value.length <= 32 ? copyResults(results) : null });
  }
  _resetSearch() {
    this._lastQuery = null;
    this._lastRowsLen = this._matchedRowsLen = this._candidateLength = 0;
    this._candidateRows = null;
  }
  _finish() {
    if (this._error) throw this._error;
    if (this._done) return;
    this._cancel();
    try {
      this._initialize();
      while (this._index < this._input.length) this._prepareOne();
      this._complete();
    } catch (error) {
      this._error = error;
      this._done = true;
      throw error;
    }
  }
};
function copyResult(result) {
  if (result === noTarget) return noTarget;
  if (result instanceof KeysResult) {
    let copy2 = result.map(copyResult);
    copy2.obj = result.obj;
    copy2._score = result._score;
    if (result._partWinners) copy2._partWinners = true;
    return copy2;
  }
  let copy = materialize(result, result.obj);
  if (result._bestKeyScore !== void 0) copy._bestKeyScore = result._bestKeyScore;
  let indexes = result._indexes;
  copy._indexes = indexes.slice(0, indexes.len ?? indexes.length);
  copy._indexes.len = copy._indexes.length;
  return copy;
}
function copyResults(results) {
  let copies = results.map(copyResult);
  copies.total = results.total;
  return copies;
}
function prepTarget(target) {
  if (isPrepared(target)) target = target.target;
  else if (typeof target === "number") target = "" + target;
  else if (typeof target !== "string") target = "";
  let info = lowerInfo(target);
  return newResult(target, -INF, null, info._lower, info.lowerCodes, info.bitflags);
}
function prepQuery(search) {
  if (typeof search === "number") search = "" + search;
  else if (typeof search !== "string") search = "";
  search = remapChars(search).trim();
  let info = lowerInfoRemapped(search);
  info.bitflags &= ~SPACE_BIT;
  info.parts = info.hasSpace ? [...new Set(info._lower.split(/\s+/))].map(prepQuery) : [];
  return info;
}
function getPrepared(target) {
  if (target.length > 999) return prepTarget(target);
  let prepared = targetCache.get(target);
  if (prepared === void 0) targetCache.set(target, prepared = prepTarget(target));
  return prepared;
}
function getQuery(search) {
  if (search.length > 999) return prepQuery(search);
  let prepared = searchCache.get(search);
  if (prepared === void 0) {
    if (searchCache.size >= 512) searchCache.clear();
    searchCache.set(search, prepared = prepQuery(search));
  }
  return prepared;
}
function scanBeginnings(prepared, visit) {
  let target = remapChars(prepared.target);
  let wasUpper = false;
  let wasAlnum = false;
  let count = 0;
  for (let i = 0; i < target.length; i++) {
    let code = target.charCodeAt(i);
    let upper = code >= 65 && code <= 90;
    let alnum = upper || code >= 97 && code <= 122 || code >= 48 && code <= 57;
    let beginning = upper && !wasUpper || !wasAlnum || !alnum;
    wasUpper = upper;
    wasAlnum = alnum;
    if (beginning) {
      count++;
      visit(i);
    }
  }
  prepared._beginningsLen = count;
}
function indexBeginnings(prepared, firstTable, row, packed) {
  if (prepared.target.length >= 65535) return;
  let target = remapChars(prepared.target);
  let lowerCodes = prepared._targetLowerCodes;
  let offset = row * 26;
  let wasUpper = false;
  let wasAlnum = false;
  let count = 0;
  for (let i = 0; i < target.length; i++) {
    let code = target.charCodeAt(i);
    let upper = code >= 65 && code <= 90;
    let alnum = upper || code >= 97 && code <= 122 || code >= 48 && code <= 57;
    let beginning = upper && !wasUpper || !wasAlnum || !alnum;
    wasUpper = upper;
    wasAlnum = alnum;
    if (!beginning) continue;
    count++;
    packed.push(i);
    code = lowerCodes[i];
    if (code >= 97 && code <= 122) {
      let slot = offset + code - 97;
      if (firstTable[slot] === 0) firstTable[slot] = i + 1;
    }
  }
  prepared._beginningsLen = count;
}
function prepareSingleMatch(prepared, searchCode, fallbackIndex) {
  let matchI = fallbackIndex;
  let strict = false;
  scanBeginnings(prepared, (i) => {
    if (!strict && searchCode === prepared._targetLowerCodes[i]) {
      matchI = i;
      strict = true;
    }
  });
  prepared._singleMatchCode = searchCode;
  prepared._singleMatchIndex = matchI;
  prepared._singleMatchStrict = strict;
}
function makeBeginnings(prepared) {
  let beginnings = [];
  scanBeginnings(prepared, (i) => beginnings.push(i));
  return beginnings;
}
function makeNextBeginnings(prepared) {
  let next = [];
  let fill = 0;
  scanBeginnings(prepared, (i) => {
    for (; fill < i; fill++) next[fill] = i;
  });
  for (; fill < prepared.target.length; fill++) next[fill] = prepared.target.length;
  return next;
}
function remapCharacter(char) {
  let remapped = remappings[char];
  if (remapped !== void 0) return remapped;
  if (char.charCodeAt(0) < 128) return char;
  remapped = char.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  return remapped.length === 1 ? remapped : char;
}
function remapChars(value) {
  if (customAsciiRemappings) return value.replace(/[\s\S]/g, remapCharacter);
  return /[^\x00-\x7F]|[\\"`]/.test(value) ? value.replace(/[^\x00-\x7F]|[\\"`]/g, remapCharacter) : value;
}
function lowerInfo(value) {
  return lowerInfoRemapped(remapChars(value));
}
function lowerInfoRemapped(value) {
  let lower = value.toLowerCase();
  let lowerCodes = [];
  let bitflags = 0;
  let hasSpace = false;
  for (let i = 0; i < lower.length; i++) {
    let code = lowerCodes[i] = lower.charCodeAt(i);
    if (code === 32) {
      hasSpace = true;
      bitflags |= SPACE_BIT;
      continue;
    }
    let bit = code >= 97 && code <= 122 ? code - 97 : code >= 48 && code <= 57 ? 26 : code <= 127 ? 30 : 31;
    bitflags |= 1 << bit;
  }
  return { lowerCodes, bitflags, hasSpace, _lower: lower };
}
var Result = class {
  get ["indexes"]() {
    return this._indexes.slice(0, this._indexes.len).sort((a, b) => a - b);
  }
  set ["indexes"](value) {
    this._indexes = value;
  }
  ["highlight"](open, close, threshold) {
    return highlight(this, open, close, threshold);
  }
  get ["score"]() {
    return normalizeScore(this._score);
  }
};
var KeysResult = class extends Array {
  get ["score"]() {
    return normalizeScore(this._score);
  }
};
function newResult(target, score2 = -INF, obj = null, lower = "", lowerCodes = null, bitflags = 0) {
  let result = new Result();
  result.target = target;
  result.obj = obj;
  result._score = score2;
  result._indexes = [];
  result._targetLower = lower;
  result._targetLowerCodes = lowerCodes;
  result._nextBeginningIndexes = null;
  result._beginnings = null;
  result._beginningsLen = 0;
  result._singleMatchCode = result._singleMatchIndex = -1;
  result._singleMatchStrict = false;
  result._bitflags = bitflags;
  return result;
}
function materialize(prepared, obj = null) {
  let result = new Result();
  result.target = prepared.target;
  result.obj = obj;
  result._score = prepared._score;
  result._indexes = prepared._indexes;
  return result;
}
function markBestKeyScore(result) {
  let best = -INF;
  for (let i = 0; i < result.length; i++) if (result[i] !== noTarget && result[i]._score > best) best = result[i]._score;
  for (let i = 0; i < result.length; i++) if (result[i] !== noTarget) result[i]._bestKeyScore = best;
  return result;
}
function captureKeysResult(matches, keysLength, obj, score2, partWinners = false) {
  let result = new KeysResult(keysLength);
  for (let k = 0; k < keysLength; k++) result[k] = matches[k];
  result.obj = obj;
  result._score = score2;
  if (partWinners) result._partWinners = true;
  return result;
}
var normalizeScore = (value) => value === -INF ? 0 : value > 1 ? value : Math.E ** (((-value + 1) ** 0.04307 - 1) * -2);
var denormalizeScore = (value) => value === 0 ? -INF : value > 1 ? value : 1 - Math.pow(Math.log(value) / -2 + 1, 1 / 0.04307);
var GOOD_PART_SCORE = denormalizeScore(0.5);
var isPrepared = (value) => typeof value === "object" && typeof value?._bitflags === "number";
function makeGetter(key) {
  if (typeof key === "function") return key;
  let path = Array.isArray(key) ? key : typeof key === "string" && key.includes(".") ? key.split(".") : null;
  if (path === null) return null;
  return (obj) => {
    if (path !== key) {
      let direct = obj[key];
      if (direct !== void 0) return direct;
    }
    for (let i = 0; obj && i < path.length; i++) obj = obj[path[i]];
    return obj;
  };
}
function scoreCeiling(searchLen, targetLen) {
  let lengthPenalty = (targetLen - searchLen) / 2;
  let bonus = 1 + searchLen * searchLen;
  let score2 = -lengthPenalty - lengthPenalty / (bonus * bonus);
  return score2 + Math.min(4, -score2 / 2);
}
function bitCount(value) {
  value -= value >>> 1 & 1431655765;
  value = (value & 858993459) + (value >>> 2 & 858993459);
  return (value + (value >>> 4) & 252645135) * 16843009 >>> 24;
}
function lowerBound(values, start, end, value) {
  while (start < end) {
    let middle = start + end >> 1;
    if (values[middle] < value) start = middle + 1;
    else end = middle;
  }
  return start;
}
function nextBeginning(indexes, start, end, index, targetLen) {
  let next = lowerBound(indexes, start, end, index + 1);
  return next < end ? indexes[next] : targetLen;
}
function isBeginning(indexes, start, end, index) {
  let found = lowerBound(indexes, start, end, index);
  return found < end && indexes[found] === index;
}
function getLimit(options) {
  return (options?.limit ?? 10) || INF;
}
function scheduleTask(run) {
  let id;
  if (typeof requestIdleCallback === "function") {
    id = requestIdleCallback(run, { timeout: 100 });
    return () => typeof cancelIdleCallback === "function" && cancelIdleCallback(id);
  }
  if (typeof setImmediate === "function") {
    id = setImmediate(run);
    return () => typeof clearImmediate === "function" && clearImmediate(id);
  }
  id = setTimeout(run);
  return () => clearTimeout(id);
}
function createHeap() {
  let items = [];
  let length = 0;
  function down() {
    let index = 0;
    let item = items[0];
    for (let child = 1; child < length; child = 1 + index * 2) {
      let right = child + 1;
      index = right < length && items[right]._score < items[child]._score ? right : child;
      items[index - 1 >> 1] = items[index];
    }
    for (let parent = index - 1 >> 1; index > 0 && item._score < items[parent]._score; parent = (index = parent) - 1 >> 1) {
      items[index] = items[parent];
    }
    items[index] = item;
  }
  return {
    add(item) {
      let index = length++;
      for (let parent = index - 1 >> 1; index > 0 && item._score < items[parent]._score; parent = (index = parent) - 1 >> 1) {
        items[index] = items[parent];
      }
      items[index] = item;
    },
    poll() {
      if (!length) return;
      let root = items[0];
      let last = items[--length];
      items[length] = void 0;
      if (length) {
        items[0] = last;
        down();
      }
      return root;
    },
    peek() {
      return length ? items[0] : void 0;
    },
    replaceTop(item) {
      items[0] = item;
      down();
    },
    clear() {
      items.length = length = 0;
    }
  };
}
var INF = Infinity;
var SPACE_BIT = 1 << 27;
var noResults = [];
noResults.total = 0;
var targetCache = /* @__PURE__ */ new Map();
var searchCache = /* @__PURE__ */ new Map();
var simpleMatch = [];
var strictMatch = [];
var seen = [];
var seenAt = [];
var changes = [];
var partials = [];
var spaceScores = [];
var partIndexes = [];
var winnerIndexes = [];
var winnerScores = [];
var winnerKeys = [];
var keyTargets = [];
var keyResults = [];
var candidateBitOffsets = [];
var seenGeneration = 0;
var remappings = {};
var remapFrom = '\\"`‘’‚‛“”„‟«»‹›‐–—−⁄∕…øØłŁđĐðÐıħĦŧŦ';
var remapTo = "/''''''''''''''----//.oOlLdDdDihHtT";
for (let i = 0; i < remapFrom.length; i++) remappings[remapFrom[i]] = remapTo[i];
var customAsciiRemappings = false;
var heap = createHeap();
var noTarget = prepTarget("");
var prunedMatch = {};
var fuzzysort_default = { single, go, highlight, score, remap, prepare, snapshot, cleanup };

// src/vendor/util-text-search/index.ts
var FUZZY_PREFIX = 4;
var FUZZY_SUBSTRING = 3;
var FUZZY_SUBSEQUENCE = 2;
var SUBSTRING = 1;
var WORD_CHAR = /[\p{L}\p{N}]/u;
var UPPER = /\p{Lu}/u;
var LOWER = /\p{Ll}/u;
var UNSPACED = /[\p{scx=Han}\p{scx=Hira}\p{scx=Kana}\p{scx=Hang}]/u;
function codePointAt(text, index) {
  return String.fromCodePoint(text.codePointAt(index));
}
function codePointBefore(text, index) {
  const low = text.charCodeAt(index - 1);
  return codePointAt(text, low >= 56320 && low <= 57343 && index >= 2 ? index - 2 : index - 1);
}
function wordStart(text, index) {
  if (index === 0) return true;
  const char = codePointAt(text, index);
  const previous = codePointBefore(text, index);
  return !WORD_CHAR.test(previous) || UNSPACED.test(char) || UPPER.test(char) && LOWER.test(previous);
}
var PRINTABLE_ASCII = /^[\x20-\x7e]*$/;
var DIACRITIC = /[\u0300-\u036f]/gu;
var STROKED = {
  "ø": "o",
  "Ø": "O",
  "ł": "l",
  "Ł": "L",
  "đ": "d",
  "Đ": "D",
  "ð": "d",
  "Ð": "D",
  "ı": "i",
  "ħ": "h",
  "Ħ": "H",
  "ŧ": "t",
  "Ŧ": "T"
};
var STROKED_CHAR = /[øØłŁđĐðÐıħĦŧŦ]/gu;
function strip(value) {
  if (PRINTABLE_ASCII.test(value)) return value;
  return value.normalize("NFKD").replace(DIACRITIC, "").normalize("NFKC").replace(STROKED_CHAR, (char) => STROKED[char]);
}
function fold(value) {
  return strip(value).toLowerCase();
}
function prepareKeys(keys, reuse, into) {
  return {
    fuzzy: (keys.fuzzy ?? []).flatMap((value) => {
      if (value === void 0 || value === "") return [];
      let name2 = into.fuzzy.get(value) ?? reuse?.fuzzy.get(value);
      if (name2 === void 0) {
        const stripped = strip(value);
        name2 = {
          stripped,
          folded: stripped.toLowerCase(),
          starts: void 0,
          tails: /* @__PURE__ */ new Map()
        };
      }
      into.fuzzy.set(value, name2);
      return [name2];
    }),
    substring: (keys.substring ?? []).flatMap((value) => {
      if (value === void 0 || value === "") return [];
      const folded = into.substring.get(value) ?? reuse?.substring.get(value) ?? fold(value);
      into.substring.set(value, folded);
      return [folded];
    })
  };
}
function build(items, keys, reuse) {
  const preparations = {
    fuzzy: /* @__PURE__ */ new Map(),
    substring: /* @__PURE__ */ new Map()
  };
  return {
    keys: items.map((item) => prepareKeys(keys(item), reuse, preparations)),
    preparations
  };
}
function inOrder(term, text) {
  let at = 0;
  for (const char of term) {
    at = text.indexOf(char, at);
    if (at === -1) return false;
    at += char.length;
  }
  return true;
}
function fuzzyNameScore(term, name2) {
  if (!inOrder(term.folded, name2.folded)) return void 0;
  if (name2.starts === void 0) {
    const starts = [];
    let index = 0;
    for (const char of name2.stripped) {
      if (wordStart(name2.stripped, index)) starts.push(index);
      index += char.length;
    }
    name2.starts = starts;
  }
  const first = codePointAt(term.stripped, 0).toLowerCase();
  let best;
  for (const start of name2.starts) {
    if (codePointAt(name2.stripped, start).toLowerCase() !== first) continue;
    let tail = name2.tails.get(start);
    if (tail === void 0) {
      tail = fuzzysort_default.prepare(name2.stripped.slice(start));
      name2.tails.set(start, tail);
    }
    const result = fuzzysort_default.single(term.stripped, tail);
    if (result !== null && wordStart(name2.stripped, start + result.indexes[0])) best = best === void 0 ? result.score : Math.max(best, result.score);
  }
  return best;
}
function termScore(term, keys) {
  let best;
  const take = (score2) => {
    best = best === void 0 ? score2 : Math.max(best, score2);
  };
  for (const name2 of keys.fuzzy) {
    const at = name2.folded.indexOf(term.folded);
    if (at === 0) take(FUZZY_PREFIX);
    else if (at > 0) take(FUZZY_SUBSTRING);
    else {
      const score2 = fuzzyNameScore(term, name2);
      if (score2 !== void 0) take(FUZZY_SUBSEQUENCE + Math.min(score2, 0.99));
    }
  }
  for (const text of keys.substring) if (text.includes(term.folded)) take(SUBSTRING);
  return best;
}
var TextSearchIndex = class TextSearchIndex2 {
  #items;
  #keys;
  #preparations;
  /**
  * Prepare every key of every item.
  * @param items - candidates in their display order, which ties keep.
  * @param keys - the search text of one item, called once per item here.
  */
  constructor(items, keys) {
    const built = build(items, keys, void 0);
    this.#items = items;
    this.#keys = built.keys;
    this.#preparations = built.preparations;
  }
  /**
  * Build the index of a changed list. Items added, removed, reordered, or
  * changed are all expressed by the complete new list; a key string that this
  * index already prepared is reused instead of prepared again, and strings no
  * item uses any more are not carried over. This index stays valid.
  * @param items - the complete new list in display order.
  * @param keys - the search text of one item, called once per item here.
  * @returns a new index over `items`.
  */
  update(items, keys) {
    const next = new TextSearchIndex2([], keys);
    const built = build(items, keys, this.#preparations);
    next.#items = items;
    next.#keys = built.keys;
    next.#preparations = built.preparations;
    return next;
  }
  /**
  * Filter and rank the indexed items by a query.
  * @param query - the user's search text.
  * @returns the build list itself when the query is blank or holds only
  * combining marks; otherwise the items matching every query term, best total
  * score first and build order on ties.
  */
  search(query) {
    const terms = query.trim().split(/\s+/u).map((term) => ({
      stripped: strip(term),
      folded: fold(term)
    })).filter((term) => term.folded !== "");
    if (terms.length === 0) return this.#items;
    const ranked = [];
    this.#keys.forEach((itemKeys, index) => {
      let score2 = 0;
      for (const term of terms) {
        const hit = termScore(term, itemKeys);
        if (hit === void 0) return;
        score2 += hit;
      }
      ranked.push({
        index,
        score: score2
      });
    });
    ranked.sort((left, right) => right.score - left.score || left.index - right.index);
    return ranked.map((entry) => this.#items[entry.index]);
  }
};

// src/vendor/util-values/index.ts
var SIMPLE_ESCAPES = {
  '"': '"',
  "\\": "\\",
  "/": "/",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "	"
};
var CONTENT_ESCAPE = /[\\\u0000-\u001f]/u;
function isWhitespace(c) {
  return c === " " || c === "\n" || c === "\r" || c === "	";
}
function isHex(c) {
  return c >= "0" && c <= "9" || c >= "a" && c <= "f" || c >= "A" && c <= "F";
}
var PartialArguments = class PartialArguments2 {
  /** The view of a call with no arguments available. */
  static EMPTY = PartialArguments2.fromObject({});
  /**
  * View finished argument text without scanning it until a reader asks.
  * @param text - the complete argument JSON text.
  * @returns a sealed view.
  */
  static fromText(text) {
    const view = new PartialArguments2();
    view.append(text);
    view.sealed = true;
    return view;
  }
  /**
  * View an already parsed argument payload, such as a PTC dispatch object.
  * @param value - the parsed argument value.
  * @returns a sealed view; a non-object payload has no fields.
  */
  static fromObject(value) {
    const view = new PartialArguments2();
    view.object = typeof value === "object" && value !== null && !Array.isArray(value) ? value : {};
    view.sealed = true;
    return view;
  }
  /**
  * The source: text so far or a parsed object, plus whether it can still grow.
  * These are the only enumerable fields, so two views over the same source
  * compare equal structurally however far each has been read.
  */
  chunks = [];
  object;
  sealed = false;
  #ends = [];
  #size = 0;
  #consumed = 0;
  #mode = "root";
  #escape = false;
  #keyStart = 0;
  #keyEscaped = false;
  #key = "";
  #current = null;
  #nestedEnds = [];
  #nestedInString = false;
  #invalidAt;
  #invalidValue = false;
  #entries = /* @__PURE__ */ new Map();
  #order = [];
  #reads = /* @__PURE__ */ new Map();
  /** Whether this view rejects further appends; does not scan text or register reads. */
  get isSealed() {
    return this.sealed;
  }
  /** Whether indexing or a content read found invalid JSON; unread value contents are not validated. */
  get invalid() {
    this.scan();
    return this.#mode === "invalid" || this.#invalidValue;
  }
  /**
  * Retain streamed argument text without scanning or comparing observed answers.
  * @param fragment - the text following every fragment appended before.
  */
  append(fragment) {
    if (this.sealed) throw new Error("PartialArguments: cannot append to a sealed view");
    if (fragment.length === 0) return;
    this.chunks.push(fragment);
    this.#size += fragment.length;
    this.#ends.push(this.#size);
  }
  /**
  * Reconcile a streamed prefix with authoritative complete text without joining the fragments.
  * @param text - the final argument text, which replaces missing or conflicting deltas.
  * @returns this view sealed with its caches retained when every character matches; otherwise a new sealed view.
  */
  settle(text) {
    if (this.object !== void 0 || text.length !== this.#size) return PartialArguments2.fromText(text);
    let offset = 0;
    for (const chunk of this.chunks) {
      if (!text.startsWith(chunk, offset)) return PartialArguments2.fromText(text);
      offset += chunk.length;
    }
    this.chunks = text.length === 0 ? [] : [text];
    this.#ends = text.length === 0 ? [] : [text.length];
    this.sealed = true;
    return this;
  }
  /**
  * Compare observed answers and advance their publication baseline. Unread views remain unscanned.
  * @returns whether any observed answer changed since its first read or the preceding refresh.
  */
  refresh() {
    if (this.#reads.size === 0) return false;
    this.scan();
    let changed = false;
    let completions = false;
    for (const read of this.#reads.values()) {
      if (read.completion) {
        completions = true;
        continue;
      }
      changed = this.refreshRead(read) || changed;
    }
    if (completions) {
      for (const read of this.#reads.values()) if (read.completion) changed = this.refreshRead(read) || changed;
    }
    if (this.sealed) this.#reads.clear();
    return changed;
  }
  refreshRead(read) {
    const now = read.answer();
    if (Object.is(now, read.last)) return false;
    read.last = now;
    return true;
  }
  /**
  * Check whether no further fields can arrive.
  * @returns whether the outer object closed, indexing failed, or the view is sealed; unread values are not validated.
  */
  closed() {
    return this.remember("closed", "", () => this.closedNow());
  }
  /**
  * List discovered fields in first-appearance order.
  * @returns top-level keys seen so far, in first-appearance order.
  */
  keys() {
    return this.remember("keys", "", () => this.keysNow(), (keys) => keys.length);
  }
  /**
  * Check whether a top-level field has appeared.
  * @param key - argument name.
  * @returns whether the field has appeared (a string opened or another value began).
  */
  has(key) {
    return this.remember("has", key, () => this.hasNow(key));
  }
  /**
  * Check whether a field's closing delimiter has arrived, without validating its contents.
  * @param key - argument name.
  * @returns whether its delimiter arrived and no content reader has reported an error for this value.
  */
  complete(key) {
    return this.remember("complete", key, () => this.completeNow(key));
  }
  /**
  * Read string length without materializing its text.
  * @param key - argument name.
  * @param options - change granularity for a streaming string.
  * @returns decoded UTF-16 length of the string field so far; undefined when absent or not a string.
  */
  stringLength(key, options) {
    const step = Math.max(1, Math.floor(options?.step ?? 1));
    const offset = options?.offset ?? 0;
    return this.remember(`length:${step}:${offset}`, key, () => this.lengthNow(key), (length) => length === void 0 ? void 0 : Math.ceil((length + offset) / step));
  }
  /**
  * Check a string against a decoded UTF-16 length limit without materializing it.
  * @param key - argument name.
  * @param maxLength - decoded UTF-16 limit, floored to at least zero.
  * @returns whether the string is longer than the limit; false when absent or not a string.
  */
  stringExceeds(key, maxLength) {
    const limit = Math.max(0, Math.floor(maxLength));
    return this.remember(`exceeds:${limit}`, key, () => (this.lengthNow(key, limit + 1) ?? 0) > limit);
  }
  /**
  * Read a decoded string, including a streaming prefix.
  * @param key - argument name.
  * @returns the string field's decoded text so far; undefined when absent or not a string.
  */
  text(key) {
    return this.remember("text", key, () => this.textNow(key));
  }
  /**
  * Read at most the first decoded UTF-16 units of a string.
  * @param key - argument name.
  * @param maxLength - maximum decoded UTF-16 length, floored to at least one.
  * @returns the bounded string prefix; undefined when absent or not a string.
  */
  textPrefix(key, maxLength) {
    const limit = Math.max(1, Math.floor(maxLength));
    return this.remember(`prefix:${limit}`, key, () => this.textPrefixNow(key, limit));
  }
  /**
  * Read a completed non-string argument.
  * @param key - argument name.
  * @returns the parsed non-string value once it closed; undefined while open, absent, or a string.
  */
  value(key) {
    return this.remember("value", key, () => this.valueNow(key));
  }
  /** Answer a question and, on a streaming view, remember it for change detection. */
  remember(kind, key, read, comparison) {
    this.scan();
    const result = read();
    if (!this.sealed) {
      const id = `${kind}/${key}`;
      if (!this.#reads.has(id)) this.#reads.set(id, {
        completion: kind === "complete",
        answer: comparison === void 0 ? read : () => comparison(read()),
        last: comparison === void 0 ? result : comparison(result)
      });
    }
    return result;
  }
  closedNow() {
    return this.sealed || this.#mode === "closed" || this.#mode === "invalid";
  }
  keysNow() {
    return this.object === void 0 ? this.#order : Object.keys(this.object);
  }
  hasNow(key) {
    return this.object === void 0 ? this.#entries.has(key) : Object.hasOwn(this.object, key);
  }
  completeNow(key) {
    if (this.object !== void 0) return Object.hasOwn(this.object, key);
    const entry = this.#entries.get(key);
    return entry !== void 0 && entry.end >= 0 && (entry.kind === "string" ? entry.invalidAt === void 0 : !entry.invalid);
  }
  lengthNow(key, limit = Number.POSITIVE_INFINITY) {
    if (this.object !== void 0) {
      const field = Object.hasOwn(this.object, key) ? this.object[key] : void 0;
      return typeof field === "string" ? field.length : void 0;
    }
    const entry = this.#entries.get(key);
    if (entry?.kind !== "string") return void 0;
    if (entry.text !== void 0 && entry.text.at === entry.end) return entry.text.length;
    const read = entry.length ??= {
      at: entry.start,
      length: 0,
      text: ""
    };
    this.readString(entry, read, limit, false);
    return read.length;
  }
  textNow(key) {
    if (this.object !== void 0) {
      const field = Object.hasOwn(this.object, key) ? this.object[key] : void 0;
      return typeof field === "string" ? field : void 0;
    }
    const entry = this.#entries.get(key);
    if (entry?.kind !== "string") return void 0;
    if (entry.text === void 0 && entry.end >= 0 && entry.needsDecoding && entry.invalidAt === void 0) {
      let text;
      try {
        text = JSON.parse(`"${this.slice(entry.start, entry.end)}"`);
      } catch (_error) {
      }
      if (text !== void 0) entry.text = {
        at: entry.end,
        length: text.length,
        text
      };
    }
    const read = entry.text ??= {
      at: entry.start,
      length: 0,
      text: ""
    };
    this.readString(entry, read, Number.POSITIVE_INFINITY, true);
    return read.text;
  }
  textPrefixNow(key, maxLength) {
    if (this.object !== void 0) {
      const field = Object.hasOwn(this.object, key) ? this.object[key] : void 0;
      return typeof field === "string" ? field.slice(0, maxLength) : void 0;
    }
    const entry = this.#entries.get(key);
    if (entry?.kind !== "string") return void 0;
    const prefixes = entry.prefixes ??= /* @__PURE__ */ new Map();
    let read = prefixes.get(maxLength);
    if (read === void 0) {
      read = {
        at: entry.start,
        length: 0,
        text: ""
      };
      prefixes.set(maxLength, read);
    }
    this.readString(entry, read, maxLength, true);
    return read.text;
  }
  valueNow(key) {
    if (this.object !== void 0) {
      if (!Object.hasOwn(this.object, key)) return void 0;
      const field = this.object[key];
      return typeof field === "string" ? void 0 : field;
    }
    const entry = this.#entries.get(key);
    if (entry?.kind !== "value" || entry.end < 0 || entry.invalid) return void 0;
    if (entry.parsed === void 0) try {
      entry.parsed = JSON.parse(this.slice(entry.start, entry.end));
    } catch (_error) {
      entry.invalid = true;
      this.#invalidValue = true;
    }
    return entry.parsed;
  }
  chunkAt(at) {
    let low = 0;
    let high = this.#ends.length;
    while (low < high) {
      const mid = low + high >>> 1;
      if (this.#ends[mid] <= at) low = mid + 1;
      else high = mid;
    }
    return low;
  }
  /** Materialize only a requested range, never the cumulative source. */
  slice(start, end) {
    if (start >= end) return "";
    const first = this.chunkAt(start);
    const last = this.chunkAt(end - 1);
    const base = first === 0 ? 0 : this.#ends[first - 1];
    if (first === last) return this.chunks[first].slice(start - base, end - base);
    const parts = [this.chunks[first].slice(start - base)];
    for (let i = first + 1; i < last; i++) parts.push(this.chunks[i]);
    parts.push(this.chunks[last].slice(0, end - this.#ends[last - 1]));
    return parts.join("");
  }
  readString(entry, read, limit, materialize2) {
    const end = Math.min(entry.end < 0 ? this.#consumed : entry.end, entry.invalidAt ?? Number.POSITIVE_INFINITY, this.#invalidAt ?? Number.POSITIVE_INFINITY);
    if (!entry.needsDecoding) {
      const length = Math.min(end - read.at, limit - read.length);
      if (length <= 0) return;
      if (materialize2) read.text += this.slice(read.at, read.at + length);
      read.at += length;
      read.length += length;
      return;
    }
    let chunkIndex = this.chunkAt(read.at);
    while (read.at < end && read.length < limit) {
      const base = chunkIndex === 0 ? 0 : this.#ends[chunkIndex - 1];
      const chunk = this.chunks[chunkIndex];
      const remaining = chunk.slice(read.at - base, Math.min(chunk.length, end - base));
      const boundary = remaining.search(CONTENT_ESCAPE);
      const length = Math.min(boundary < 0 ? remaining.length : boundary, limit - read.length);
      if (length > 0) {
        if (materialize2) read.text += remaining.slice(0, length);
        read.at += length;
        read.length += length;
        if (read.at === base + chunk.length) chunkIndex++;
        continue;
      }
      const type = remaining.length > 1 ? remaining[1] : read.at + 1 < end ? this.chunks[chunkIndex + 1][0] : void 0;
      let decoded;
      let width = 2;
      if (remaining[0] === "\\" && type === void 0 && entry.end < 0) return;
      if (remaining[0] === "\\" && type === "u") {
        const hex = this.slice(read.at + 2, Math.min(end, read.at + 6));
        let valid = true;
        for (let i = 0; i < hex.length; i++) if (!isHex(hex[i])) valid = false;
        if (valid) {
          if (hex.length < 4 && entry.end < 0) return;
          if (hex.length === 4) decoded = String.fromCharCode(Number.parseInt(hex, 16));
        }
        width = 6;
      } else if (remaining[0] === "\\" && type !== void 0) decoded = SIMPLE_ESCAPES[type];
      if (decoded === void 0) {
        entry.invalidAt = read.at;
        this.#invalidValue = true;
        return;
      }
      if (materialize2) read.text += decoded;
      read.length++;
      read.at += width;
      while (chunkIndex < this.chunks.length && read.at >= this.#ends[chunkIndex]) chunkIndex++;
    }
  }
  /** Locate new field ranges without decoding or parsing their contents. */
  scan() {
    if (this.object !== void 0 || this.#consumed === this.#size) return;
    for (let i = this.chunkAt(this.#consumed); i < this.chunks.length && this.#invalidAt === void 0; i++) {
      const pending = this.chunks[i];
      const base = i === 0 ? 0 : this.#ends[i - 1];
      for (let index = this.#consumed - base; index < pending.length && this.#mode !== "invalid"; index++) {
        if (this.#mode === "string" || this.#mode === "nested" && this.#nestedInString) {
          const end = this.stringBoundary(pending, index);
          this.#consumed += end - index;
          index = end;
          if (index === pending.length) break;
        }
        this.step(pending[index], this.#consumed);
        this.#consumed++;
      }
    }
  }
  /** Only raw quotes and their preceding backslash runs can terminate a string. */
  stringBoundary(fragment, start) {
    let at = start;
    while (true) {
      const quote = fragment.indexOf('"', at);
      const end = quote < 0 ? fragment.length : quote;
      if (this.#mode === "string") {
        const entry = this.#current;
        if (!entry.needsDecoding && CONTENT_ESCAPE.test(fragment.slice(at, end))) entry.needsDecoding = true;
      }
      let slashStart = end;
      while (slashStart > at && fragment[slashStart - 1] === "\\") slashStart--;
      const escaped = (end - slashStart) % 2 === 1 !== (slashStart === at && this.#escape);
      this.#escape = quote < 0 && escaped;
      if (quote < 0 || !escaped) return end;
      at = quote + 1;
    }
  }
  step(c, at) {
    switch (this.#mode) {
      case "root":
        if (isWhitespace(c)) return;
        if (c === "{") {
          this.#mode = "key-or-end";
          return;
        }
        this.fail();
        return;
      case "key-or-end":
        if (isWhitespace(c)) return;
        if (c === "}") {
          this.#mode = "closed";
          return;
        }
        if (c === '"') {
          this.beginKey(at);
          return;
        }
        this.fail();
        return;
      case "key-only":
        if (isWhitespace(c)) return;
        if (c === '"') {
          this.beginKey(at);
          return;
        }
        this.fail();
        return;
      case "key":
        this.stepKey(c, at);
        return;
      case "colon":
        if (isWhitespace(c)) return;
        if (c === ":") {
          this.#mode = "value";
          return;
        }
        this.fail();
        return;
      case "value":
        this.beginValue(c, at);
        return;
      case "string": {
        const entry = this.#current;
        entry.end = at;
        this.#current = null;
        this.#mode = "comma-or-end";
        return;
      }
      case "scalar":
        this.stepScalar(c, at);
        return;
      case "nested":
        this.stepNested(c, at);
        return;
      case "comma-or-end":
        if (isWhitespace(c)) return;
        if (c === ",") {
          this.#mode = "key-only";
          return;
        }
        if (c === "}") {
          this.#mode = "closed";
          return;
        }
        this.fail();
        return;
      case "closed":
        if (isWhitespace(c)) return;
        this.fail();
        return;
      /* v8 ignore next 2 -- scan() stops stepping once the view is invalid. */
      case "invalid":
        return;
      /* v8 ignore next 2 -- Every scanner mode has a handler above. */
      default:
        assertNever(this.#mode);
    }
  }
  fail() {
    this.#invalidAt = this.#consumed;
    this.#mode = "invalid";
    this.#current = null;
  }
  beginKey(at) {
    this.#mode = "key";
    this.#keyStart = at + 1;
    this.#keyEscaped = false;
    this.#escape = false;
  }
  stepKey(c, at) {
    if (c < " ") {
      this.fail();
      return;
    }
    if (this.#escape) {
      this.#escape = false;
      return;
    }
    if (c === "\\") {
      this.#escape = true;
      this.#keyEscaped = true;
      return;
    }
    if (c !== '"') return;
    const raw = this.slice(this.#keyStart, at);
    if (this.#keyEscaped) try {
      this.#key = JSON.parse(`"${raw}"`);
    } catch (_error) {
      this.fail();
      return;
    }
    else this.#key = raw;
    this.#mode = "colon";
  }
  open(entry) {
    if (!this.#entries.has(this.#key)) this.#order.push(this.#key);
    this.#entries.set(this.#key, entry);
    this.#current = entry;
  }
  beginValue(c, at) {
    if (isWhitespace(c)) return;
    if (c === '"') {
      this.open({
        kind: "string",
        start: at + 1,
        end: -1,
        needsDecoding: false,
        invalidAt: void 0,
        length: void 0,
        text: void 0,
        prefixes: void 0
      });
      this.#escape = false;
      this.#mode = "string";
      return;
    }
    if (c === "}" || c === "," || c === ":" || c === "]") {
      this.fail();
      return;
    }
    this.open({
      kind: "value",
      start: at,
      end: -1,
      parsed: void 0,
      invalid: false
    });
    if (c === "{" || c === "[") {
      this.#mode = "nested";
      this.#nestedEnds = [c === "{" ? "}" : "]"];
      this.#nestedInString = false;
      this.#escape = false;
      return;
    }
    this.#mode = "scalar";
  }
  stepScalar(c, at) {
    if (c !== "," && c !== "}" && !isWhitespace(c)) return;
    this.closeValue(at);
    this.#mode = c === "," ? "key-only" : c === "}" ? "closed" : "comma-or-end";
  }
  stepNested(c, at) {
    if (this.#nestedInString) {
      this.#nestedInString = false;
      return;
    }
    if (c === '"') {
      this.#nestedInString = true;
      return;
    }
    if (c === "{" || c === "[") {
      this.#nestedEnds.push(c === "{" ? "}" : "]");
      return;
    }
    if (c === "}" || c === "]") {
      if (this.#nestedEnds.pop() !== c) {
        this.fail();
        return;
      }
      if (this.#nestedEnds.length === 0) {
        this.closeValue(at + 1);
        this.#mode = "comma-or-end";
      }
    }
  }
  closeValue(end) {
    const entry = this.#current;
    entry.end = end;
    this.#current = null;
  }
};
function assertNever(value, context) {
  const rendered = JSON.stringify(value) ?? String(value);
  throw new Error(`unreachable variant${context ? ` in ${context}` : ""}: ${rendered}`);
}

// src/vendor/util-workspace-path/index.ts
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
function isWindowsStylePath(value) {
  return /^[A-Za-z]:[/\\]/.test(value) || value.startsWith("\\\\");
}
function isAbsoluteWorkspacePath(path) {
  return path.startsWith("/") || isWindowsStylePath(path);
}
function resolveWorkspacePath(cwd, path) {
  if (isAbsoluteWorkspacePath(path)) return path;
  if (cwd === void 0 || cwd === "") return path;
  const separator = isWindowsStylePath(cwd) && cwd.includes("\\") ? "\\" : "/";
  return `${cwd.replace(/[/\\]+$/, "")}${separator}${path.replace(/^(?:\.?[/\\])+/, "")}`;
}
function abbreviateHomePath(path, home) {
  if (home === void 0 || home === "") return path;
  if (isWindowsStylePath(path) || isWindowsStylePath(home)) return path;
  const root = home.replace(/\/+$/, "");
  if (root === "" || root === "/") return path;
  if (path.replace(/\/+$/, "") === root) return "~";
  if (path.startsWith(`${root}/`)) return `~${path.slice(root.length)}`;
  return path;
}
function workspaceTitleOf(path) {
  const trimmed = path.replace(/[/\\]+$/, "");
  const separator = Math.max(trimmed.lastIndexOf("/"), trimmed.lastIndexOf("\\"));
  return trimmed.slice(separator + 1);
}
function fileAddressFor(sessionId, cwd, path) {
  return sessionFileAddress(sessionId, resolveWorkspacePath(cwd, path));
}

// src/browser/client/tree.ts
var UNGROUPED_KEY = "";
function owningGroupKey(workspaces, sessionId) {
  return workspaces.find((workspace) => workspace.sessionIds.includes(sessionId))?.workspaceId ?? UNGROUPED_KEY;
}
function currentRowSessionId(list) {
  let session = Object.values(list.byId).find((row) => (row.retainedBy.mainView ?? 0) > 0);
  const seen2 = /* @__PURE__ */ new Set();
  while ((session?.origin === "subagent" || session?.origin === "side") && session.parentId !== void 0 && !seen2.has(session.id)) {
    seen2.add(session.id);
    const parent = list.byId[session.parentId];
    if (parent === void 0) break;
    session = parent;
  }
  return session?.id;
}
var NO_ATTENTION = { warning: 0, error: 0, done: 0, ongoing: 0 };
var ATTENTION_ORDER = ["warning", "error", "done", "ongoing"];
function attentionKindOf(node2) {
  if (node2.archived || node2.blank) return void 0;
  if (node2.pendingInteraction !== void 0) return "warning";
  if (node2.running || node2.runningSubagentCount > 0) return "ongoing";
  if (node2.completed) return node2.failed ? "error" : "done";
  return void 0;
}
function sumAttention(items) {
  let warning = 0;
  let error = 0;
  let done = 0;
  let ongoing = 0;
  for (const item of items) {
    warning += item.warning;
    error += item.error;
    done += item.done;
    ongoing += item.ongoing;
  }
  return warning + error + done + ongoing === 0 ? NO_ATTENTION : { warning, error, done, ongoing };
}
function leadingAttention(attention) {
  return ATTENTION_ORDER.find((kind) => attention[kind] > 0);
}
function attentionOfNodes(nodes) {
  const counts = { warning: 0, error: 0, done: 0, ongoing: 0 };
  for (const node2 of nodes) {
    const kind = attentionKindOf(node2);
    if (kind !== void 0) counts[kind] += 1;
  }
  return counts.warning + counts.error + counts.done + counts.ongoing === 0 ? NO_ATTENTION : counts;
}
function workspaceLabel(cwd) {
  if (cwd === void 0 || cwd === "") return "";
  const base = workspaceTitleOf(cwd);
  return base !== "" ? base : cwd;
}
function orderByRecency(sessionIds, summaries) {
  return sessionIds.flatMap((id) => {
    const summary = summaries[id];
    if (summary === void 0) return [];
    return [{ id, rank: summary.updatedAt }];
  }).sort((a, b) => {
    if (a.rank !== b.rank) return b.rank - a.rank;
    return a.id < b.id ? -1 : 1;
  }).map((member) => member.id);
}
function reconcileManualOrder(memberIds, savedOrder, summaries, rowState) {
  const members = new Map(memberIds.map((id) => [id, id]));
  const included = /* @__PURE__ */ new Set();
  const ordered = [];
  for (const key of savedOrder ?? []) {
    const id = members.get(key);
    if (id === void 0 || included.has(key)) continue;
    ordered.push(id);
    included.add(key);
  }
  const archived = new Set(rowState?.archivedSessionIds);
  const pins = [];
  for (const sessionId of rowState?.pinnedSessionIds ?? []) {
    const id = members.get(sessionId);
    if (id === void 0 || included.has(id) || archived.has(id) || summaries[id] === void 0) continue;
    pins.push(id);
    included.add(id);
  }
  const ordinary = [];
  const archives = [];
  for (const id of orderByRecency([...members.values()].filter((id2) => !included.has(id2)), summaries)) {
    if (archived.has(id)) archives.push(id);
    else ordinary.push(id);
  }
  return [...pins, ...ordered, ...ordinary, ...archives];
}
function pinCurrentBlank(order, currentBlank) {
  if (currentBlank === void 0) return [...order];
  return [currentBlank, ...order.filter((id) => id !== currentBlank)];
}
function sessionVisible(session, current, archived, archivedFilter) {
  if (session.origin === "subagent" || session.origin === "side") return false;
  if (session.blank && session.id !== current) return false;
  switch (archivedFilter) {
    case "default":
      return !archived.has(session.id);
    case "show":
      return true;
    case "only":
      return archived.has(session.id);
    /* v8 ignore next 2 -- closed-union backstop; only reached if the filter is forged */
    default:
      return assertNever(archivedFilter);
  }
}
function sectionMembers(members, pinned, archived) {
  const placeholders = [];
  const leading = [];
  const rest = [];
  for (const member of members) {
    if (member.blank) placeholders.push(member);
    else if (!archived.has(member.id) && pinned.has(member.id)) leading.push(member);
    else rest.push(member);
  }
  return [...placeholders, ...leading, ...rest];
}
function sessionTitle(session) {
  return session.blank ? "" : session.title?.trim() ?? "";
}
function buildGroup(key, workspaceId, cwd, createdAt, label, members) {
  return { key, workspaceId, cwd, createdAt, label, sessions: [...members] };
}
function orderedUngrouped(members, stored, summaries) {
  const byId = new Map(members.map((session) => [session.id, session]));
  const ids = stored === void 0 ? orderByRecency(members.map((session) => session.id), summaries) : reconcileManualOrder(members.map((session) => session.id), stored, summaries);
  return ids.flatMap((id) => {
    const session = byId.get(id);
    return session === void 0 ? [] : [session];
  });
}
function groupByWorkspace(list, workspaces, archived, archivedFilter, ungroupedOrder) {
  const current = currentRowSessionId(list);
  const groups = [];
  const accounted = /* @__PURE__ */ new Set();
  for (const workspace of workspaces) {
    const members = [];
    for (const id of workspace.sessionIds) {
      const summary = list.byId[id];
      if (summary === void 0) continue;
      accounted.add(id);
      if (!sessionVisible(summary, current, archived, archivedFilter)) continue;
      members.push(summary);
    }
    if (archivedFilter === "only" && members.length === 0) continue;
    groups.push(buildGroup(
      workspace.workspaceId,
      workspace.workspaceId,
      workspace.path,
      Date.parse(workspace.createdAt),
      workspace.title,
      members
    ));
  }
  const stray = list.ids.map((id) => list.byId[id]).filter((s) => s !== void 0 && !accounted.has(s.id) && sessionVisible(s, current, archived, archivedFilter));
  if (stray.length > 0) {
    groups.push(buildGroup(
      UNGROUPED_KEY,
      void 0,
      void 0,
      void 0,
      "",
      orderedUngrouped(stray, ungroupedOrder, list.byId)
    ));
  }
  return groups;
}
function visiblePendingKind(kind) {
  switch (kind) {
    case "approval":
    case "plan-review":
    case "question":
      return kind;
    default:
      return void 0;
  }
}
function runningChildCount(list, parentId, statuses) {
  return list.projectionsBySession[parentId]?.values.subagentCatalog?.reduce(
    (count, child) => count + ((statuses.get(child.id)?.running ?? list.byId[child.id]?.running) === true ? 1 : 0),
    0
  ) ?? 0;
}
function sessionNode(s, list, statuses, pinned, archived) {
  const status = statuses.get(s.id);
  const pendingInteraction = visiblePendingKind(status?.pendingInteraction?.kind);
  const root = selectSessionDirectory(list, s.id);
  return {
    id: s.id,
    title: sessionTitle(s),
    blank: s.blank,
    running: status?.running ?? s.running,
    runningSubagentCount: runningChildCount(list, s.id, statuses),
    completed: status?.completionUnread === true,
    failed: status?.completionFailed === true,
    pinned: !archived.has(s.id) && pinned.has(s.id),
    archived: archived.has(s.id),
    updatedAt: s.updatedAt,
    ...root === void 0 || root === "" ? {} : { cwd: root },
    ...pendingInteraction === void 0 ? {} : { pendingInteraction }
  };
}
function deriveGroups(list, workspaces, rowState, statuses, view) {
  const archived = new Set(rowState.archivedSessionIds);
  const pinned = new Set(rowState.pinnedSessionIds);
  const expandedGroups = new Set(view.expandedGroups);
  const current = currentRowSessionId(list);
  const currentGroup = current === void 0 ? void 0 : owningGroupKey(workspaces, current);
  const groups = [];
  for (const g of groupByWorkspace(list, workspaces, archived, rowState.archivedFilter, view.ungroupedOrder)) {
    const expanded = expandedGroups.has(g.key);
    groups.push({
      key: g.key,
      workspaceId: g.workspaceId,
      cwd: g.cwd,
      createdAt: g.createdAt,
      label: g.label,
      sessionCount: g.sessions.length,
      attention: attentionOfNodes(g.sessions.map((session) => sessionNode(session, list, statuses, pinned, archived))),
      updatedAt: g.sessions.reduce(
        (latest, session) => session.blank || archived.has(session.id) ? latest : Math.max(latest, session.updatedAt),
        g.createdAt ?? 0
      ),
      expanded,
      containsCurrent: g.key === currentGroup,
      sessions: expanded ? sectionMembers(g.sessions, pinned, archived).map((session) => sessionNode(session, list, statuses, pinned, archived)) : []
    });
  }
  return groups;
}
function sessionMemberIds(list) {
  return visibleSessionIds(list, [], "show");
}
function visibleSessionIds(list, archivedSessionIds, archivedFilter) {
  const archived = new Set(archivedSessionIds);
  const current = currentRowSessionId(list);
  return list.ids.filter((id) => {
    const s = list.byId[id];
    return s !== void 0 && sessionVisible(s, current, archived, archivedFilter);
  });
}
function deriveFlat(list, sessionIds, rowState, statuses) {
  const archived = new Set(rowState.archivedSessionIds);
  const pinned = new Set(rowState.pinnedSessionIds);
  const current = currentRowSessionId(list);
  const members = sessionIds.flatMap((id) => {
    const session = list.byId[id];
    return session !== void 0 && sessionVisible(session, current, archived, rowState.archivedFilter) ? [session] : [];
  });
  return sectionMembers(members, pinned, archived).map((session) => sessionNode(session, list, statuses, pinned, archived));
}
function attentionOfList(list, statuses, archivedSessionIds) {
  const archived = new Set(archivedSessionIds);
  const none = /* @__PURE__ */ new Set();
  const nodes = [];
  for (const id of list.ids) {
    const session = list.byId[id];
    if (session !== void 0) nodes.push(sessionNode(session, list, statuses, none, archived));
  }
  return attentionOfNodes(nodes);
}
function workspaceLabels(workspaces) {
  const workspaceBySession = /* @__PURE__ */ new Map();
  for (const workspace of workspaces) {
    for (const sessionId of workspace.sessionIds) {
      if (!workspaceBySession.has(sessionId)) workspaceBySession.set(sessionId, workspace.title);
    }
  }
  return (summary) => workspaceBySession.get(summary.id) ?? workspaceLabel(summary.cwd);
}
function sessionSearchIndex(list, workspaces, archivedSessionIds, archivedFilter, previous) {
  const archived = new Set(archivedSessionIds);
  const current = currentRowSessionId(list);
  const labelOf = workspaceLabels(workspaces);
  const visible = list.ids.filter((id) => {
    const summary = list.byId[id];
    return summary !== void 0 && !summary.blank && sessionVisible(summary, current, archived, archivedFilter);
  });
  const sessions = orderByRecency(visible, list.byId).map((id) => list.byId[id]);
  const keys = (summary) => ({ fuzzy: [sessionTitle(summary), labelOf(summary)], substring: [summary.id] });
  return previous === void 0 ? new TextSearchIndex(sessions, keys) : previous.update(sessions, keys);
}
function deriveSearchResults(list, workspaces, query, archivedSessionIds, archivedFilter, statuses, content, limit, index) {
  if (query.trim() === "") return { items: [], hasMore: false };
  const archived = new Set(archivedSessionIds);
  const current = currentRowSessionId(list);
  const labelOf = workspaceLabels(workspaces);
  const contentBySession = /* @__PURE__ */ new Map();
  for (const item of content.items) {
    if (!contentBySession.has(item.sessionId)) contentBySession.set(item.sessionId, item);
  }
  const orderedLocal = index.search(query);
  const ordered = [];
  const included = /* @__PURE__ */ new Set();
  const include = (summary) => {
    if (included.has(summary.id)) return;
    included.add(summary.id);
    ordered.push(summary);
  };
  for (const summary of orderedLocal) include(summary);
  for (const item of content.items) {
    const summary = list.byId[item.sessionId];
    if (summary !== void 0 && !summary.blank && sessionVisible(summary, current, archived, archivedFilter)) include(summary);
  }
  return {
    items: ordered.slice(0, limit).map((summary) => {
      const match = contentBySession.get(summary.id);
      const status = statuses.get(summary.id);
      const pendingInteraction = visiblePendingKind(status?.pendingInteraction?.kind);
      return {
        id: summary.id,
        title: sessionTitle(summary),
        workspace: labelOf(summary),
        running: status?.running ?? summary.running,
        runningSubagentCount: runningChildCount(list, summary.id, statuses),
        ...pendingInteraction === void 0 ? {} : { pendingInteraction },
        completed: status?.completionUnread === true,
        failed: status?.completionFailed === true,
        archived: archived.has(summary.id),
        ...match === void 0 ? {} : { snippet: match.snippet }
      };
    }),
    hasMore: content.hasMore || ordered.length > limit
  };
}
function folderPath(path) {
  const windows = /^[A-Za-z]:[/\\]/.test(path) || path.startsWith("\\\\");
  return (windows ? path.replaceAll("\\", "/") : path).replace(/\/+$/, "");
}
function owningParentFolder(path, parents) {
  const child = folderPath(path);
  let owner;
  let length = -1;
  for (const parent of parents) {
    const root = folderPath(parent);
    if (root.length > length && child !== root && child.startsWith(`${root}/`)) {
      owner = parent;
      length = root.length;
    }
  }
  return owner;
}

// src/browser/client/rows/Rows.tsx
var import_react5 = require("react");
var import_dsh_client_ui_primitives3 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/browser/client/rows/Rows.module.css
var Rows_default = {
  projectRow: "Rows_projectRow",
  sessionRow: "Rows_sessionRow",
  selected: "Rows_selected",
  dragPreview: "Rows_dragPreview",
  searchResultRow: "Rows_searchResultRow",
  searchResultHeading: "Rows_searchResultHeading",
  searchResultTitle: "Rows_searchResultTitle",
  searchResultMeta: "Rows_searchResultMeta",
  searchResultWorkspace: "Rows_searchResultWorkspace",
  searchResultSnippet: "Rows_searchResultSnippet",
  rowActions: "Rows_rowActions",
  title: "Rows_title",
  slot: "Rows_slot",
  visuallyHidden: "Rows_visuallyHidden",
  folderActive: "Rows_folderActive",
  chevron: "Rows_chevron",
  folder: "Rows_folder",
  arrow: "Rows_arrow",
  arrowOpen: "Rows_arrowOpen",
  projectText: "Rows_projectText",
  renameInput: "Rows_renameInput",
  meta: "Rows_meta",
  time: "Rows_time",
  pinIndicator: "Rows_pinIndicator",
  archived: "Rows_archived",
  dot: "Rows_dot",
  menuOpen: "Rows_menuOpen",
  rowQuickActions: "Rows_rowQuickActions",
  rowResting: "Rows_rowResting",
  timestamp: "Rows_timestamp",
  pinnedAction: "Rows_pinnedAction",
  dropBefore: "Rows_dropBefore",
  dropAfter: "Rows_dropAfter",
  hoverContent: "Rows_hoverContent",
  hoverTitle: "Rows_hoverTitle",
  hoverPath: "Rows_hoverPath",
  hoverTime: "Rows_hoverTime",
  hoverStatus: "Rows_hoverStatus",
  hoverArchived: "Rows_hoverArchived",
  iconButton: "Rows_iconButton"
};

// src/enhancer/ui.tsx
var import_react4 = require("react");
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/enhancer/api.ts
var ROUTE = "/b-workspace-enhancer";
var HEADERS = { "x-b-workspace-enhancer": "1" };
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
    throw new HostError(`The enhancer service answered ${response.status} without JSON.`, response.status);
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
  pluginUpdates: (refresh = false, signal) => request("GET", `/plugin-updates${refresh ? "?refresh=1" : ""}`, void 0, signal),
  pluginUpdate: (name2) => request("POST", "/plugin-update", { name: name2 }),
  apps: (signal) => request("GET", "/apps", void 0, signal),
  connectors: (signal) => request("GET", "/connectors", void 0, signal),
  open: (repo, app, file, reveal = false) => request("POST", "/open", { repo, app, ...file === void 0 ? {} : { file }, reveal }),
  readState: () => request("GET", "/state"),
  writeState: (state) => request("PUT", "/state", state)
};

// src/enhancer/stores.ts
var import_react2 = require("react");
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
  return (0, import_react2.useSyncExternalStore)(source.subscribe, source.get, source.get);
}
var CACHE_KEY = "b-dsh-workspace-enhancer.state.v1";
var LEGACY_CACHE_KEY = "b-dsh-workspace-organizer.state.v1";
var EMPTY = { version: 1, folders: [], placement: {}, folderExpanded: {}, sectionCollapsed: false, levelOrder: {} };
function sanitize(raw) {
  if (typeof raw !== "object" || raw === null) return EMPTY;
  const input = raw;
  const folders2 = Array.isArray(input.folders) ? input.folders.filter((f) => typeof f === "object" && f !== null && typeof f.id === "string" && typeof f.name === "string" && (f.parentId === null || typeof f.parentId === "string") && typeof f.order === "number") : [];
  const ids = new Set(folders2.map((f) => f.id));
  const repaired = folders2.map((f) => f.parentId !== null && !ids.has(f.parentId) ? { ...f, parentId: null } : f);
  const placement = {};
  if (typeof input.placement === "object" && input.placement !== null) {
    for (const [workspaceId, folderId] of Object.entries(input.placement)) {
      if (typeof folderId === "string" && ids.has(folderId)) placement[workspaceId] = folderId;
    }
  }
  const folderExpanded = {};
  if (typeof input.folderExpanded === "object" && input.folderExpanded !== null) {
    for (const [id, open] of Object.entries(input.folderExpanded)) {
      if (typeof open === "boolean" && ids.has(id)) folderExpanded[id] = open;
    }
  }
  const levelOrder = {};
  if (typeof input.levelOrder === "object" && input.levelOrder !== null) {
    for (const [level, order] of Object.entries(input.levelOrder)) {
      if (Array.isArray(order)) levelOrder[level] = order.filter((id) => typeof id === "string");
    }
  }
  return { version: 1, folders: repaired, placement, folderExpanded, sectionCollapsed: input.sectionCollapsed === true, levelOrder };
}
function readCache() {
  try {
    const raw = globalThis.localStorage?.getItem(CACHE_KEY) ?? globalThis.localStorage?.getItem(LEGACY_CACHE_KEY);
    return raw == null ? EMPTY : sanitize(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}
var layout = observable(readCache());
var saveTimer;
var hostAvailable = true;
function commit(next) {
  const clean = sanitize(next);
  layout.set(clean);
  try {
    globalThis.localStorage?.setItem(CACHE_KEY, JSON.stringify(clean));
  } catch {
  }
  if (!hostAvailable) return;
  if (saveTimer !== void 0) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = void 0;
    api.writeState(layout.get()).catch((error) => {
      console.warn("[b-dsh-workspace-enhancer] could not save the folder layout on the Host", error);
    });
  }, 400);
}
async function loadLayout() {
  try {
    const state = await api.readState();
    const clean = sanitize(state);
    layout.set(clean);
    try {
      globalThis.localStorage?.setItem(CACHE_KEY, JSON.stringify(clean));
    } catch {
    }
    hostAvailable = true;
  } catch (error) {
    hostAvailable = false;
    console.warn("[b-dsh-workspace-enhancer] Host layout unavailable; using this browser's copy", error);
  }
}
function flushLayout() {
  if (saveTimer === void 0) return;
  clearTimeout(saveTimer);
  saveTimer = void 0;
  api.writeState(layout.get()).catch(() => {
  });
}
function newId() {
  return `f-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
function descendantsOf(state, id) {
  const out = /* @__PURE__ */ new Set();
  const walk = (parent) => {
    for (const folder of state.folders) {
      if (folder.parentId === parent && !out.has(folder.id)) {
        out.add(folder.id);
        walk(folder.id);
      }
    }
  };
  walk(id);
  return out;
}
function childFolders(state, parentId) {
  return state.folders.filter((folder) => folder.parentId === parentId).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}
function folderPath2(state, id) {
  const names = [];
  const byId = new Map(state.folders.map((f) => [f.id, f]));
  for (let folder = byId.get(id); folder !== void 0; folder = folder.parentId === null ? void 0 : byId.get(folder.parentId)) {
    names.unshift(folder.name);
    if (names.length > 32) break;
  }
  return names.join(" / ");
}
var folders = {
  create(name2, parentId, placeWorkspaceId) {
    const state = layout.get();
    const id = newId();
    const siblings = childFolders(state, parentId);
    const order = siblings.length === 0 ? 0 : Math.max(...siblings.map((f) => f.order)) + 1;
    const placement = placeWorkspaceId === void 0 ? state.placement : { ...state.placement, [placeWorkspaceId]: id };
    const folderExpanded = parentId === null ? state.folderExpanded : { ...state.folderExpanded, [parentId]: true };
    commit({ ...state, folders: [...state.folders, { id, name: name2.trim(), parentId, order }], placement, folderExpanded });
    return id;
  },
  rename(id, name2) {
    const state = layout.get();
    commit({ ...state, folders: state.folders.map((f) => f.id === id ? { ...f, name: name2.trim() } : f) });
  },
  /** Delete one folder; its subfolders and Workspaces move up to its parent. */
  remove(id) {
    const state = layout.get();
    const target = state.folders.find((f) => f.id === id);
    if (target === void 0) return;
    const parent = target.parentId;
    const nextFolders = state.folders.filter((f) => f.id !== id).map((f) => f.parentId === id ? { ...f, parentId: parent } : f);
    const placement = {};
    for (const [workspaceId, folderId] of Object.entries(state.placement)) {
      if (folderId !== id) placement[workspaceId] = folderId;
      else if (parent !== null) placement[workspaceId] = parent;
    }
    const { [id]: _dropped, ...folderExpanded } = state.folderExpanded;
    commit({ ...state, folders: nextFolders, placement, folderExpanded });
  },
  /** Move a folder under another (null = top level); refuses to create a loop. */
  move(id, parentId) {
    const state = layout.get();
    if (parentId === id || parentId !== null && descendantsOf(state, id).has(parentId)) return;
    const siblings = childFolders(state, parentId).filter((f) => f.id !== id);
    const order = siblings.length === 0 ? 0 : Math.max(...siblings.map((f) => f.order)) + 1;
    commit({ ...state, folders: state.folders.map((f) => f.id === id ? { ...f, parentId, order } : f) });
  },
  place(workspaceId, folderId) {
    const state = layout.get();
    const placement = { ...state.placement };
    if (folderId === null) delete placement[workspaceId];
    else placement[workspaceId] = folderId;
    const folderExpanded = folderId === null ? state.folderExpanded : { ...state.folderExpanded, [folderId]: true };
    commit({ ...state, placement, folderExpanded });
  },
  setExpanded(id, expanded) {
    const state = layout.get();
    commit({ ...state, folderExpanded: { ...state.folderExpanded, [id]: expanded } });
  },
  setSectionCollapsed(collapsed) {
    commit({ ...layout.get(), sectionCollapsed: collapsed });
  },
  /** Save the manual order of some levels, leaving the others as they are. */
  setLevelOrders(orders) {
    const state = layout.get();
    commit({ ...state, levelOrder: { ...state.levelOrder, ...Object.fromEntries(Object.entries(orders).map(([level, ids]) => [level, [...ids]])) } });
  },
  /** Forget every manual order (Order by went back to Last updated). */
  clearLevelOrders() {
    const state = layout.get();
    if (Object.keys(state.levelOrder).length > 0) commit({ ...state, levelOrder: {} });
  }
};
var levelBridge = { shown: {}, levelOf: /* @__PURE__ */ new Map(), orderBy: "updated", toManual: () => {
} };
function canMoveItem(itemId, delta) {
  const level = levelBridge.levelOf.get(itemId);
  const shown = level === void 0 ? void 0 : levelBridge.shown[level];
  const at = shown?.indexOf(itemId) ?? -1;
  return shown !== void 0 && at !== -1 && shown[at + delta] !== void 0;
}
function moveItem(itemId, delta) {
  const level = levelBridge.levelOf.get(itemId);
  const shown = level === void 0 ? void 0 : levelBridge.shown[level];
  if (level === void 0 || shown === void 0 || !canMoveItem(itemId, delta)) return;
  const at = shown.indexOf(itemId);
  const next = [...shown];
  [next[at], next[at + delta]] = [next[at + delta], next[at]];
  if (levelBridge.orderBy === "updated") {
    levelBridge.toManual();
    folders.setLevelOrders({ ...levelBridge.shown, [level]: next });
  } else {
    folders.setLevelOrders({ [level]: next });
  }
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
    console.warn("[b-dsh-workspace-enhancer] git status unavailable", error);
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
      console.warn("[b-dsh-workspace-enhancer] refresh failed", error);
    }
  }
};
var dialog = observable(null);
var panelTarget = observable(null);
var pluginUpdates = observable({ phase: "idle", data: null });
var pluginCheck = null;
function checkPluginUpdates(force = false) {
  if (pluginCheck !== null) return pluginCheck;
  const before = pluginUpdates.get();
  pluginUpdates.set({ ...before, phase: before.data === null ? "checking" : "ready" });
  pluginCheck = api.pluginUpdates(force).then((data) => {
    pluginUpdates.set({ phase: "ready", data });
  }).catch((error) => {
    console.warn("[b-dsh-workspace-enhancer] plugin update check failed", error);
    pluginUpdates.set({ phase: pluginUpdates.get().data === null ? "error" : "ready", data: pluginUpdates.get().data });
  }).finally(() => {
    pluginCheck = null;
  });
  return pluginCheck;
}
function startPluginUpdates() {
  const START_DELAY_MS = 4e3;
  const EVERY_MS = 15 * 6e4;
  const STALE_MS2 = 10 * 6e4;
  const first = setTimeout(() => {
    void checkPluginUpdates();
  }, START_DELAY_MS);
  const timer = setInterval(() => {
    if (document.visibilityState === "visible") void checkPluginUpdates();
  }, EVERY_MS);
  const onVisible = () => {
    const at = pluginUpdates.get().data?.checkedAt;
    if (document.visibilityState === "visible" && (at === void 0 || Date.now() - at > STALE_MS2)) void checkPluginUpdates();
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearTimeout(first);
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}
var pluginUpdateRun = observable({ name: null, outcomes: {} });
async function updatePlugin(name2) {
  const { [name2]: _forgotten, ...rest } = pluginUpdateRun.get().outcomes;
  pluginUpdateRun.set({ name: name2, outcomes: rest });
  let outcome;
  try {
    outcome = await api.pluginUpdate(name2);
  } catch (error) {
    outcome = { ok: false, restartRequired: false, message: error instanceof Error ? error.message : String(error) };
  }
  pluginUpdateRun.set({ name: null, outcomes: { ...pluginUpdateRun.get().outcomes, [name2]: outcome } });
  await checkPluginUpdates(true);
  return outcome;
}
async function updatePlugins(names) {
  for (const name2 of names) await updatePlugin(name2);
}
function forgetUpdateOutcomes() {
  pluginUpdateRun.set({ name: pluginUpdateRun.get().name, outcomes: {} });
}

// src/enhancer/runtime.ts
var import_react3 = require("react");
var NS = "bWorkspaceEnhancer";
var runtime = { locale: void 0, contextMenus: void 0, get: () => void 0 };
function uiWorkspace() {
  return runtime.get("uiWorkspace");
}
function workspacesService() {
  return runtime.get("workspaces");
}
var en = {
  "meta.title": "Workspace Enhancer",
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
  "versions.tab": "Updates",
  "versions.col.action": "Action",
  "updates.action": "Update",
  "updates.updating": "Updating…",
  "updates.updateAll": "Update all ({n})",
  "updates.open": "Open",
  "updates.tip.replace": "Replace {from} with {to}. DSH removes the old version and installs the new one, and puts the old one back if that fails.",
  "updates.tip.link": "Pull the new commits from GitHub into the plugin’s folder. Fast-forward only: nothing is merged or forced.",
  "updates.block.diverged": "This folder has commits GitHub does not, so it cannot be fast-forwarded. Use the workspace’s Git menu.",
  "updates.block.no-new-version": "GitHub has new commits but no new version number, so DSH cannot install it as an update.",
  "updates.block.unknown-spec": "DSH cannot update this one from here.",
  "versions.checking": "Checking…",
  "versions.checkAgain": "Check again",
  "versions.unavailable": "DSH’s plugin manager is not running, so versions cannot be compared.",
  "versions.empty": "No installed plugins to compare yet.",
  "versions.col.plugin": "Plugin",
  "versions.col.installed": "Installed",
  "versions.col.newest": "Newest",
  "versions.col.status": "Status",
  "versions.col.source": "Installed from",
  "versions.status.update": "Update available",
  "versions.status.current": "Up to date",
  "versions.status.unknown": "Could not check",
  "versions.status.untracked": "Not compared",
  "versions.source.registry": "npm",
  "versions.source.git": "GitHub",
  "versions.source.link": "Local folder",
  "versions.source.other": "Other",
  "versions.newCommits": "{n} new commits",
  "versions.newCommit.one": "1 new commit",
  "versions.newerCommit": "newer commit {c}",
  "versions.badge.newest": "Newest: {v}",
  "versions.badge.latest": "Latest version",
  "versions.how.title": "How each is compared",
  "versions.how.registry": "npm: the newest published version that works with this DSH. Update replaces the installed version with it.",
  "versions.how.git": "GitHub: the repository’s newest commit and the version it carries. Update replaces the installed version with it, and needs a new version number.",
  "versions.how.link": "Local folder: whether GitHub has commits your folder does not. Update pulls them into the folder (fast-forward only), then reload or restart DSH to run the new code.",
  "plugins.upToDate": "All {n} plugins are up to date",
  "plugins.updates": "{n} plugins have a newer version",
  "plugins.unknown": "{n} could not be checked",
  "plugins.more": "…and {n} more",
  "plugins.checked": "Checked {when}",
  "plugins.failed": "Could not check whether the plugins are up to date",
  "plugins.line.registry": "{title}: {from} → {to}",
  "plugins.line.git": "{title}: newer commit {to} on GitHub",
  "plugins.line.link": "{title}: {commits} on GitHub",
  "plugins.line.linkVersion": "{title}: {commits} on GitHub ({from} → {to})",
  "attention.warning": "{n} waiting for you",
  "attention.error": "{n} failed",
  "attention.done": "{n} finished, not viewed yet",
  "attention.ongoing": "{n} running",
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
  "time.days": "{n} d ago",
  "overview.tab": "Workspace",
  "overview.eyebrow": "Workspace overview",
  "overview.refresh": "Refresh",
  "overview.openSide": "Open in right sidebar",
  "overview.cantOpen": "Could not open the Workspace overview in the right sidebar.",
  "overview.guide": "This session's workspace — its git state — and the Connectors in this profile, in one place.",
  "overview.git.title": "Git",
  "overview.git.open": "Git changes",
  "overview.git.repoCount": "{n} repos",
  "overview.git.repoCountOne": "{n} repo",
  "overview.repo.changes": "View changes",
  "overview.connectors.title": "Connectors",
  "overview.connectors.hint": "DSH Connectors for this profile — not tied to one workspace.",
  "overview.connectors.open": "Open Connectors",
  "overview.connectors.official": "Official connectors",
  "overview.connectors.officialUnavailable": "Official connector status is not available right now.",
  "overview.connectors.custom": "Custom MCP servers",
  "overview.connectors.customUnavailable": "Custom MCP servers are not available in this profile.",
  "overview.connectors.disabled": "The Connectors bundle is off. Turn it on in Plugins → Connectors to see and manage MCP servers.",
  "overview.connectors.none": "No custom MCP servers yet.",
  "overview.connectors.loading": "Reading connectors…",
  "overview.connectors.error": "Could not read the connectors.",
  "overview.connectors.retry": "Try again",
  "overview.connectors.on": "On",
  "overview.connectors.off": "Off",
  "overview.connectors.missing": "Not installed",
  "overview.connectors.failed": "Failed",
  "overview.connectors.unknown": "Unknown",
  "overview.connectors.transport.http": "Remote (HTTP)",
  "overview.connectors.transport.stdio": "Local command",
  "overview.connectors.openFailed": "Could not open the Connectors page.",
  "connector.feishu": "Feishu",
  "connector.wecom": "WeCom",
  "connector.dingtalk": "DingTalk",
  "connector.tencent-meeting": "Tencent Meeting",
  "connector.notion": "Notion",
  "connector.tencent-docs": "Tencent Docs",
  "connector.linear": "Linear"
};
var zh = {
  "meta.title": "工作区增强",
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
  "versions.tab": "更新",
  "versions.col.action": "操作",
  "updates.action": "更新",
  "updates.updating": "正在更新…",
  "updates.updateAll": "全部更新（{n}）",
  "updates.open": "打开",
  "updates.tip.replace": "把 {from} 换成 {to}。DSH 会先移除旧版本再安装新版本，失败时会装回旧版本。",
  "updates.tip.link": "把 GitHub 上的新提交拉到插件所在文件夹。只做快进：不会合并，也不会强制。",
  "updates.block.diverged": "这个文件夹里有 GitHub 上没有的提交，无法快进。请用工作区的 Git 菜单。",
  "updates.block.no-new-version": "GitHub 上有新提交，但版本号没变，DSH 无法把它当作更新安装。",
  "updates.block.unknown-spec": "DSH 无法在这里更新它。",
  "versions.checking": "正在检查…",
  "versions.checkAgain": "重新检查",
  "versions.unavailable": "DSH 的插件管理器没有运行，无法比较版本。",
  "versions.empty": "还没有可比较的已安装插件。",
  "versions.col.plugin": "插件",
  "versions.col.installed": "当前版本",
  "versions.col.newest": "最新版本",
  "versions.col.status": "状态",
  "versions.col.source": "安装来源",
  "versions.status.update": "可更新",
  "versions.status.current": "已是最新",
  "versions.status.unknown": "无法检查",
  "versions.status.untracked": "未比较",
  "versions.source.registry": "npm",
  "versions.source.git": "GitHub",
  "versions.source.link": "本地文件夹",
  "versions.source.other": "其他",
  "versions.newCommits": "{n} 个新提交",
  "versions.newCommit.one": "1 个新提交",
  "versions.newerCommit": "更新的提交 {c}",
  "versions.badge.newest": "最新：{v}",
  "versions.badge.latest": "已是最新版",
  "versions.how.title": "各自怎么比较",
  "versions.how.registry": "npm：与当前 DSH 兼容的、最新发布的版本。“更新”会用它替换已安装的版本。",
  "versions.how.git": "GitHub：仓库最新的提交及其版本号。“更新”会用它替换已安装的版本，且需要版本号变高。",
  "versions.how.link": "本地文件夹：GitHub 上是否有你的文件夹没有的提交。“更新”会把它们拉进文件夹（只做快进），之后重新加载或重启 DSH 才会运行新代码。",
  "plugins.upToDate": "{n} 个插件都是最新版",
  "plugins.updates": "{n} 个插件有新版本",
  "plugins.unknown": "{n} 个无法检查",
  "plugins.more": "……还有 {n} 个",
  "plugins.checked": "{when}检查",
  "plugins.failed": "无法检查插件是否为最新版",
  "plugins.line.registry": "{title}：{from} → {to}",
  "plugins.line.git": "{title}：GitHub 上有新提交 {to}",
  "plugins.line.link": "{title}：GitHub 上有 {commits}",
  "plugins.line.linkVersion": "{title}：GitHub 上有 {commits}（{from} → {to}）",
  "attention.warning": "{n} 个在等你处理",
  "attention.error": "{n} 个出错了",
  "attention.done": "{n} 个已完成，还没看",
  "attention.ongoing": "{n} 个正在运行",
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
  "time.days": "{n} 天前",
  "overview.tab": "工作区",
  "overview.eyebrow": "工作区概览",
  "overview.refresh": "刷新",
  "overview.openSide": "在右侧栏打开",
  "overview.cantOpen": "无法在右侧栏打开工作区概览。",
  "overview.guide": "在一个页面里查看当前会话工作区的 Git 状态，以及此配置文件的连接器。",
  "overview.git.title": "Git",
  "overview.git.open": "Git 改动",
  "overview.git.repoCount": "{n} 个仓库",
  "overview.git.repoCountOne": "{n} 个仓库",
  "overview.repo.changes": "查看改动",
  "overview.connectors.title": "连接器",
  "overview.connectors.hint": "当前配置文件的 DSH 连接器——属于整个配置文件，不属于某个工作区。",
  "overview.connectors.open": "打开连接器",
  "overview.connectors.official": "官方连接器",
  "overview.connectors.officialUnavailable": "暂时读不到官方连接器的状态。",
  "overview.connectors.custom": "自定义 MCP 服务器",
  "overview.connectors.customUnavailable": "此配置文件中无法使用自定义 MCP 服务器。",
  "overview.connectors.disabled": "连接器功能未开启。请在“插件 → 连接器”中开启，以查看和管理 MCP 服务器。",
  "overview.connectors.none": "还没有自定义 MCP 服务器。",
  "overview.connectors.loading": "正在读取连接器…",
  "overview.connectors.error": "读取连接器失败。",
  "overview.connectors.retry": "重试",
  "overview.connectors.on": "已开启",
  "overview.connectors.off": "已关闭",
  "overview.connectors.missing": "未安装",
  "overview.connectors.failed": "启动失败",
  "overview.connectors.unknown": "未知",
  "overview.connectors.transport.http": "远程（HTTP）",
  "overview.connectors.transport.stdio": "本地命令",
  "overview.connectors.openFailed": "无法打开连接器页面。",
  "connector.feishu": "飞书",
  "connector.wecom": "企业微信",
  "connector.dingtalk": "钉钉",
  "connector.tencent-meeting": "腾讯会议",
  "connector.notion": "Notion",
  "connector.tencent-docs": "腾讯文档",
  "connector.linear": "Linear"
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
  (0, import_react3.useSyncExternalStore)(subscribeLocale, () => localeVersion, () => localeVersion);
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
  const snapshot2 = (0, import_react3.useSyncExternalStore)(
    (listener) => list?.subscribe(listener) ?? (() => {
    }),
    () => list?.getSnapshot() ?? {},
    () => list?.getSnapshot() ?? {}
  );
  if (sessionId === void 0) return void 0;
  return snapshot2.byId?.[sessionId]?.cwd;
}
function relativeTime(epoch) {
  if (epoch === null) return "";
  const seconds = Math.max(0, (Date.now() - epoch) / 1e3);
  if (seconds < 60) return tr("time.justNow");
  if (seconds < 3600) return tr("time.minutes", { n: Math.floor(seconds / 60) });
  if (seconds < 86400) return tr("time.hours", { n: Math.floor(seconds / 3600) });
  return tr("time.days", { n: Math.floor(seconds / 86400) });
}
var PANEL_KIND = "b-enhancer-git";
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
    console.warn("[b-dsh-workspace-enhancer] could not open the Git page", error);
    if (/no session surface/i.test(message)) notify(tr("panel.needSession"), false);
    else notify(tr("panel.cantOpen"), false, message);
  }
}
function openConnectorsPage() {
  const nav = runtime.get("pluginNavigation");
  const layout2 = runtime.get("layout");
  let opened = false;
  try {
    if (typeof nav?.openList === "function") {
      nav.openList();
      opened = true;
    }
  } catch {
  }
  if (!opened) {
    try {
      layout2?.selectPanel?.("plugins");
      opened = layout2 !== void 0 && typeof layout2.selectPanel === "function";
    } catch {
    }
  }
  if (!opened) {
    notify(tr("overview.connectors.openFailed"), false, "The Plugins page is not available (pluginNavigation / layout).");
    return;
  }
  let tries = 0;
  const pickConnectorsTab = () => {
    tries += 1;
    const byId = document.querySelector('[role="tab"][id$="-connectors"]');
    let tab = byId;
    if (tab === null) {
      const labels = ["Connectors", "连接器"];
      tab = [...document.querySelectorAll('[role="tab"]')].find((node2) => labels.includes((node2.textContent ?? "").trim())) ?? null;
    }
    if (tab !== null) {
      tab.click();
      return;
    }
    if (tries < 25) setTimeout(pickConnectorsTab, 100);
  };
  setTimeout(pickConnectorsTab, 60);
}

// src/enhancer/levels.ts
var TOP_LEVEL = "top";
var folderItem = (folderId) => `f:${folderId}`;
var workspaceItem = (workspaceId) => `w:${workspaceId}`;
var folderLevel = (folderId) => `f:${folderId}`;
var workspaceLevel = (workspaceId) => `w:${workspaceId}`;
function orderLevel(items, mode, saved) {
  if (mode === "updated") {
    return [...items].sort((a, b) => b.updatedAt - a.updatedAt || Number(b.folder) - Number(a.folder));
  }
  if (saved === void 0) return [...items];
  const rank = new Map(saved.map((id, index) => [id, index]));
  const known = items.filter((item) => rank.has(item.id)).sort((a, b) => rank.get(a.id) - rank.get(b.id));
  const fresh = items.filter((item) => !rank.has(item.id));
  return [...fresh, ...known];
}
function moveWithin(order, id, over, half) {
  if (id === over || !order.includes(id) || !order.includes(over)) return null;
  const rest = order.filter((entry) => entry !== id);
  const at = rest.indexOf(over) + (half === "after" ? 1 : 0);
  const next = [...rest.slice(0, at), id, ...rest.slice(at)];
  return next.every((entry, index) => entry === order[index]) ? null : next;
}
function dropZone(offsetY, height) {
  if (height <= 0) return "into";
  const ratio = offsetY / height;
  return ratio < 0.28 ? "before" : ratio > 0.72 ? "after" : "into";
}

// src/enhancer/ui.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var GIT_TARGET = "b-enhancer-git";
var FOLDER_TARGET = "b-enhancer-folder";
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
var Arrow = ({ up }) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: up ? "M5 1.5 L5 8.5 M2 4.5 L5 1.5 L8 4.5" : "M5 8.5 L5 1.5 M2 5.5 L5 8.5 L8 5.5", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }) });
var Pencil = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "5", cy: "5", r: "3", fill: "currentColor" }) });
var Check = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M2 5.2 L4.2 7.4 L8 2.8", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) });
var Bang = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M5 1.5 L5 6", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" }),
  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "5", cy: "8.3", r: "0.9", fill: "currentColor" })
] });
var Spinner = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { className: "bwe-spin", width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M5 1 A4 4 0 1 1 1 5", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }) });
var Ring = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "5", cy: "5", r: "3.2", fill: "none", stroke: "currentColor", strokeWidth: "1.2" }) });
function BadgeBody({ repos, busy }) {
  const tokens = tokensOf(repos);
  const pieces = [];
  if (busy) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwe-token", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Spinner, {}) }, "busy"));
  if (tokens.problem) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwe-token", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Bang, {}) }, "problem"));
  if (tokens.behind > 0) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwe-token", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Arrow, { up: false }),
    tokens.behind
  ] }, "behind"));
  if (tokens.dirty > 0) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwe-token", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Pencil, {}),
    tokens.dirty
  ] }, "dirty"));
  if (tokens.ahead > 0) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwe-token", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Arrow, { up: true }),
    tokens.ahead
  ] }, "ahead"));
  else if (tokens.noUpstream) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwe-token", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Arrow, { up: true }) }, "pub"));
  if (pieces.length === 0) pieces.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwe-token", children: tokens.local ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Ring, {}) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Check, {}) }, "state"));
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: pieces });
}
var TONE = {
  clean: "bwe-tone-ok",
  behind: "bwe-tone-info",
  ahead: "bwe-tone-warn",
  dirty: "bwe-tone-warn",
  diverged: "bwe-tone-bad",
  conflict: "bwe-tone-bad",
  "no-upstream": "bwe-tone-warn",
  "no-remote": "bwe-tone-quiet",
  error: "bwe-tone-bad",
  none: "bwe-tone-quiet"
};
function openGitMenu(event, workspaceId, title) {
  event.preventDefault();
  event.stopPropagation();
  const rect = event.currentTarget.getBoundingClientRect();
  runtime.contextMenus?.open(
    { kind: GIT_TARGET, value: { workspaceId, displayTitle: title } },
    { x: rect.left, y: rect.bottom + 2 }
  );
}
function GitBadge({ workspaceId, title }) {
  useTr();
  const snapshot2 = useObservable(git);
  if (workspaceId === void 0) return null;
  const entry = snapshot2.byWorkspace[workspaceId];
  if (entry === void 0 || entry.repos.length === 0) return null;
  const busy = entry.repos.some((repo) => repo.busy !== null || snapshot2.pending[repo.id] !== void 0);
  const state = entry.summary.state;
  const status = entry.repos.length === 1 ? repoDetailParts(entry.repos[0]).join(" · ") : entry.repos.map((repo) => `${repo.relative || repo.name}: ${repoDetailParts(repo).join(", ")}`).join("\n");
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "button",
    {
      type: "button",
      className: clsx_default("bwe-badge", TONE[state]),
      title: `${status}
${tr("git.badge.hint")}`,
      "aria-label": tr("git.badge.aria", { name: title, status }),
      onClick: (event) => {
        event.preventDefault();
        event.stopPropagation();
        openChangesPage({ path: entry.path, label: title });
      },
      onContextMenu: (event) => {
        openGitMenu(event, workspaceId, title);
      },
      onPointerDown: (event) => {
        event.stopPropagation();
      },
      draggable: false,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BadgeBody, { repos: entry.repos, busy }),
        entry.repos.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "bwe-count", children: [
          "×",
          entry.repos.length
        ] })
      ]
    }
  );
}
function attentionText(attention) {
  return ATTENTION_ORDER.filter((kind) => attention[kind] > 0).map((kind) => tr(`attention.${kind}`, { n: attention[kind] })).join(" · ");
}
function AttentionMark({ attention, variant }) {
  useTr();
  const state = leadingAttention(attention);
  if (state === void 0) return null;
  const text = attentionText(attention);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: clsx_default("bwe-attn", `bwe-attn-${variant}`), role: "img", "aria-label": text, title: text, "data-attention": state, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.StateDot, { state: state === "warning" ? "warning" : state === "error" ? "error" : state === "done" ? "done" : "ongoing", size: variant === "icon" ? 8 : 10 }),
    variant === "inline" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwe-attnCount", children: attention[state] })
  ] });
}
function FolderRow(props) {
  const t = useTr();
  const snapshot2 = useObservable(git);
  const [dropHover, setDropHover] = (0, import_react4.useState)(false);
  const { folderId, name: name2, expanded, depth, workspaceIds } = props;
  const repos = (0, import_react4.useMemo)(
    () => workspaceIds.flatMap((id) => snapshot2.byWorkspace[id]?.repos ?? []),
    [snapshot2.byWorkspace, workspaceIds]
  );
  const target = { kind: FOLDER_TARGET, value: { folderId, displayTitle: name2 } };
  const zoneOf = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return dropZone(event.clientY - rect.top, rect.height);
  };
  const onDragOver = (event) => {
    const zone = zoneOf(event);
    if (zone !== "into" && props.reorder !== void 0) {
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = "move";
      if (dropHover) setDropHover(false);
      props.reorder.hover(zone);
      return;
    }
    if (!props.acceptsDrop) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
    if (!dropHover) setDropHover(true);
  };
  const onDrop = (event) => {
    const zone = zoneOf(event);
    if (zone !== "into" && props.reorder !== void 0) {
      event.preventDefault();
      event.stopPropagation();
      setDropHover(false);
      props.reorder.drop(zone);
      return;
    }
    if (!props.acceptsDrop) return;
    event.preventDefault();
    event.stopPropagation();
    setDropHover(false);
    props.onDropWorkspace();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      className: clsx_default(Rows_default.projectRow, "bwe-folderRow", dropHover && "bwe-dropTarget"),
      style: { "--dsh-workspace-indent": `${depth * 12}px` },
      "data-row-key": `folder:${folderId}`,
      role: "treeitem",
      "aria-expanded": expanded,
      title: t("folder.count", { n: workspaceIds.length }),
      onClick: () => {
        folders.setExpanded(folderId, !expanded);
      },
      draggable: props.drag !== void 0,
      onDragStart: props.drag === void 0 ? void 0 : (event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", `folder:${folderId}`);
        props.drag?.start();
      },
      onDragEnd: () => {
        props.drag?.end();
      },
      onDragOver,
      onDragLeave: () => {
        setDropHover(false);
      },
      onDrop,
      ...props.getTriggerProps(target),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: clsx_default(Rows_default.slot, Rows_default.folder, "bwe-folderIcon", "bwe-slotHost", props.containsCurrent && !expanded && Rows_default.folderActive), children: [
          expanded ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.IconFolderOpenRegular, {}) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.IconFolderCloseRegular, {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(AttentionMark, { attention: props.attention, variant: "icon" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: clsx_default(Rows_default.slot, Rows_default.chevron, "bwe-slotHost"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.IconTriangleRightFillRegular, { className: clsx_default(Rows_default.arrow, expanded && Rows_default.arrowOpen) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(AttentionMark, { attention: props.attention, variant: "icon" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: Rows_default.projectText, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: clsx_default(Rows_default.title, "bwe-folderTitle"), children: name2 }) }),
        !expanded && workspaceIds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwe-folderCount", children: workspaceIds.length }),
        repos.length > 0 && !expanded && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: clsx_default("bwe-badge", "bwe-badgeStatic", TONE[worstState(repos.map((r2) => r2.state))]), "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BadgeBody, { repos, busy: false }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: Rows_default.rowActions, children: props.renderMenuButton(target, t("folder.menu", { name: name2 }), "row") })
      ]
    }
  );
}
function SectionFoldButton({ label, labelClassName, attention }) {
  const t = useTr();
  const collapsed = useObservable(layout).sectionCollapsed;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "button",
    {
      type: "button",
      className: clsx_default(labelClassName, "bwe-sectionFold"),
      "aria-expanded": !collapsed,
      title: collapsed ? t("section.unfold") : t("section.fold"),
      onClick: () => {
        folders.setSectionCollapsed(!collapsed);
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.IconTriangleRightFillRegular, { className: clsx_default("bwe-sectionArrow", !collapsed && "bwe-sectionArrowOpen") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: label }),
        attention !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(AttentionMark, { attention, variant: "inline" })
      ]
    }
  );
}
function FolderNameDialog({ mode, folderId, parentId, placeWorkspaceId }) {
  const t = useTr();
  const state = useObservable(layout);
  const existing = folderId === void 0 ? void 0 : state.folders.find((f) => f.id === folderId);
  const [draft, setDraft] = (0, import_react4.useState)(existing?.name ?? "");
  const composing = (0, import_react4.useRef)(false);
  const trimmed = draft.trim();
  const blocked = trimmed === "" || trimmed.length > 80 || mode === "rename" && trimmed === existing?.name;
  const close = () => {
    dialog.set(null);
  };
  const confirm = () => {
    if (blocked) return;
    if (mode === "new") folders.create(trimmed, parentId ?? null, placeWorkspaceId);
    else if (folderId !== void 0) folders.rename(folderId, trimmed);
    close();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    import_dsh_client_ui_primitives2.Modal,
    {
      open: true,
      onClose: close,
      closeLabel: t("close"),
      title: mode === "new" ? t("folder.dialog.newTitle") : t("folder.dialog.renameTitle"),
      footer: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { variant: "outline", onClick: close, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { variant: "primary", disabled: blocked, onClick: confirm, children: mode === "new" ? t("folder.dialog.create") : t("folder.dialog.save") })
      ] }),
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "input",
        {
          className: "bwe-input",
          value: draft,
          maxLength: 80,
          placeholder: t("folder.dialog.placeholder"),
          "aria-label": t("folder.dialog.name"),
          "data-modal-autofocus": true,
          onFocus: (e) => {
            e.target.select();
          },
          onChange: (e) => {
            setDraft(e.target.value);
          },
          onCompositionStart: () => {
            composing.current = true;
          },
          onCompositionEnd: () => {
            composing.current = false;
          },
          onKeyDown: (e) => {
            if (e.key === "Enter" && !composing.current) {
              e.preventDefault();
              confirm();
            }
          }
        }
      )
    }
  );
}
function FolderDeleteDialog({ folderId }) {
  const t = useTr();
  const state = useObservable(layout);
  const folder = state.folders.find((f) => f.id === folderId);
  const close = () => {
    dialog.set(null);
  };
  if (folder === void 0) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    import_dsh_client_ui_primitives2.Modal,
    {
      open: true,
      onClose: close,
      closeLabel: t("close"),
      title: t("folder.dialog.deleteTitle", { name: folder.name }),
      description: t("folder.dialog.deleteBody"),
      footer: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { variant: "outline", onClick: close, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { variant: "outline", className: "bwe-danger", onClick: () => {
          folders.remove(folderId);
          close();
        }, children: t("folder.dialog.delete") })
      ] }),
      children: null
    }
  );
}
var FILE_LIMIT = 12;
function CommitDialog({ repo, repoLabel: repoLabel2, pushAfter }) {
  const t = useTr();
  const [files, setFiles] = (0, import_react4.useState)(null);
  const [loadError, setLoadError] = (0, import_react4.useState)(null);
  const [message, setMessage] = (0, import_react4.useState)("");
  const [busy, setBusy] = (0, import_react4.useState)(false);
  (0, import_react4.useEffect)(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    import_dsh_client_ui_primitives2.Modal,
    {
      open: true,
      onClose: close,
      closeLabel: t("close"),
      title: t("commit.title", { name: repoLabel2 }),
      description: t("commit.description"),
      footer: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { variant: "outline", disabled: busy, onClick: close, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { variant: "outline", disabled: blocked, onClick: () => {
          void run(false);
        }, children: t("commit.confirm") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { variant: "primary", disabled: blocked, onClick: () => {
          void run(true);
        }, children: t("commit.confirmPush") })
      ] }),
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "bwe-commit", children: [
        loadError !== null && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwe-error", role: "alert", children: loadError }),
        files === null && loadError === null && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwe-muted", children: t("commit.loading") }),
        files !== null && files.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "bwe-muted", children: t("commit.none") }),
        files !== null && files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("ul", { className: "bwe-files", children: [
          files.slice(0, FILE_LIMIT).map((file) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { className: "bwe-file", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: clsx_default("bwe-fileKind", `bwe-kind-${file.kind}`), children: file.kind[0].toUpperCase() }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "bwe-filePath", title: file.path, children: file.path })
          ] }, file.path)),
          files.length > FILE_LIMIT && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { className: "bwe-muted", children: t("commit.more", { n: files.length - FILE_LIMIT }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "textarea",
          {
            className: "bwe-input bwe-textarea",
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
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    import_dsh_client_ui_primitives2.Modal,
    {
      open: true,
      onClose: close,
      closeLabel: t("close"),
      title,
      footer: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { variant: "primary", onClick: close, children: t("close") }),
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { className: "bwe-output", children: output })
    }
  );
}
function EnhancerDialogs() {
  const request2 = useObservable(dialog);
  if (request2 === null) return null;
  switch (request2.kind) {
    case "commit":
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CommitDialog, { repo: request2.repo, repoLabel: request2.repoLabel, pushAfter: request2.pushAfter }, request2.repo);
    case "folder-new":
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(FolderNameDialog, { mode: "new", parentId: request2.parentId, placeWorkspaceId: request2.placeWorkspaceId }, "new");
    case "folder-rename":
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(FolderNameDialog, { mode: "rename", folderId: request2.folderId }, request2.folderId);
    case "folder-delete":
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(FolderDeleteDialog, { folderId: request2.folderId });
    case "git-output":
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(OutputDialog, { title: request2.title, output: request2.output });
  }
}

// src/browser/client/rows/Rows.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var DRAG_PREVIEW_PROPERTIES = [
  "--dsh-sidebar-row-padding",
  "--dsh-sidebar-label-gap",
  "--dsh-sidebar-paint-inset"
];
var SESSION_DRAG_TYPE = "application/x-dsh-session";
function displayTitle(node2, t) {
  return node2.blank ? t("session.new") : node2.title || t("session.untitled");
}
function timeLabel(updatedAt, now, t) {
  const { unit, n } = (0, import_dsh_client_ui_primitives3.relativeTime)(updatedAt, now);
  return unit === "now" ? t("time.now") : t(`time.${unit}`, { n });
}
function hoverTimeLabel(updatedAt, now, t) {
  const { unit, n } = (0, import_dsh_client_ui_primitives3.relativeTime)(updatedAt, now);
  return unit === "now" ? t("time.now") : t("time.ago", { t: t(`time.${unit}`, { n }) });
}
function createdLabel(createdAt, t) {
  const d = new Date(createdAt);
  const pad2 = (v) => String(v).padStart(2, "0");
  const date = t("date.ymd", { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() });
  return t("hover.created", { time: `${date} ${pad2(d.getHours())}:${pad2(d.getMinutes())}` });
}
function WorkspaceHoverContent({ label, cwd, createdAt, t }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: Rows_default.hoverContent, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: Rows_default.hoverTitle, children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: Rows_default.hoverPath, children: cwd }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: Rows_default.hoverTime, children: createdLabel(createdAt, t) })
  ] });
}
function rowHalf(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  return e.clientY < rect.top + rect.height / 2 ? "before" : "after";
}
function ProjectRowItem(props) {
  const workspaceId = props.group.workspaceId;
  return workspaceId === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(UngroupedProjectRow, { ...props }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(WorkspaceProjectRow, { ...props, workspaceId });
}
function UngroupedProjectRow(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ProjectRow, { ...props, actions: { reorder: false } });
}
function WorkspaceProjectRow({ workspaceId, ...props }) {
  const { useWorkspaceAccess } = props;
  const create = useWorkspaceAccess(workspaceId, "session/create");
  const actions = {
    create: create ? () => {
      props.onCreate(workspaceId);
    } : void 0,
    reorder: useWorkspaceAccess(workspaceId, "workspace/insertBefore")
  };
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ProjectRow, { ...props, actions });
}
function ProjectRow({
  group,
  attention,
  containsCurrentDescendant = false,
  onToggle,
  drag: offeredDrag,
  home,
  newShortcut,
  t,
  actions,
  renderFactorySlot,
  useContextMenuOpener,
  useContextMenu
}) {
  const { getTriggerProps } = useContextMenu();
  const drag = actions.reorder ? offeredDrag : void 0;
  const create = actions.create;
  const row = group;
  const label = row.workspaceId === void 0 ? t("group.ungrouped") : row.label;
  const active = containsCurrentDescendant || group.expanded && group.containsCurrent;
  const menuOpener = (0, import_react5.useId)();
  const menuOpen = useContextMenuOpener((opener) => opener === menuOpener);
  const dragPreview = (0, import_dsh_client_ui_primitives3.useRowDragPreview)(Rows_default.dragPreview, DRAG_PREVIEW_PROPERTIES);
  const workspaceMenuTarget = row.workspaceId !== void 0 && row.cwd !== void 0 ? { workspaceId: row.workspaceId, path: row.cwd } : void 0;
  const ownRow = /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "div",
    {
      className: clsx_default(Rows_default.projectRow, menuOpen && Rows_default.menuOpen),
      "data-row-key": `workspace:${group.key}`,
      role: "treeitem",
      "aria-expanded": row.expanded,
      onClick: onToggle,
      ...getTriggerProps(workspaceMenuTarget === void 0 ? void 0 : { kind: "workspace", value: { ...workspaceMenuTarget, displayTitle: label } }, void 0, menuOpener),
      draggable: drag !== void 0,
      onDragStart: drag === void 0 ? void 0 : (e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", row.key);
        drag.start();
        dragPreview.start(e);
      },
      onDragEnd: () => {
        if (dragPreview.clear()) drag?.end();
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: clsx_default(Rows_default.slot, Rows_default.folder, "bwe-slotHost", active && Rows_default.folderActive), children: [
          row.expanded ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconFolderOpenRegular, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconFolderCloseRegular, {}),
          attention !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AttentionMark, { attention, variant: "icon" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: clsx_default(Rows_default.slot, Rows_default.chevron, "bwe-slotHost"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconTriangleRightFillRegular, { className: clsx_default(Rows_default.arrow, row.expanded && Rows_default.arrowOpen) }),
          attention !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AttentionMark, { attention, variant: "icon" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.projectText, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.title, children: label }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(GitBadge, { workspaceId: row.workspaceId, title: label }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: Rows_default.rowActions, children: [
          workspaceMenuTarget !== void 0 && renderFactorySlot("contextMenu.button", {
            target: { kind: "workspace", value: { ...workspaceMenuTarget, displayTitle: label } },
            label: t("actions.workspace.aria", { name: label }),
            size: "row",
            opener: menuOpener
          }),
          create !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Tooltip, { label: t("actions.newSession"), shortcutKeys: newShortcut?.keys, side: "bottom", align: "end", delayMs: 500, portal: true, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "button",
            {
              type: "button",
              className: Rows_default.iconButton,
              "aria-keyshortcuts": newShortcut?.aria,
              "aria-label": t("actions.newSession.aria", { name: label }),
              onClick: (e) => {
                e.stopPropagation();
                create();
              },
              children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconNewChatOutlineRegular, { size: 14 })
            }
          ) })
        ] })
      ]
    }
  );
  if (row.createdAt === void 0) return ownRow;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    import_dsh_client_ui_primitives3.HoverCard,
    {
      anchor: ownRow,
      content: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        WorkspaceHoverContent,
        {
          label: row.label,
          cwd: row.cwd === void 0 ? void 0 : abbreviateHomePath(row.cwd, home),
          createdAt: row.createdAt,
          t
        }
      ),
      openDelayMs: 800,
      grouped: true,
      disabled: menuOpen,
      copyText: row.cwd,
      copyLabel: t("copy"),
      copiedLabel: t("hover.copied")
    }
  );
}
function assertNever2(value) {
  throw new Error(`unknown pending interaction: ${String(value)}`);
}
function sessionStatuses(node2, t) {
  const subagents = node2.runningSubagentCount === 0 ? void 0 : {
    state: "ongoing",
    label: t(
      node2.runningSubagentCount === 1 ? "status.subagentsRunning.one" : "status.subagentsRunning.other",
      { n: node2.runningSubagentCount }
    )
  };
  let pending;
  switch (node2.pendingInteraction) {
    case "approval":
      pending = {
        state: "warning",
        label: t("status.waitingApproval"),
        trailingLabel: t("status.compact.approval")
      };
      break;
    case "plan-review":
      pending = {
        state: "warning",
        label: t("status.planReview"),
        trailingLabel: t("status.compact.planReview")
      };
      break;
    case "question":
      pending = {
        state: "warning",
        label: t("status.waitingAnswer"),
        trailingLabel: t("status.compact.answer")
      };
      break;
    case void 0:
      break;
    /* v8 ignore next -- closed PendingInteractionStatus union */
    default:
      return assertNever2(node2.pendingInteraction);
  }
  const completion = node2.failed ? { state: "error", label: t("status.failed") } : { state: "done", label: t("status.unread") };
  const unread = node2.completed ? [completion] : [];
  if (pending !== void 0) return subagents === void 0 ? [pending, ...unread] : [pending, subagents, ...unread];
  if (node2.running) {
    const primary = { state: "ongoing", label: t("status.running") };
    return subagents === void 0 ? [primary, ...unread] : [primary, subagents, ...unread];
  }
  if (subagents !== void 0) return [subagents, ...unread];
  if (node2.completed) return [completion];
  return [{ state: "idle", label: t("status.idle") }];
}
function SessionStatusDots({ statuses }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.StateDot, { state: statuses[0].state }),
    statuses.map((status) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.visuallyHidden, children: status.label }, status.label))
  ] });
}
function PinnedIndicator({ t }) {
  const label = t("row.pinned");
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.pinIndicator, role: "img", "aria-label": label, title: label, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconPinFillRegular, { size: 14 }) });
}
function SessionHoverContent({ node: node2, cwd, now, renderSlot, t }) {
  const statuses = sessionStatuses(node2.archived ? { ...node2, completed: false } : node2, t).filter((status) => !(node2.archived && status.state === "idle"));
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: Rows_default.hoverContent, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: Rows_default.hoverTitle, children: displayTitle(node2, t) }),
    cwd !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: Rows_default.hoverPath, children: cwd }),
    !node2.blank && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: Rows_default.hoverTime, children: hoverTimeLabel(node2.updatedAt, now, t) }),
    renderSlot("sidebar.session.row.hover", { sessionId: node2.id }),
    statuses.map((status) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: Rows_default.hoverStatus, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.StateDot, { state: status.state }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: status.label })
    ] }, status.label)),
    node2.archived && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: clsx_default(Rows_default.hoverStatus, Rows_default.hoverArchived), children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconArchiveOutlineRegular, { size: 14 }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("row.archived") })
    ] })
  ] });
}
function SearchResultItem({
  result,
  currentId,
  onOpen,
  onUnarchive,
  useSessionAccess,
  t
}) {
  const selected = result.id === currentId;
  const canUnarchive = useSessionAccess(result.id, "workspace/unarchiveSession");
  const statuses = sessionStatuses(result, t);
  const primaryStatus = statuses[0];
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "div",
    {
      className: clsx_default(Rows_default.searchResultRow, selected && Rows_default.selected, result.archived && Rows_default.archived),
      role: "treeitem",
      "aria-selected": selected,
      "aria-description": result.archived ? t("toast.archivedNotOpenable") : void 0,
      onClick: () => {
        onOpen(result.id);
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: Rows_default.searchResultHeading, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.slot, children: !result.archived && primaryStatus.state !== "idle" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SessionStatusDots, { statuses }) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.searchResultTitle, children: result.title || t("session.untitled") }),
          result.archived && canUnarchive && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.rowActions, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Tooltip, { label: t("actions.unarchive"), side: "bottom", align: "end", delayMs: 500, portal: true, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "button",
            {
              type: "button",
              className: Rows_default.iconButton,
              "aria-label": t("menu.unarchiveSession"),
              onClick: (e) => {
                e.stopPropagation();
                onUnarchive(result.id);
              },
              children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconUnarchiveOutlineRegular, { size: 14 })
            }
          ) }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: Rows_default.searchResultMeta, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.searchResultWorkspace, children: result.workspace || t("group.ungrouped") }),
          result.snippet !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.searchResultSnippet, children: result.snippet })
        ] })
      ]
    }
  );
}
function SessionNodeItem({
  node: node2,
  currentId,
  now,
  onOpen,
  onRenameRequest,
  renderSlot,
  renderFactorySlot,
  useContextMenuOpener,
  useContextMenu,
  onReveal,
  drag,
  home,
  useSessionAccess,
  t
}) {
  const { getTriggerProps } = useContextMenu();
  const row = node2;
  const title = displayTitle(node2, t);
  const selected = node2.id === currentId;
  const statuses = sessionStatuses(node2, t);
  const primaryStatus = statuses[0];
  const showStatus = primaryStatus.state !== "idle";
  const renamable = useSessionAccess(node2.id, "session/rename");
  const reorderable = useSessionAccess(node2.id, "workspace/insertSessionBefore");
  const draggable = !row.blank && !row.archived;
  const reorderDraggable = draggable && drag !== void 0 && reorderable;
  const menuOpener = (0, import_react5.useId)();
  const menuOpen = useContextMenuOpener((opener) => opener === menuOpener);
  const dragPreview = (0, import_dsh_client_ui_primitives3.useRowDragPreview)(Rows_default.dragPreview, DRAG_PREVIEW_PROPERTIES);
  const rowRef = (0, import_react5.useRef)(null);
  const titleRef = (0, import_react5.useRef)(null);
  const renameArmed = (0, import_react5.useRef)(false);
  const disarmRename = (0, import_react5.useRef)(() => {
    renameArmed.current = false;
  }).current;
  const marquee = (0, import_dsh_client_ui_primitives3.useHoverMarquee)(titleRef, { hold: menuOpen });
  (0, import_react5.useEffect)(() => {
    if (onReveal === void 0) return;
    rowRef.current?.scrollIntoView({ block: "nearest" });
    onReveal(node2);
  }, [node2, onReveal]);
  const armRename = (0, import_react5.useCallback)((e) => {
    if (e.detail !== 1) return;
    renameArmed.current = true;
    window.addEventListener("blur", disarmRename, { once: true });
  }, [disarmRename]);
  const requestRename = (0, import_react5.useCallback)((e) => {
    e.stopPropagation();
    if (!renameArmed.current) return;
    renameArmed.current = false;
    onRenameRequest(node2.id, row.title);
  }, [node2.id, onRenameRequest, row.title]);
  const ownRow = /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "div",
    {
      ref: rowRef,
      "data-row-key": `session:${node2.id}`,
      className: clsx_default(
        Rows_default.sessionRow,
        selected && Rows_default.selected,
        menuOpen && Rows_default.menuOpen,
        row.archived && Rows_default.archived,
        drag?.marker === "before" && Rows_default.dropBefore,
        drag?.marker === "after" && Rows_default.dropAfter
      ),
      role: "treeitem",
      "aria-selected": selected,
      "aria-description": row.archived ? t("toast.archivedNotOpenable") : void 0,
      tabIndex: 0,
      onClick: () => {
        onOpen(node2.id);
      },
      ...getTriggerProps(row.blank ? void 0 : { kind: "session", value: { sessionId: node2.id, displayTitle: row.title } }, { onKeyDown: (event) => {
        if (event.target !== event.currentTarget || event.key !== "Enter" && event.key !== " ") return;
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        onOpen(node2.id);
      } }, menuOpener),
      onPointerEnter: marquee.onPointerEnter,
      onPointerLeave: marquee.onPointerLeave,
      draggable,
      onDragStart: !draggable ? void 0 : (e) => {
        e.dataTransfer.effectAllowed = reorderDraggable ? "copyMove" : "copy";
        e.dataTransfer.setData(SESSION_DRAG_TYPE, node2.id);
        if (reorderDraggable) {
          e.dataTransfer.setData("text/plain", node2.id);
          drag.start();
        }
        dragPreview.start(e);
      },
      onDragEnd: (e) => {
        if (dragPreview.clear()) drag?.end(e.dataTransfer.dropEffect === "copy");
      },
      onDragOver: drag === void 0 ? void 0 : (e) => {
        if (!drag.active) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        drag.hover(rowHalf(e));
      },
      onDrop: drag === void 0 ? void 0 : (e) => {
        if (!drag.active) return;
        e.preventDefault();
        drag.drop(rowHalf(e));
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.slot, children: !row.archived && !row.blank && (showStatus ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SessionStatusDots, { statuses }) : renderSlot("sidebar.session.row.leading", { sessionId: node2.id })) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          import_dsh_client_ui_primitives3.MarqueeText,
          {
            ref: titleRef,
            className: Rows_default.title,
            onMouseDown: armRename,
            onDoubleClick: row.blank || !renamable ? void 0 : requestRename,
            children: title
          }
        ),
        !row.blank && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: Rows_default.rowResting, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "span",
            {
              className: clsx_default(Rows_default.time, primaryStatus.trailingLabel === void 0 && Rows_default.timestamp),
              "aria-hidden": primaryStatus.trailingLabel === void 0 ? void 0 : true,
              children: primaryStatus.trailingLabel ?? timeLabel(row.updatedAt, now, t)
            }
          ),
          renderSlot("sidebar.session.row.trailing", { sessionId: node2.id }),
          row.pinned && !row.archived && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(PinnedIndicator, { t })
        ] }),
        !row.blank && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: Rows_default.rowActions, onClick: (e) => {
          e.stopPropagation();
        }, children: [
          renderFactorySlot("contextMenu.button", {
            target: { kind: "session", value: { sessionId: node2.id, displayTitle: row.title } },
            label: t("actions.session.aria", { name: title }),
            size: "row",
            opener: menuOpener
          }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: Rows_default.rowQuickActions, children: renderSlot("sidebar.workspaces.session.row.action", { sessionId: node2.id, displayTitle: row.title }) })
        ] })
      ]
    }
  );
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    import_dsh_client_ui_primitives3.HoverCard,
    {
      anchor: ownRow,
      content: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        SessionHoverContent,
        {
          node: node2,
          cwd: row.cwd === void 0 ? void 0 : abbreviateHomePath(row.cwd, home),
          now,
          renderSlot,
          t
        }
      ),
      openDelayMs: 800,
      grouped: true,
      disabled: menuOpen || drag?.active === true,
      copyText: row.blank || row.title === "" ? void 0 : row.title,
      copyLabel: t("copy"),
      copiedLabel: t("hover.copied")
    }
  );
}

// src/browser/client/stores.ts
var import_dsh_client_store = require("@deepseek-ai/dsh-client-store");
var FLAT_SESSION_ORDER_KEY = "__flat_session_order__";

// src/browser/client/WorkspacePicker.tsx
var import_react6 = require("react");
var import_dsh_client_ui_primitives4 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/browser/client/path-suffix.ts
function distinguishingPathSuffixes(workspaces) {
  const rows = workspaces.map((workspace) => ({ ...workspace, parts: workspace.path.split(/([\\/])/) }));
  const suffix = (parts, count) => parts.slice(-(2 * count - 1)).join("");
  const suffixes = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const peers = rows.filter((other) => other !== row && other.title === row.title);
    if (peers.length === 0) continue;
    let count = 1;
    while (2 * count - 1 < row.parts.length && (suffix(row.parts, count) === "" || peers.some((peer) => suffix(peer.parts, count) === suffix(row.parts, count)))) count++;
    suffixes.set(row.id, suffix(row.parts, count));
  }
  return suffixes;
}

// src/browser/client/WorkspacePicker.module.css
var WorkspacePicker_default = {
  modalAction: "WorkspacePicker_modalAction",
  modalError: "WorkspacePicker_modalError",
  menuStatus: "WorkspacePicker_menuStatus",
  pathSuffix: "WorkspacePicker_pathSuffix",
  disambiguated: "WorkspacePicker_disambiguated",
  title: "WorkspacePicker_title"
};

// src/browser/client/WorkspacePicker.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var ADD_WORKSPACE = "::add-workspace";
var VISIBLE_WORKSPACE_ROWS = 6;
function WorkspacePickFlow({
  t,
  open,
  anchorRef,
  useWorkspaces,
  createWorkspace,
  useDirectoryFlow,
  renderDirectoryFlow,
  onPick,
  onClose,
  addOnly = false,
  onBusyChange,
  side = "bottom",
  selectedId
}) {
  const absentAnchor = (0, import_react6.useRef)(null);
  const workspaceSnapshot = useWorkspaces((state) => state);
  const workspaces = workspaceSnapshot.items;
  const showSearch = !addOnly && workspaces.length > 1;
  const [query, setQuery] = (0, import_react6.useState)("");
  if ((!open || !showSearch) && query !== "") setQuery("");
  const [errorOpen, setErrorOpen] = (0, import_react6.useState)(false);
  const [modalError, setModalError] = (0, import_react6.useState)(null);
  const [flowOpen, setFlowOpen] = (0, import_react6.useState)(false);
  const [pickingFolder, setPickingFolder] = (0, import_react6.useState)(false);
  const flowBusy = flowOpen || pickingFolder;
  (0, import_react6.useEffect)(() => {
    onBusyChange?.(flowBusy);
  }, [flowBusy, onBusyChange]);
  const flowAvailable = useDirectoryFlow((occupied) => occupied);
  (0, import_react6.useEffect)(() => {
    if (flowOpen && !flowAvailable) setFlowOpen(false);
  }, [flowOpen, flowAvailable]);
  const addEntries = flowAvailable ? [{ id: ADD_WORKSPACE, label: t("menu.addWorkspace"), icon: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_dsh_client_ui_primitives4.IconPlusOutlineRegular, { size: 16 }), disabled: flowBusy }] : [];
  const pinAdd = !addOnly && workspaces.length > 0;
  const defaultWorkspaceName = t("workspace.defaultName");
  const listed = (0, import_react6.useMemo)(() => {
    if (!pinAdd) return [];
    const rows = workspaces.map((workspace) => ({
      id: workspace.workspaceId,
      title: workspaceDisplayTitle(workspace.title, defaultWorkspaceName),
      path: workspace.path
    }));
    const suffixes = distinguishingPathSuffixes(rows);
    return rows.map((row) => ({ ...row, suffix: suffixes.get(row.id) }));
  }, [pinAdd, workspaces, defaultWorkspaceName]);
  const searchIndex = (0, import_react6.useMemo)(() => open && showSearch ? new TextSearchIndex(listed, ({ title, path }) => ({ fuzzy: [title], substring: [path] })) : void 0, [open, showSearch, listed]);
  const matching = searchIndex?.search(query) ?? listed;
  const items = pinAdd ? matching.map(({ id, title, path, suffix }) => ({
    id,
    // The title gives way first, so the suffix that tells the rows apart
    // stays visible; the native tooltip carries the full path.
    label: suffix === void 0 ? title : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: WorkspacePicker_default.disambiguated, title: path, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: WorkspacePicker_default.title, children: title }),
      " ",
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: WorkspacePicker_default.pathSuffix, children: suffix })
    ] }),
    icon: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_dsh_client_ui_primitives4.IconFolderCloseRegular, { size: 16 }),
    disabled: flowBusy
  })) : addEntries;
  const menuIsEmpty = !pinAdd && addEntries.length === 0;
  const closeModal = (0, import_react6.useCallback)(() => {
    setErrorOpen(false);
    setModalError(null);
  }, []);
  const adoptDirectory = (path) => createWorkspace({ path }).then((workspace) => {
    setFlowOpen(false);
    onPick(workspace.workspaceId);
  }).catch((reason) => {
    setModalError(reason instanceof Error ? reason.message : String(reason));
    setFlowOpen(false);
    setErrorOpen(true);
  });
  const openDirectoryFlow = (0, import_react6.useCallback)(() => {
    onClose();
    setErrorOpen(false);
    setModalError(null);
    setFlowOpen(true);
  }, [onClose]);
  const listSettled = addOnly || workspaceSnapshot.phase === "ready";
  const addIsTheOnlyEntry = !pinAdd && listSettled && addEntries.length === 1;
  (0, import_react6.useEffect)(() => {
    if (open && addIsTheOnlyEntry && !flowBusy) openDirectoryFlow();
  }, [open, addIsTheOnlyEntry, flowBusy, openDirectoryFlow]);
  const flowOwner = {
    open: flowOpen,
    busy: pickingFolder,
    onPicked: (path) => {
      setPickingFolder(true);
      void adoptDirectory(path).finally(() => {
        setPickingFolder(false);
      });
    },
    onCancel: () => {
      setFlowOpen(false);
    },
    onError: (message) => {
      setFlowOpen(false);
      setModalError(message);
      setErrorOpen(true);
    }
  };
  const handleSelect = (0, import_react6.useCallback)((id) => {
    if (id === ADD_WORKSPACE) {
      openDirectoryFlow();
      return;
    }
    onPick(id);
  }, [onPick, openDirectoryFlow]);
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      import_dsh_client_ui_primitives4.Menu,
      {
        open: open && !addIsTheOnlyEntry && !menuIsEmpty,
        anchor: null,
        items,
        ...pinAdd ? { footer: addEntries } : {},
        search: showSearch ? {
          label: t("picker.search"),
          value: query,
          onChange: setQuery,
          emptyMessage: t("picker.noResults"),
          skipAutoFocusOnTouch: true
        } : void 0,
        maxVisibleRows: pinAdd ? VISIBLE_WORKSPACE_ROWS : void 0,
        selectedId,
        onSelect: handleSelect,
        onClose,
        side,
        portal: true,
        anchorRef: anchorRef ?? absentAnchor
      }
    ),
    open && !addIsTheOnlyEntry && !menuIsEmpty && workspaceSnapshot.phase === "pending" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: WorkspacePicker_default.menuStatus, role: "status", children: t("picker.loading") }),
    renderDirectoryFlow(flowOwner),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      import_dsh_client_ui_primitives4.Modal,
      {
        open: errorOpen,
        onClose: closeModal,
        closeLabel: t("close"),
        title: t("folderError.title"),
        footer: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_dsh_client_ui_primitives4.Button, { variant: "outline", className: WorkspacePicker_default.modalAction, onClick: closeModal, children: t("cancel") }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_dsh_client_ui_primitives4.Button, { variant: "primary", className: WorkspacePicker_default.modalAction, disabled: !flowAvailable, onClick: openDirectoryFlow, children: t("folderError.retry") })
        ] }),
        children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: WorkspacePicker_default.modalError, role: "alert", children: modalError })
      }
    )
  ] });
}

// src/browser/client/rows/WorkspaceBrowser.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
var EXPAND_SLIDE_MS = 300;
var SEARCH_DEBOUNCE_MS = 250;
var SEARCH_QUERY_MAX_CODE_UNITS = 500;
var SESSION_WATERMARK_BASE = 5;
var SESSION_WATERMARK_AUTO_MAX = 50;
function watermarkRows(sessions, watermark) {
  let count = 0;
  const rows = sessions.filter((session) => {
    if (session.blank) return true;
    count += 1;
    return count <= watermark;
  });
  return { rows, hiddenCount: sessions.length - rows.length };
}
function requiredWatermark(sessions, current, revealSessionId) {
  let index = 0;
  let required = 0;
  for (const session of sessions) {
    if (session.blank) continue;
    index += 1;
    const attention = index <= SESSION_WATERMARK_AUTO_MAX && (session.running || session.runningSubagentCount > 0 || session.pendingInteraction !== void 0 || session.completed || session.id === current);
    if (attention || session.id === revealSessionId) required = index;
  }
  return required;
}
function raiseWatermarks(marks, required) {
  let raised = marks;
  for (const [key, watermark] of required) {
    if (watermark > (raised[key] ?? SESSION_WATERMARK_BASE)) raised = { ...raised, [key]: watermark };
  }
  return raised;
}
function sanitizeSearchQuery(value) {
  const withoutNul = value.replaceAll("\0", "");
  if (withoutNul.length <= SEARCH_QUERY_MAX_CODE_UNITS) return withoutNul;
  let end = SEARCH_QUERY_MAX_CODE_UNITS;
  const last = withoutNul.charCodeAt(end - 1);
  const next = withoutNul.charCodeAt(end);
  if (last >= 55296 && last <= 56319 && next >= 56320 && next <= 57343) end--;
  return withoutNul.slice(0, end);
}
function useNativeDragAcceptance(active) {
  (0, import_react7.useEffect)(() => {
    if (!active) return;
    const acceptDrag = (event) => {
      event.preventDefault();
      if (event.dataTransfer !== null) event.dataTransfer.dropEffect = "move";
    };
    const acceptDrop = (event) => {
      event.preventDefault();
    };
    document.addEventListener("dragover", acceptDrag);
    document.addEventListener("drop", acceptDrop);
    return () => {
      document.removeEventListener("dragover", acceptDrag);
      document.removeEventListener("drop", acceptDrop);
    };
  }, [active]);
}
function ViewOptionsMenu({ groupBy, orderBy, archivedFilter, onGroupPick, onOrderPick, onArchivedFilterPick, t }) {
  const [open, setOpen] = (0, import_react7.useState)(false);
  const closeOptions = (0, import_react7.useCallback)(() => {
    setOpen(false);
  }, []);
  const selectOption = (0, import_react7.useCallback)((id) => {
    if (id === "workspace" || id === "workspace-tree" || id === "flat") onGroupPick(id);
    else if (id === "manual" || id === "updated") onOrderPick(id);
    else if (id === "hide-archived") onArchivedFilterPick("default");
    else if (id === "show-archived") onArchivedFilterPick("show");
    else if (id === "only-archived") onArchivedFilterPick("only");
    setOpen(false);
  }, [onArchivedFilterPick, onGroupPick, onOrderPick]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
    import_dsh_client_ui_primitives5.Menu,
    {
      open,
      onClose: closeOptions,
      items: [
        { type: "label", id: "group-by", text: t("groupBy.label") },
        { id: "workspace", label: t("groupBy.workspace"), icon: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconFolderCloseRegular, {}) },
        { id: "workspace-tree", label: t("groupBy.workspaceTree"), icon: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconWorkspaceTreeOutlineRegular, {}) },
        { id: "flat", label: t("groupBy.flat"), icon: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconFlatListOutlineRegular, {}) },
        { type: "separator", id: "order-by-separator" },
        { type: "label", id: "order-by", text: t("orderBy.label") },
        { id: "manual", label: t("orderBy.manual"), icon: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconChevronsUpDownOutlineRegular, {}) },
        { id: "updated", label: t("orderBy.updated"), icon: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconClockOutlineRegular, {}) },
        { type: "separator", id: "archived-filter-separator" },
        { type: "label", id: "filter-by", text: t("filterBy.label") },
        { id: "hide-archived", label: t("viewOptions.hideArchived"), icon: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconArchiveOffOutlineRegular, {}) },
        { id: "show-archived", label: t("viewOptions.showArchived"), icon: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconQueueOutlineRegular, {}) },
        { id: "only-archived", label: t("viewOptions.onlyArchived"), icon: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconArchiveCheckOutlineRegular, {}) }
      ],
      selectedIds: [
        groupBy,
        orderBy,
        { default: "hide-archived", show: "show-archived", only: "only-archived" }[archivedFilter]
      ],
      onSelect: selectOption,
      align: "end",
      dense: true,
      listClassName: WorkspaceBrowser_default.viewOptionsMenu,
      portal: true,
      anchor: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.Tooltip, { label: t("viewOptions.label"), side: "bottom", delayMs: 500, portal: true, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "button",
        {
          type: "button",
          className: clsx_default(WorkspaceBrowser_default.iconButton, WorkspaceBrowser_default.wide),
          "aria-label": t("viewOptions.label"),
          onClick: () => {
            setOpen((v) => !v);
          },
          children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconSlidersTwoOutlineRegular, {})
        }
      ) })
    }
  );
}
function sessionDragOrder(order, rows, drag, over) {
  const source = rows.find((row) => row.id === drag.sessionId);
  const target = rows.find((row) => row.id === over.id);
  if (source === void 0 || target === void 0 || source.blank || source.pinned !== drag.pinned || target.pinned !== drag.pinned || source.id === target.id || !order.includes(source.id)) return;
  const section = rows.filter((row) => row.pinned === drag.pinned);
  const sourceIndex = section.findIndex((row) => row.id === source.id);
  const withoutSource = section.filter((row) => row.id !== source.id);
  const insertAt = withoutSource.findIndex((row) => row.id === target.id) + (over.half === "after" ? 1 : 0);
  if (insertAt === sourceIndex) return;
  const next = order.filter((id) => id !== source.id);
  const targetIndex = next.indexOf(target.id);
  if (targetIndex === -1) return;
  next.splice(targetIndex + (over.half === "after" ? 1 : 0), 0, source.id);
  return pinCurrentBlank(next, rows.find((row) => row.blank)?.id);
}
function workspaceGroupHalf(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  return e.clientY < rect.top + rect.height / 2 ? "before" : "after";
}
function EmptySessions({ rowState, onLeaveArchivedOnly, t }) {
  const archivedOnly = rowState.archivedFilter === "only";
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: WorkspaceBrowser_default.emptyState, "data-row-key": "empty", children: [
    archivedOnly ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconArchiveOutlineRegular, { size: 24 }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconQueueOutlineRegular, { size: 24 }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { children: archivedOnly ? t("empty.noneArchived") : t("empty.none") }),
    archivedOnly && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: WorkspaceBrowser_default.emptyAction, onClick: onLeaveArchivedOnly, children: t("empty.viewOthers") })
  ] });
}
function withinGroupOf(parents, key, root) {
  for (let owner = key; owner !== void 0; owner = parents.get(owner)) {
    if (owner === root) return true;
  }
  return false;
}
function GroupProjectRow({ group, parents, dropWatermarks, setGroupExpanded, startSession, ...rest }) {
  const toggle = (0, import_react7.useCallback)(() => {
    if (group.expanded) dropWatermarks((key) => withinGroupOf(parents, key, group.key));
    setGroupExpanded(group.key, !group.expanded);
  }, [dropWatermarks, group.expanded, group.key, parents, setGroupExpanded]);
  const create = (0, import_react7.useCallback)((workspaceId) => {
    setGroupExpanded(group.key, true);
    startSession(workspaceId);
  }, [group.key, setGroupExpanded, startSession]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ProjectRowItem, { ...rest, group, onToggle: toggle, onCreate: create });
}
function SessionTree({
  list,
  useSessionStatus,
  startSession,
  open,
  workspaces,
  ungroupedSessionIds,
  rowState,
  onLeaveArchivedOnly,
  workspaceReady,
  animationResetKey,
  usePanelInfo,
  useSessionAccess,
  useWorkspaceAccess,
  onSessionRenameRequest,
  renderSlot,
  renderFactorySlot,
  useContextMenuOpener,
  useContextMenu,
  insertWorkspaceBefore,
  nestWorkspaces,
  groupExpansion,
  setGroupExpanded,
  setSessionOrder,
  orderBy,
  onManualOrder,
  home,
  t,
  revealSessionId,
  onSessionRevealed,
  shortcuts
}) {
  const enhancer = useObservable(layout);
  const { getTriggerProps } = useContextMenu();
  const folderOf = (key) => enhancer.placement[key] ?? null;
  const lastShown = (0, import_react7.useRef)({});
  const levelsShown = {};
  const levelOf = /* @__PURE__ */ new Map();
  const panelActive = usePanelInfo((info) => info.activePanelId !== null);
  const statuses = useSessionStatus((s) => s);
  const current = panelActive ? void 0 : currentRowSessionId(list);
  const revealGroup = revealSessionId === void 0 || !workspaceReady ? void 0 : owningGroupKey(workspaces, revealSessionId);
  const revealSession = (0, import_react7.useCallback)((node2) => {
    onSessionRevealed(node2.id);
  }, [onSessionRevealed]);
  const [storedWatermarks, setStoredWatermarks] = (0, import_react7.useState)({});
  const [watermarkMotionKey, setWatermarkMotionKey] = (0, import_react7.useState)(0);
  const [drag, setDrag] = (0, import_react7.useState)(null);
  const sessionDropCommitted = (0, import_react7.useRef)(false);
  const [workspaceDrag, setWorkspaceDrag] = (0, import_react7.useState)(null);
  const workspaceDropCommitted = (0, import_react7.useRef)(false);
  const nativeDragActive = drag !== null || workspaceDrag !== null;
  useNativeDragAcceptance(nativeDragActive);
  const currentGroup = current === void 0 || !workspaceReady ? void 0 : owningGroupKey(workspaces, current);
  (0, import_react7.useEffect)(() => {
    if (current === void 0 || currentGroup === void 0 || Object.hasOwn(groupExpansion, currentGroup)) return;
    setGroupExpanded(currentGroup, true);
  }, [current, currentGroup, setGroupExpanded, groupExpansion]);
  const parents = (0, import_react7.useMemo)(() => {
    if (!nestWorkspaces) return /* @__PURE__ */ new Map();
    const keysByPath = new Map(workspaces.map((workspace) => [workspace.path, workspace.workspaceId]));
    const paths = [...keysByPath.keys()];
    return new Map(workspaces.map((workspace) => {
      if (enhancer.placement[workspace.workspaceId] !== void 0) return [workspace.workspaceId, void 0];
      const path = owningParentFolder(workspace.path, paths);
      return [workspace.workspaceId, path === void 0 ? void 0 : keysByPath.get(path)];
    }));
  }, [nestWorkspaces, workspaces, enhancer.placement]);
  const currentAncestors = (0, import_react7.useMemo)(() => {
    const keys = /* @__PURE__ */ new Set();
    for (let key = currentGroup === void 0 ? void 0 : parents.get(currentGroup); key !== void 0; key = parents.get(key)) {
      keys.add(key);
    }
    return keys;
  }, [currentGroup, parents]);
  const expandedGroups = (0, import_react7.useMemo)(() => {
    const ancestorKeys = new Set(parents.values());
    return [...workspaces.map((workspace) => workspace.workspaceId), UNGROUPED_KEY].filter((key) => groupExpansion[key] ?? ancestorKeys.has(key));
  }, [groupExpansion, parents, workspaces]);
  const groups = (0, import_react7.useMemo)(
    () => deriveGroups(list, workspaces, rowState, statuses, {
      expandedGroups,
      ungroupedOrder: ungroupedSessionIds
    }),
    [list, workspaces, rowState, statuses, expandedGroups, ungroupedSessionIds]
  );
  (0, import_react7.useEffect)(() => {
    for (let key = revealGroup; key !== void 0; key = parents.get(key)) {
      if (groupExpansion[key] === false || key === revealGroup && groupExpansion[key] !== true) {
        setGroupExpanded(key, true);
      }
    }
  }, [groupExpansion, parents, revealGroup, setGroupExpanded]);
  const baselines = new Map(groups.map((group) => [group.key, Math.max(SESSION_WATERMARK_BASE, requiredWatermark(
    group.sessions,
    current,
    group.key === revealGroup ? revealSessionId : void 0
  ))]));
  const foldedKeys = new Set(groups.filter((group) => !group.expanded).map((group) => group.key));
  const underFoldedAncestor = (key) => {
    for (let owner = parents.get(key); owner !== void 0; owner = parents.get(owner)) {
      if (foldedKeys.has(owner)) return true;
    }
    return false;
  };
  const requiredWatermarks = new Map([...baselines].filter(([key]) => !underFoldedAncestor(key)));
  const sessionWatermarks = raiseWatermarks(storedWatermarks, requiredWatermarks);
  if (sessionWatermarks !== storedWatermarks) setStoredWatermarks((marks) => raiseWatermarks(marks, requiredWatermarks));
  const dropWatermarks = (0, import_react7.useCallback)((drop) => {
    if (!Object.keys(storedWatermarks).some(drop)) return;
    setStoredWatermarks((marks) => Object.fromEntries(Object.entries(marks).filter(([key]) => !drop(key))));
    setWatermarkMotionKey((key) => key + 1);
  }, [storedWatermarks]);
  const now = Date.now();
  const commitSessionDrag = (activeDrag, over) => {
    if (sessionDropCommitted.current) return;
    sessionDropCommitted.current = true;
    setDrag(null);
    const group = groups.find((candidate) => candidate.key === activeDrag.accountKey);
    if (group === void 0) return;
    if (over.id === activeDrag.sessionId) return;
    const accountSessionIds = activeDrag.accountKey === UNGROUPED_KEY ? ungroupedSessionIds : workspaces.find((workspace) => workspace.workspaceId === activeDrag.accountKey)?.sessionIds;
    if (accountSessionIds === void 0) return;
    const renderedSessions = watermarkRows(group.sessions, sessionWatermarks[group.key] ?? SESSION_WATERMARK_BASE).rows;
    const nextOrder = sessionDragOrder(accountSessionIds, renderedSessions, activeDrag, over);
    if (nextOrder !== void 0) setSessionOrder(activeDrag.accountKey, nextOrder);
  };
  const commitWorkspaceDrag = (activeDrag, over) => {
    if (workspaceDropCommitted.current) return;
    workspaceDropCommitted.current = true;
    setWorkspaceDrag(null);
    const shown = levelsShown[activeDrag.level];
    if (shown === void 0) return;
    const next = moveWithin(shown, activeDrag.item, over.id, over.half);
    if (next === null) return;
    if (orderBy === "updated") {
      onManualOrder();
      folders.setLevelOrders({ ...lastShown.current, ...levelsShown, [activeDrag.level]: next });
    } else {
      folders.setLevelOrders({ [activeDrag.level]: next });
    }
  };
  const childrenByParent = (0, import_react7.useMemo)(() => {
    const rendered = new Set(groups.map((group) => group.key));
    const children = /* @__PURE__ */ new Map();
    for (const group of groups) {
      let parent = parents.get(group.key);
      while (parent !== void 0 && !rendered.has(parent)) parent = parents.get(parent);
      const siblings = children.get(parent);
      if (siblings === void 0) children.set(parent, [group]);
      else siblings.push(group);
    }
    return children;
  }, [groups, parents]);
  const rootGroups = childrenByParent.get(void 0) ?? [];
  const attentionBelow = (group) => sumAttention([group.attention, ...(childrenByParent.get(group.key) ?? []).map(attentionBelow)]);
  const recencyOfGroup = (group) => Math.max(group.updatedAt, ...(childrenByParent.get(group.key) ?? []).map(recencyOfGroup));
  const groupEntry = (group) => ({
    id: workspaceItem(group.key),
    updatedAt: recencyOfGroup(group),
    folder: false,
    render: (depth) => renderGroup(group, depth)
  });
  const renderLevel = (level, entries, depth) => {
    const ordered = orderLevel(entries, orderBy === "updated" ? "updated" : "manual", enhancer.levelOrder[level] ?? lastShown.current[level]);
    levelsShown[level] = ordered.map((entry) => entry.id);
    for (const entry of ordered) levelOf.set(entry.id, level);
    return ordered.map((entry) => entry.render(depth));
  };
  const rowKeys = groups.length === 0 && enhancer.folders.length === 0 ? ["empty"] : [];
  const renderGroup = (group, depth) => {
    const workspaceId = group.workspaceId;
    const children = childrenByParent.get(group.key) ?? [];
    const itemId = workspaceItem(group.key);
    const compatibleDrag = workspaceDrag !== null && workspaceDrag.item !== itemId && workspaceDrag.level === levelOf.get(itemId);
    const watermark = sessionWatermarks[group.key] ?? SESSION_WATERMARK_BASE;
    const collapsed = watermarkRows(group.sessions, baselines.get(group.key) ?? SESSION_WATERMARK_BASE);
    const visible = watermarkRows(group.sessions, watermark);
    const sessionsExpanded = visible.hiddenCount === 0;
    rowKeys.push(`workspace:${group.key}`);
    const childRows = group.expanded ? renderLevel(workspaceLevel(group.key), children.map(groupEntry), depth + 1) : [];
    const sessions = visible.rows;
    for (const node2 of sessions) rowKeys.push(`session:${node2.id}`);
    if (collapsed.hiddenCount > 0) rowKeys.push(`overflow:${group.key}`);
    const workspaceMarker = workspaceId !== void 0 && workspaceDrag?.over?.id === itemId ? workspaceDrag.over.half : null;
    const workspaceDragProps = workspaceId === void 0 ? void 0 : {
      start: () => {
        workspaceDropCommitted.current = false;
        setWorkspaceDrag({ item: itemId, level: levelOf.get(itemId) ?? TOP_LEVEL, over: null });
      },
      end: () => {
        if (workspaceDrag?.over !== null && workspaceDrag?.over !== void 0) {
          commitWorkspaceDrag(workspaceDrag, workspaceDrag.over);
        } else {
          setWorkspaceDrag(null);
        }
        workspaceDropCommitted.current = false;
      }
    };
    const hoverWorkspace = workspaceId === void 0 || !compatibleDrag ? void 0 : (half) => {
      setWorkspaceDrag((active) => active === null ? active : { ...active, over: { id: itemId, half } });
    };
    const dropWorkspace = workspaceId === void 0 || !compatibleDrag ? void 0 : (half) => {
      commitWorkspaceDrag(workspaceDrag, { id: itemId, half });
    };
    return (
      // Group section: header, descendant Workspaces, and own Session rows. The
      // inter-group breathing room is the section's own margin
      // (WorkspaceBrowser.module.css).
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
        "div",
        {
          style: { "--dsh-workspace-indent": `${depth * 12}px` },
          className: clsx_default(
            WorkspaceBrowser_default.groupSection,
            workspaceMarker === "before" && WorkspaceBrowser_default.workspaceDropBefore,
            workspaceMarker === "after" && WorkspaceBrowser_default.workspaceDropAfter
          ),
          onDragOver: workspaceDrag === null ? void 0 : (e) => {
            e.preventDefault();
            if (hoverWorkspace === void 0 && (parents.get(group.key) !== void 0 || folderOf(group.key) !== null)) return;
            e.stopPropagation();
            if (hoverWorkspace === void 0) {
              e.dataTransfer.dropEffect = "none";
              if (workspaceDrag.over !== null) setWorkspaceDrag({ ...workspaceDrag, over: null });
            } else {
              e.dataTransfer.dropEffect = "move";
              hoverWorkspace(workspaceGroupHalf(e));
            }
          },
          onDrop: workspaceDrag === null ? void 0 : (e) => {
            e.preventDefault();
            if (dropWorkspace === void 0 && (parents.get(group.key) !== void 0 || folderOf(group.key) !== null)) return;
            e.stopPropagation();
            if (dropWorkspace === void 0) {
              workspaceDropCommitted.current = true;
              setWorkspaceDrag(null);
            } else {
              dropWorkspace(workspaceGroupHalf(e));
            }
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              GroupProjectRow,
              {
                newShortcut: shortcuts.find((row) => row.id === "session.new"),
                group,
                attention: attentionBelow(group),
                renderFactorySlot,
                useContextMenu,
                useContextMenuOpener,
                useWorkspaceAccess,
                containsCurrentDescendant: currentAncestors.has(group.key),
                home,
                t,
                parents,
                dropWatermarks,
                setGroupExpanded,
                startSession,
                drag: workspaceDragProps
              }
            ),
            childRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { role: "group", children: childRows }),
            sessions.map((node2) => {
              const sameGroupDrag = drag !== null && drag.accountKey === group.key;
              const compatibleTarget = sameGroupDrag && drag.pinned === node2.pinned;
              const normalizeHalf = (half) => node2.blank ? "after" : half;
              const dragProps = {
                start: () => {
                  sessionDropCommitted.current = false;
                  setDrag({ accountKey: group.key, sessionId: node2.id, pinned: node2.pinned, over: null });
                },
                active: compatibleTarget,
                marker: sameGroupDrag && drag.over?.id === node2.id ? drag.over.half : null,
                hover: (half) => {
                  setDrag((d) => d === null ? d : {
                    ...d,
                    over: { id: node2.id, half: normalizeHalf(half) }
                  });
                },
                drop: (half) => {
                  if (drag === null) return;
                  commitSessionDrag(drag, { id: node2.id, half: normalizeHalf(half) });
                },
                end: (claimed) => {
                  if (!claimed && drag?.over !== null && drag?.over !== void 0) commitSessionDrag(drag, drag.over);
                  else setDrag(null);
                  sessionDropCommitted.current = false;
                }
              };
              return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                SessionNodeItem,
                {
                  node: node2,
                  currentId: current,
                  now,
                  onOpen: open,
                  onRenameRequest: onSessionRenameRequest,
                  renderSlot,
                  renderFactorySlot,
                  useContextMenu,
                  useContextMenuOpener,
                  onReveal: node2.id === revealSessionId && group.key === revealGroup ? revealSession : void 0,
                  drag: dragProps,
                  home,
                  useSessionAccess,
                  t
                },
                node2.id
              );
            }),
            collapsed.hiddenCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                className: WorkspaceBrowser_default.sessionOverflowButton,
                "data-row-key": `overflow:${group.key}`,
                "aria-expanded": sessionsExpanded,
                onClick: () => {
                  if (sessionsExpanded) {
                    dropWatermarks((key) => key === group.key);
                    return;
                  }
                  setStoredWatermarks((marks) => ({
                    ...marks,
                    [group.key]: visible.hiddenCount <= SESSION_WATERMARK_BASE ? Infinity : watermark + SESSION_WATERMARK_BASE
                  }));
                  setWatermarkMotionKey((key) => key + 1);
                },
                children: sessionsExpanded ? t("sessions.collapse") : t("sessions.expand", { n: visible.hiddenCount })
              }
            )
          ]
        },
        group.key
      )
    );
  };
  const groupsByFolder = /* @__PURE__ */ new Map();
  const looseRoots = [];
  for (const group of rootGroups) {
    const folderId = folderOf(group.key);
    if (folderId === null) looseRoots.push(group);
    else {
      const list2 = groupsByFolder.get(folderId);
      if (list2 === void 0) groupsByFolder.set(folderId, [group]);
      else list2.push(group);
    }
  }
  const folderParent = new Map(enhancer.folders.map((folder) => [folder.id, folder.parentId]));
  let currentRoot = currentGroup;
  while (currentRoot !== void 0 && parents.get(currentRoot) !== void 0) currentRoot = parents.get(currentRoot);
  const currentFolders = /* @__PURE__ */ new Set();
  for (let id = currentRoot === void 0 ? null : folderOf(currentRoot); id !== null && !currentFolders.has(id); id = folderParent.get(id) ?? null) {
    currentFolders.add(id);
  }
  const workspacesBelow = (folderId) => {
    const ids = [];
    const walk = (id) => {
      for (const [workspaceId, placed] of Object.entries(enhancer.placement)) if (placed === id) ids.push(workspaceId);
      for (const child of childFolders(enhancer, id)) walk(child.id);
    };
    walk(folderId);
    return ids;
  };
  const attentionOfFolder = (folderId) => sumAttention([
    ...(groupsByFolder.get(folderId) ?? []).map(attentionBelow),
    ...childFolders(enhancer, folderId).map((child) => attentionOfFolder(child.id))
  ]);
  const recencyOfFolder = (folderId) => Math.max(
    0,
    ...(groupsByFolder.get(folderId) ?? []).map(recencyOfGroup),
    ...childFolders(enhancer, folderId).map((child) => recencyOfFolder(child.id))
  );
  const folderEntries = (parentId) => childFolders(enhancer, parentId).map((folder) => ({
    id: folderItem(folder.id),
    updatedAt: recencyOfFolder(folder.id),
    folder: true,
    render: (depth) => renderFolder(folder.id, folder.name, depth)
  }));
  const canDropInto = (folderId) => {
    if (workspaceDrag === null || workspaceDrag.item === folderItem(folderId)) return false;
    if (workspaceDrag.item.startsWith("w:")) return parents.get(workspaceDrag.item.slice(2)) === void 0;
    const dragged = workspaceDrag.item.slice(2);
    return dragged !== folderId && !descendantsOf(enhancer, dragged).has(folderId);
  };
  const renderFolder = (folderId, name2, depth) => {
    const expanded = enhancer.folderExpanded[folderId] ?? true;
    rowKeys.push(`folder:${folderId}`);
    const itemId = folderItem(folderId);
    const inner = expanded ? renderLevel(folderLevel(folderId), [...folderEntries(folderId), ...(groupsByFolder.get(folderId) ?? []).map(groupEntry)], depth + 1) : [];
    const hasOuter = enhancer.folders.find((folder) => folder.id === folderId)?.parentId !== null;
    const reorderable = workspaceDrag !== null && workspaceDrag.item !== itemId && workspaceDrag.level === levelOf.get(itemId);
    const marker = workspaceDrag?.over?.id === itemId ? workspaceDrag.over.half : null;
    const hoverFolder = (half) => {
      setWorkspaceDrag((active) => active === null ? active : { ...active, over: { id: itemId, half } });
    };
    const dropFolder = (half) => {
      if (workspaceDrag !== null) commitWorkspaceDrag(workspaceDrag, { id: itemId, half });
    };
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
      "div",
      {
        className: clsx_default(
          WorkspaceBrowser_default.groupSection,
          "bwe-folderSection",
          marker === "before" && WorkspaceBrowser_default.workspaceDropBefore,
          marker === "after" && WorkspaceBrowser_default.workspaceDropAfter
        ),
        onDragOver: workspaceDrag === null ? void 0 : (e) => {
          if (!reorderable) {
            if (hasOuter) return;
            e.preventDefault();
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = "move";
          hoverFolder(workspaceGroupHalf(e));
        },
        onDrop: workspaceDrag === null ? void 0 : (e) => {
          if (!reorderable) {
            if (!hasOuter) e.preventDefault();
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          dropFolder(workspaceGroupHalf(e));
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            FolderRow,
            {
              folderId,
              name: name2,
              expanded,
              depth,
              workspaceIds: workspacesBelow(folderId),
              attention: attentionOfFolder(folderId),
              containsCurrent: currentFolders.has(folderId),
              acceptsDrop: canDropInto(folderId),
              onDropWorkspace: () => {
                if (workspaceDrag === null) return;
                workspaceDropCommitted.current = true;
                if (workspaceDrag.item.startsWith("w:")) folders.place(workspaceDrag.item.slice(2), folderId);
                else folders.move(workspaceDrag.item.slice(2), folderId);
                setWorkspaceDrag(null);
              },
              reorder: reorderable ? { hover: hoverFolder, drop: dropFolder } : void 0,
              drag: {
                start: () => {
                  workspaceDropCommitted.current = false;
                  setWorkspaceDrag({ item: itemId, level: levelOf.get(itemId) ?? TOP_LEVEL, over: null });
                },
                end: () => {
                  if (workspaceDrag?.over !== null && workspaceDrag?.over !== void 0) commitWorkspaceDrag(workspaceDrag, workspaceDrag.over);
                  else setWorkspaceDrag(null);
                  workspaceDropCommitted.current = false;
                }
              },
              getTriggerProps: (target) => getTriggerProps(target),
              renderMenuButton: (target, label, size) => renderFactorySlot("contextMenu.button", { target, label, size })
            }
          ),
          inner.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { role: "group", children: inner })
        ]
      },
      `folder:${folderId}`
    );
  };
  const groupRows = renderLevel(TOP_LEVEL, [...folderEntries(null), ...looseRoots.map(groupEntry)], 0);
  const firstTop = levelsShown[TOP_LEVEL]?.[0];
  const workspaceDropAtListStart = firstTop !== void 0 && workspaceDrag?.level === TOP_LEVEL && workspaceDrag.over?.id === firstTop && workspaceDrag.over.half === "before";
  (0, import_react7.useEffect)(() => {
    lastShown.current = { ...lastShown.current, ...levelsShown };
    levelBridge.shown = lastShown.current;
    for (const [item, level] of levelOf) levelBridge.levelOf.set(item, level);
    levelBridge.orderBy = orderBy;
    levelBridge.toManual = onManualOrder;
    if (orderBy === "updated") {
      folders.clearLevelOrders();
      return;
    }
    const missing = Object.fromEntries(Object.entries(levelsShown).filter(([level]) => enhancer.levelOrder[level] === void 0));
    if (Object.keys(missing).length > 0) folders.setLevelOrders(missing);
  });
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_dsh_client_ui_primitives5.HoverCardGroup, { className: clsx_default(WorkspaceBrowser_default.treeBody, WorkspaceBrowser_default.wide), children: [
    workspaceDropAtListStart && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: WorkspaceBrowser_default.listTopDropIndicator, "aria-hidden": "true" }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
      import_dsh_client_ui_primitives5.AnimatedRows,
      {
        className: clsx_default(WorkspaceBrowser_default.list, workspaceDropAtListStart && WorkspaceBrowser_default.listTopDropActive),
        role: "tree",
        label: t("section.sessions"),
        rowKeys,
        ready: list.phase === "ready" && workspaceReady && !nativeDragActive,
        resetKey: JSON.stringify([animationResetKey, watermarkMotionKey]),
        children: [
          groups.length === 0 && enhancer.folders.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(EmptySessions, { rowState, onLeaveArchivedOnly, t }),
          groupRows
        ]
      }
    )
  ] });
}
function FlatList({
  list,
  sessionIds,
  rowState,
  onLeaveArchivedOnly,
  useSessionStatus,
  useSessionAccess,
  open,
  onSessionRenameRequest,
  usePanelInfo,
  setSessionOrder,
  workspaceReady,
  animationResetKey,
  revealSessionId,
  onSessionRevealed,
  renderSlot,
  renderFactorySlot,
  useContextMenuOpener,
  useContextMenu,
  home,
  t
}) {
  const revealSession = (0, import_react7.useCallback)((node2) => {
    onSessionRevealed(node2.id);
  }, [onSessionRevealed]);
  const panelActive = usePanelInfo((info) => info.activePanelId !== null);
  const statuses = useSessionStatus((s) => s);
  const rows = (0, import_react7.useMemo)(
    () => deriveFlat(list, sessionIds, rowState, statuses),
    [list, sessionIds, rowState, statuses]
  );
  const [drag, setDrag] = (0, import_react7.useState)(null);
  const dropCommitted = (0, import_react7.useRef)(false);
  useNativeDragAcceptance(drag !== null);
  const currentId = panelActive ? void 0 : currentRowSessionId(list);
  const commitDrag = (activeDrag, over) => {
    if (dropCommitted.current) return;
    dropCommitted.current = true;
    setDrag(null);
    const nextOrder = sessionDragOrder(sessionIds, rows, activeDrag, over);
    if (nextOrder !== void 0) setSessionOrder(FLAT_SESSION_ORDER_KEY, nextOrder);
  };
  const now = Date.now();
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.HoverCardGroup, { className: clsx_default(WorkspaceBrowser_default.treeBody, WorkspaceBrowser_default.wide), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
    import_dsh_client_ui_primitives5.AnimatedRows,
    {
      className: clsx_default(WorkspaceBrowser_default.list, WorkspaceBrowser_default.flatList),
      role: "tree",
      label: t("section.sessions"),
      rowKeys: rows.length === 0 ? ["empty"] : rows.map((row) => `session:${row.id}`),
      ready: list.phase === "ready" && workspaceReady && drag === null,
      resetKey: animationResetKey,
      children: [
        rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(EmptySessions, { rowState, onLeaveArchivedOnly, t }),
        rows.map((node2) => {
          const active = drag !== null && drag.pinned === node2.pinned;
          const normalizeHalf = (half) => node2.blank ? "after" : half;
          return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            SessionNodeItem,
            {
              node: node2,
              currentId,
              now,
              onOpen: open,
              onRenameRequest: onSessionRenameRequest,
              renderSlot,
              renderFactorySlot,
              useContextMenu,
              useContextMenuOpener,
              onReveal: node2.id === revealSessionId ? revealSession : void 0,
              useSessionAccess,
              drag: {
                start: () => {
                  dropCommitted.current = false;
                  setDrag({ accountKey: FLAT_SESSION_ORDER_KEY, sessionId: node2.id, pinned: node2.pinned, over: null });
                },
                active,
                marker: active && drag.over?.id === node2.id ? drag.over.half : null,
                hover: (half) => {
                  setDrag((current) => current === null ? current : {
                    ...current,
                    over: { id: node2.id, half: normalizeHalf(half) }
                  });
                },
                drop: (half) => {
                  if (drag !== null) commitDrag(drag, { id: node2.id, half: normalizeHalf(half) });
                },
                end: (claimed) => {
                  if (!claimed && drag?.over !== null && drag?.over !== void 0) commitDrag(drag, drag.over);
                  else setDrag(null);
                  dropCommitted.current = false;
                }
              },
              home,
              t
            },
            node2.id
          );
        })
      ]
    }
  ) });
}
function SearchResults({
  useSessions,
  useSessionStatus,
  open,
  onUnarchive,
  workspaces,
  archivedSessionIds,
  archivedFilter,
  query,
  remote,
  resultLimit,
  usePanelInfo,
  useSessionAccess,
  t
}) {
  const panelActive = usePanelInfo((info) => info.activePanelId !== null);
  const list = useSessions((s) => s);
  const statuses = useSessionStatus((s) => s);
  const currentRemote = remote.query === query ? remote : { query, status: "loading", items: [], hasMore: false };
  const [built, setBuilt] = (0, import_react7.useState)(() => ({
    list,
    workspaces,
    archivedSessionIds,
    archivedFilter,
    index: sessionSearchIndex(list, workspaces, archivedSessionIds, archivedFilter)
  }));
  let index = built.index;
  if (built.list !== list || built.workspaces !== workspaces || built.archivedSessionIds !== archivedSessionIds || built.archivedFilter !== archivedFilter) {
    index = sessionSearchIndex(list, workspaces, archivedSessionIds, archivedFilter, built.index);
    setBuilt({ list, workspaces, archivedSessionIds, archivedFilter, index });
  }
  const results = (0, import_react7.useMemo)(
    () => deriveSearchResults(
      list,
      workspaces,
      query,
      archivedSessionIds,
      archivedFilter,
      statuses,
      currentRemote,
      resultLimit,
      index
    ),
    [list, workspaces, query, archivedSessionIds, archivedFilter, statuses, currentRemote, resultLimit, index]
  );
  const pending = currentRemote.status === "loading";
  const currentId = panelActive ? void 0 : currentRowSessionId(list);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: clsx_default(WorkspaceBrowser_default.treeBody, WorkspaceBrowser_default.wide), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: WorkspaceBrowser_default.list, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: WorkspaceBrowser_default.searchTree, role: "tree", "aria-label": t("search.results.aria"), children: results.items.map((result) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      SearchResultItem,
      {
        result,
        currentId,
        onOpen: open,
        onUnarchive,
        useSessionAccess,
        t
      },
      result.id
    )) }),
    pending && /* Two skeleton rows on an empty list, one when local matches already
       show and only the content hits are outstanding. */
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { role: "status", "aria-label": t("search.pending"), children: (results.items.length === 0 ? [0, 1] : [0]).map((i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: WorkspaceBrowser_default.skeletonRow, "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: WorkspaceBrowser_default.skeletonDot }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: WorkspaceBrowser_default.skeletonBars, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: WorkspaceBrowser_default.skeletonBar }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: clsx_default(WorkspaceBrowser_default.skeletonBar, WorkspaceBrowser_default.skeletonBarWide) })
      ] })
    ] }, i)) }),
    !pending && results.items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: WorkspaceBrowser_default.empty, children: t("search.noMatches") }),
    results.hasMore && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: WorkspaceBrowser_default.searchStatus, children: t("search.hasMore", { n: resultLimit }) })
  ] }) });
}
function WorkspaceBrowser({
  wide,
  usePanelInfo,
  expandSidebar,
  useSectionScroller,
  useSessions,
  useSessionStatus,
  useSessionAccess,
  useWorkspaceAccess,
  useWorkspaces,
  useStore,
  actions,
  startSession,
  open,
  requestSessionRename,
  notifyArchivedNotOpenable,
  renameWorkspace,
  useWorkspaceActionRequest,
  settleWorkspaceAction,
  deleteWorkspace,
  insertWorkspaceBefore,
  unarchiveSession,
  createWorkspace,
  searchSessions,
  searchResultLimit,
  useDirectoryFlow,
  useHostInfo,
  useShortcuts,
  useWorkspaceShortcuts,
  requestSearch,
  requestAddWorkspace,
  closeAddWorkspace,
  setDirectoryBusy,
  renderSlot,
  renderFactorySlot,
  useContextMenuOpener,
  useContextMenu,
  t
}) {
  const home = useHostInfo((info) => info.home);
  const shortcuts = useShortcuts((rows) => rows);
  const searchShortcut = shortcuts.find((row) => row.id === "session.search");
  const addShortcut = shortcuts.find((row) => row.id === "workspace.add");
  const shortcutState = useWorkspaceShortcuts((state) => state);
  const list = useSessions((state) => state);
  const storedWorkspaces = useWorkspaces((state) => state.items);
  const defaultWorkspaceName = t("workspace.defaultName");
  const workspaces = (0, import_react7.useMemo)(
    () => storedWorkspaces.map((workspace) => ({
      ...workspace,
      title: workspaceDisplayTitle(workspace.title, defaultWorkspaceName)
    })),
    [storedWorkspaces, defaultWorkspaceName]
  );
  const workspacePhase = useWorkspaces((state) => state.phase);
  const workspaceStreamState = useWorkspaces((state) => state.state);
  const archivedSessionIds = useWorkspaces((state) => state.archivedSessionIds);
  const pinnedSessionIds = useWorkspaces((state) => state.pinnedSessionIds);
  const directoryFlowAvailable = useDirectoryFlow((occupied) => occupied);
  const groupBy = useStore((s) => s.groupBy);
  const orderBy = useStore((s) => s.orderBy);
  const archivedFilter = useStore((s) => s.archivedFilter ?? "default");
  const groupExpansion = useStore((s) => s.groupExpansion);
  const sessionOrderByAccount = useStore((s) => s.sessionOrderByAccount);
  const guardedOpen = (0, import_react7.useCallback)((sessionId) => {
    if (archivedSessionIds.includes(sessionId)) {
      notifyArchivedNotOpenable();
      return;
    }
    open(sessionId);
  }, [archivedSessionIds, notifyArchivedNotOpenable, open]);
  const leaveArchivedOnly = (0, import_react7.useCallback)(() => {
    actions.setArchivedFilter("default");
  }, [actions]);
  const workspaceReady = workspacePhase === "ready" && workspaceStreamState !== "loading";
  const currentRowId = currentRowSessionId(list);
  const currentBlank = currentRowId !== void 0 && list.byId[currentRowId]?.blank === true ? currentRowId : void 0;
  const ungroupedMemberIds = (0, import_react7.useMemo)(() => {
    const accounted = new Set(workspaces.flatMap((workspace) => workspace.sessionIds));
    return list.ids.filter((id) => list.byId[id] !== void 0 && !accounted.has(id));
  }, [list, workspaces]);
  const orderState = (0, import_react7.useMemo)(
    () => ({ pinnedSessionIds, archivedSessionIds }),
    [archivedSessionIds, pinnedSessionIds]
  );
  const rowState = (0, import_react7.useMemo)(
    () => ({ ...orderState, archivedFilter }),
    [orderState, archivedFilter]
  );
  const flatMemberIds = (0, import_react7.useMemo)(() => sessionMemberIds(list), [list]);
  const orderedWorkspaces = (0, import_react7.useMemo)(() => workspaces.map((workspace) => {
    const memberIds = workspace.sessionIds;
    const baseOrder = orderBy === "updated" ? orderByRecency(memberIds, list.byId) : reconcileManualOrder(memberIds, sessionOrderByAccount[workspace.workspaceId], list.byId, orderState);
    return {
      ...workspace,
      sessionIds: pinCurrentBlank(
        baseOrder,
        currentBlank !== void 0 && memberIds.includes(currentBlank) ? currentBlank : void 0
      )
    };
  }), [currentBlank, list.byId, orderBy, orderState, sessionOrderByAccount, workspaces]);
  const orderedUngroupedSessionIds = (0, import_react7.useMemo)(() => {
    const baseOrder = orderBy === "updated" ? orderByRecency(ungroupedMemberIds, list.byId) : reconcileManualOrder(ungroupedMemberIds, sessionOrderByAccount[UNGROUPED_KEY], list.byId, orderState);
    return pinCurrentBlank(
      baseOrder,
      currentBlank !== void 0 && ungroupedMemberIds.includes(currentBlank) ? currentBlank : void 0
    );
  }, [currentBlank, list.byId, orderBy, orderState, sessionOrderByAccount, ungroupedMemberIds]);
  const orderedFlatSessionIds = (0, import_react7.useMemo)(() => {
    const baseOrder = orderBy === "updated" ? orderByRecency(flatMemberIds, list.byId) : reconcileManualOrder(flatMemberIds, sessionOrderByAccount[FLAT_SESSION_ORDER_KEY], list.byId, orderState);
    return pinCurrentBlank(
      baseOrder,
      currentBlank !== void 0 && flatMemberIds.includes(currentBlank) ? currentBlank : void 0
    );
  }, [currentBlank, flatMemberIds, list.byId, orderBy, orderState, sessionOrderByAccount]);
  const activeSessionOrders = (0, import_react7.useMemo)(() => Object.fromEntries([
    ...orderedWorkspaces.map((workspace) => [workspace.workspaceId, workspace.sessionIds]),
    [UNGROUPED_KEY, orderedUngroupedSessionIds],
    [FLAT_SESSION_ORDER_KEY, orderedFlatSessionIds]
  ]), [orderedFlatSessionIds, orderedUngroupedSessionIds, orderedWorkspaces]);
  (0, import_react7.useEffect)(() => {
    if (workspacePhase !== "ready") return;
    actions.retainAccountKeys([
      UNGROUPED_KEY,
      FLAT_SESSION_ORDER_KEY,
      ...workspaces.map((workspace) => workspace.workspaceId)
    ]);
  }, [actions.retainAccountKeys, workspacePhase, workspaces]);
  (0, import_react7.useEffect)(() => {
    if (list.phase !== "ready" || workspaceReady || orderBy !== "manual" || currentBlank === void 0) return;
    const changed = {};
    for (const [key, ids] of Object.entries(activeSessionOrders)) {
      if (key !== FLAT_SESSION_ORDER_KEY && workspacePhase !== "ready") continue;
      const saved = sessionOrderByAccount[key] ?? [];
      if (ids[0] !== currentBlank || saved[0] === currentBlank) continue;
      changed[key] = [currentBlank, ...saved.filter((id) => id !== currentBlank)];
    }
    if (Object.keys(changed).length > 0) actions.syncSessionOrders(changed);
  }, [
    actions.syncSessionOrders,
    activeSessionOrders,
    currentBlank,
    list.phase,
    orderBy,
    sessionOrderByAccount,
    workspacePhase,
    workspaceReady
  ]);
  (0, import_react7.useEffect)(() => {
    if (list.phase !== "ready" || !workspaceReady || orderBy !== "manual" || currentBlank === void 0) return;
    const moved = Object.entries(activeSessionOrders).some(([key, ids]) => ids[0] === currentBlank && sessionOrderByAccount[key]?.[0] !== currentBlank);
    if (moved) actions.syncSessionOrders(activeSessionOrders);
  }, [
    actions.syncSessionOrders,
    activeSessionOrders,
    currentBlank,
    list.phase,
    orderBy,
    sessionOrderByAccount,
    workspaceReady
  ]);
  const saveSessionOrder = (0, import_react7.useCallback)((accountKey, order) => {
    actions.setSessionOrder(accountKey, order, activeSessionOrders);
  }, [actions, activeSessionOrders]);
  const switchToManual = (0, import_react7.useCallback)(() => {
    actions.setOrderBy("manual", activeSessionOrders);
  }, [actions, activeSessionOrders]);
  const [query, setQuery] = (0, import_react7.useState)("");
  const [searchExpanded, setSearchExpanded] = (0, import_react7.useState)(false);
  const [searchSpacingMotionEnabled, setSearchSpacingMotionEnabled] = (0, import_react7.useState)(false);
  const [searchOnExpand, setSearchOnExpand] = (0, import_react7.useState)(false);
  const [lastSearchRequest, setLastSearchRequest] = (0, import_react7.useState)(0);
  if (lastSearchRequest !== shortcutState.searchRequest) {
    setLastSearchRequest(shortcutState.searchRequest);
    if (shortcutState.searchRequest !== 0) {
      setSearchExpanded(true);
      setSearchSpacingMotionEnabled(wide);
      if (!wide) setSearchOnExpand(true);
    }
  }
  if (!wide && searchSpacingMotionEnabled) setSearchSpacingMotionEnabled(false);
  const changeSearchExpanded = (0, import_react7.useCallback)((expanded) => {
    setSearchSpacingMotionEnabled(wide);
    setSearchExpanded(expanded);
  }, [wide]);
  const [revealSessionId, setRevealSessionId] = (0, import_react7.useState)(void 0);
  const normalizedQuery = sanitizeSearchQuery(query).trim();
  const [remoteSearch, setRemoteSearch] = (0, import_react7.useState)({
    query: "",
    status: "idle",
    items: [],
    hasMore: false
  });
  const searchRoot = (0, import_react7.useRef)(null);
  const searchInput = (0, import_react7.useRef)(null);
  const { bindScrollerRef } = useSectionScroller();
  const focusSearch = (0, import_react7.useCallback)(() => {
    searchInput.current?.focus({ preventScroll: true });
  }, []);
  const wsPickerOpen = shortcutState.addRequested;
  const wsPlusRef = (0, import_react7.useRef)(null);
  const workspaceActionRequest = useWorkspaceActionRequest((value) => value);
  const openSearchResult = (0, import_react7.useCallback)((sessionId) => {
    if (archivedSessionIds.includes(sessionId)) {
      notifyArchivedNotOpenable();
      return;
    }
    setRevealSessionId(sessionId);
    setQuery("");
    changeSearchExpanded(false);
    open(sessionId);
  }, [archivedSessionIds, changeSearchExpanded, notifyArchivedNotOpenable, open]);
  const acknowledgeSessionReveal = (0, import_react7.useCallback)((sessionId) => {
    setRevealSessionId((current) => current === sessionId ? void 0 : current);
  }, []);
  (0, import_react7.useEffect)(() => {
    if (normalizedQuery !== "") setRevealSessionId(void 0);
  }, [normalizedQuery]);
  (0, import_react7.useEffect)(() => {
    if (wide && searchOnExpand) {
      const timer = window.setTimeout(() => {
        focusSearch();
        setSearchOnExpand(false);
      }, EXPAND_SLIDE_MS);
      return () => {
        window.clearTimeout(timer);
      };
    }
  }, [wide, searchOnExpand, focusSearch]);
  (0, import_react7.useEffect)(() => {
    if (shortcutState.searchRequest === 0) return;
    closeAddWorkspace();
    if (!wide || searchInput.current?.closest("[inert]")) {
      setSearchOnExpand(true);
      expandSidebar();
    } else focusSearch();
  }, [shortcutState.searchRequest, focusSearch]);
  (0, import_react7.useEffect)(() => {
    if (!wide || !searchExpanded || searchOnExpand) return;
    focusSearch();
  }, [wide, searchExpanded, searchOnExpand, focusSearch]);
  (0, import_react7.useEffect)(() => {
    if (!wide || !searchExpanded || searchOnExpand) return;
    const onClick = (event) => {
      if (searchRoot.current?.contains(event.target) === true) return;
      searchInput.current?.blur();
      if (normalizedQuery !== "") return;
      changeSearchExpanded(false);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
    };
  }, [normalizedQuery, wide, searchExpanded, searchOnExpand]);
  (0, import_react7.useEffect)(() => {
    if (normalizedQuery === "") {
      setRemoteSearch({ query: "", status: "idle", items: [], hasMore: false });
      return;
    }
    const controller = new AbortController();
    setRemoteSearch({
      query: normalizedQuery,
      status: "loading",
      items: [],
      hasMore: false
    });
    const timer = window.setTimeout(() => {
      searchSessions(normalizedQuery, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        setRemoteSearch({
          query: normalizedQuery,
          status: "ready",
          items: result.items,
          hasMore: result.hasMore
        });
      }).catch(() => {
        if (controller.signal.aborted) return;
        setRemoteSearch({
          query: normalizedQuery,
          status: "error",
          items: [],
          hasMore: false
        });
      });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [normalizedQuery, searchSessions]);
  const onSessionUnarchive = (0, import_react7.useCallback)((sessionId) => {
    unarchiveSession(sessionId).catch((reason) => {
      console.warn("session unarchive rejected:", reason);
    });
  }, [unarchiveSession]);
  const pickOrder = (0, import_react7.useCallback)((mode) => {
    actions.setOrderBy(mode, activeSessionOrders);
  }, [actions, activeSessionOrders]);
  const renderDirectoryFlow = (0, import_react7.useCallback)(
    (owner) => renderSlot("sidebar.workspaces.directoryFlow", owner),
    [renderSlot]
  );
  const pickWorkspace = (0, import_react7.useCallback)((workspaceId) => {
    closeAddWorkspace();
    startSession(workspaceId, { clearPreviousDraft: false });
  }, [closeAddWorkspace, startSession]);
  const closePicker = (0, import_react7.useCallback)(() => {
    closeAddWorkspace();
  }, [closeAddWorkspace]);
  const sectionCollapsed = useObservable(layout).sectionCollapsed;
  const orgT = useTr();
  const headerStatuses = useSessionStatus((s) => s);
  const headerAttention = (0, import_react7.useMemo)(
    () => attentionOfList(list, headerStatuses, archivedSessionIds),
    [list, headerStatuses, archivedSessionIds]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: clsx_default(WorkspaceBrowser_default.root, !wide && WorkspaceBrowser_default.rail), children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: clsx_default(WorkspaceBrowser_default.sectionHeader, wide && searchSpacingMotionEnabled && WorkspaceBrowser_default.searchSpacingMotion), "data-sidebar-workspace-header": "", children: [
      wide && // [enhancer] the section title doubles as the fold toggle.
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        SectionFoldButton,
        {
          label: groupBy === "flat" ? t("section.sessions") : t("section.workspaces"),
          labelClassName: clsx_default(WorkspaceBrowser_default.sectionLabel, WorkspaceBrowser_default.wide, searchExpanded && WorkspaceBrowser_default.sectionLabelHidden),
          attention: headerAttention
        }
      ),
      wide && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: clsx_default(WorkspaceBrowser_default.searchSlot, searchExpanded && WorkspaceBrowser_default.searchSlotExpanded), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
        "div",
        {
          ref: searchRoot,
          className: clsx_default(WorkspaceBrowser_default.search, searchExpanded && WorkspaceBrowser_default.searchExpanded),
          onClick: () => {
            closeAddWorkspace();
            changeSearchExpanded(true);
            focusSearch();
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.Tooltip, { label: t("search"), shortcutKeys: searchShortcut?.keys, side: "bottom", delayMs: 500, disabled: searchExpanded, portal: true, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                className: WorkspaceBrowser_default.searchButton,
                "aria-label": t("search.sessions.aria"),
                "aria-keyshortcuts": searchShortcut?.aria,
                "aria-expanded": searchExpanded,
                onClick: () => {
                  requestSearch();
                },
                children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconSearchOutlineRegular, { size: searchExpanded ? 11 : 14 })
              }
            ) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "input",
              {
                ref: searchInput,
                className: WorkspaceBrowser_default.searchInput,
                type: "text",
                placeholder: t("search.placeholder"),
                maxLength: SEARCH_QUERY_MAX_CODE_UNITS,
                value: query,
                tabIndex: searchExpanded ? 0 : -1,
                onChange: (e) => {
                  setQuery(sanitizeSearchQuery(e.target.value));
                },
                onKeyDown: (e) => {
                  if (e.key !== "Escape") return;
                  setQuery("");
                  changeSearchExpanded(false);
                }
              }
            ),
            searchExpanded && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                className: WorkspaceBrowser_default.clearButton,
                "aria-label": t("search.clear"),
                onClick: (e) => {
                  e.stopPropagation();
                  setQuery("");
                  changeSearchExpanded(false);
                },
                children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconCloseFillRegular, {})
              }
            )
          ]
        }
      ) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: clsx_default(WorkspaceBrowser_default.headerActions, wide && searchExpanded && WorkspaceBrowser_default.headerActionsHidden), children: [
        wide && groupBy !== "flat" && // [enhancer] create a top-level folder.
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.Tooltip, { label: orgT("folder.new"), side: "bottom", delayMs: 500, portal: true, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: WorkspaceBrowser_default.iconButton,
            "aria-label": orgT("folder.new"),
            onClick: () => {
              if (sectionCollapsed) folders.setSectionCollapsed(false);
              dialog.set({ kind: "folder-new", parentId: null });
            },
            children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M2 4.5 a1 1 0 0 1 1-1 h3.2 l1.3 1.4 H13 a1 1 0 0 1 1 1 V12 a1 1 0 0 1-1 1 H3 a1 1 0 0 1-1-1 Z", fill: "none", stroke: "currentColor", strokeWidth: "1.2", strokeLinejoin: "round" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M8 7.3 v3.6 M6.2 9.1 h3.6", stroke: "currentColor", strokeWidth: "1.2", strokeLinecap: "round" })
            ] })
          }
        ) }),
        wide && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          ViewOptionsMenu,
          {
            groupBy,
            orderBy,
            archivedFilter,
            onGroupPick: actions.setGroupBy,
            onOrderPick: pickOrder,
            onArchivedFilterPick: actions.setArchivedFilter,
            t
          }
        ),
        directoryFlowAvailable && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.Tooltip, { label: t("workspace.add"), shortcutKeys: addShortcut?.keys, side: "bottom", delayMs: 500, portal: true, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            ref: wsPlusRef,
            type: "button",
            className: WorkspaceBrowser_default.iconButton,
            "aria-label": t("workspace.add"),
            "aria-keyshortcuts": addShortcut?.aria,
            onClick: () => {
              requestAddWorkspace();
            },
            children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconProjectAddOutlineRegular, { size: wide ? 16 : 18 })
          }
        ) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        WorkspacePickFlow,
        {
          t,
          open: wsPickerOpen,
          anchorRef: wsPlusRef,
          useWorkspaces,
          createWorkspace,
          useDirectoryFlow,
          renderDirectoryFlow,
          addOnly: true,
          onBusyChange: setDirectoryBusy,
          side: "right",
          onPick: pickWorkspace,
          onClose: closePicker
        }
      )
    ] }),
    !wide && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: WorkspaceBrowser_default.search, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.Tooltip, { label: t("search"), shortcutKeys: searchShortcut?.keys, portal: true, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      "button",
      {
        type: "button",
        className: WorkspaceBrowser_default.searchButton,
        "aria-label": t("search.sessions.aria"),
        "aria-keyshortcuts": searchShortcut?.aria,
        onClick: () => {
          requestSearch();
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_dsh_client_ui_primitives5.IconSearchOutlineRegular, { size: 18 })
      }
    ) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { ref: wide ? bindScrollerRef : void 0, className: WorkspaceBrowser_default.listArea, "data-sidebar-list-area": "", children: wide && (sectionCollapsed && normalizedQuery === "" ? null : normalizedQuery !== "" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      SearchResults,
      {
        usePanelInfo,
        useSessionAccess,
        useSessions,
        useSessionStatus,
        open: openSearchResult,
        onUnarchive: onSessionUnarchive,
        workspaces,
        archivedSessionIds,
        archivedFilter,
        query: normalizedQuery,
        remote: remoteSearch,
        resultLimit: searchResultLimit,
        t
      }
    ) : groupBy === "flat" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      FlatList,
      {
        useSessionAccess,
        usePanelInfo,
        list,
        sessionIds: orderedFlatSessionIds,
        rowState,
        onLeaveArchivedOnly: leaveArchivedOnly,
        workspaceReady,
        animationResetKey: `${groupBy}/${orderBy}/${archivedFilter}`,
        useSessionStatus,
        open: guardedOpen,
        onSessionRenameRequest: requestSessionRename,
        renderSlot,
        renderFactorySlot,
        useContextMenu,
        useContextMenuOpener,
        setSessionOrder: saveSessionOrder,
        revealSessionId,
        onSessionRevealed: acknowledgeSessionReveal,
        home,
        t
      }
    ) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      SessionTree,
      {
        useSessionAccess,
        useWorkspaceAccess,
        usePanelInfo,
        list,
        shortcuts,
        useSessionStatus,
        onSessionRenameRequest: requestSessionRename,
        renderSlot,
        renderFactorySlot,
        useContextMenu,
        useContextMenuOpener,
        workspaces: orderedWorkspaces,
        ungroupedSessionIds: orderedUngroupedSessionIds,
        workspaceReady,
        nestWorkspaces: groupBy === "workspace-tree",
        animationResetKey: `${groupBy}/${orderBy}/${archivedFilter}`,
        groupExpansion,
        setGroupExpanded: actions.setGroupExpanded,
        setSessionOrder: saveSessionOrder,
        orderBy,
        onManualOrder: switchToManual,
        rowState,
        onLeaveArchivedOnly: leaveArchivedOnly,
        startSession,
        open: guardedOpen,
        insertWorkspaceBefore,
        revealSessionId,
        onSessionRevealed: acknowledgeSessionReveal,
        home,
        t
      }
    )) }),
    workspaceActionRequest !== null && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      WorkspaceDialogs,
      {
        request: workspaceActionRequest,
        workspaces,
        renameWorkspace,
        deleteWorkspace,
        settleWorkspaceAction,
        t
      },
      `${workspaceActionRequest.action}/${workspaceActionRequest.workspaceId}`
    )
  ] });
}

// src/enhancer/menus.ts
async function addWorkspaceInto(folderId) {
  const picker = uiWorkspace();
  const registry = workspacesService();
  if (picker === void 0 || registry === void 0) {
    notify(tr("folder.addWorkspaceFailed"), false);
    return;
  }
  const path = await picker.pickDirectory();
  if (path === null || path === "") return;
  try {
    const view = await registry.create({ path });
    folders.place(view.workspaceId, folderId);
    notify(tr("folder.addWorkspaceDone", { name: view.title || path.split("/").pop() || path }), true);
  } catch (error) {
    notify(tr("folder.addWorkspaceFailed"), false, error instanceof Error ? error.message : String(error));
  }
}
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
      icon: { key: "b-enhancer.changes" },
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
      icon: { key: "b-enhancer.pull" },
      run: () => runGit("pull", repo)
    },
    {
      id: `${prefix}commit`,
      label: tr("git.commit"),
      disabled: !canCommit,
      icon: { key: "b-enhancer.commit" },
      run: () => {
        dialog.set({ kind: "commit", repo: repo.id, repoLabel: repoLabel(repo) });
      }
    },
    {
      id: `${prefix}push`,
      label: tr("git.push"),
      disabled: !canPush,
      icon: { key: "b-enhancer.push" },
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
    icon: { key: "b-enhancer.check" },
    run: async () => {
      await gitActions.refresh(workspaceId, true);
    }
  };
  if (entry.repos.length === 1) return [...repoActions(entry.repos[0], ""), check];
  return [
    ...entry.repos.map((repo, index) => ({
      id: `repo-${index}`,
      label: `${repoLabel(repo)} — ${repoDetailParts(repo)[0]}`,
      icon: { key: "b-enhancer.repo" },
      children: repoActions(repo, `r${index}-`)
    })),
    check
  ];
}
function moveToFolderChildren(workspaceId) {
  const state = layout.get();
  const current = state.placement[workspaceId] ?? null;
  const ordered = [];
  const walk = (parent) => {
    for (const folder of childFolders(state, parent)) {
      ordered.push(folder.id);
      walk(folder.id);
    }
  };
  walk(null);
  return [
    {
      id: "top",
      label: tr("workspace.noFolder"),
      disabled: current === null,
      run: () => {
        folders.place(workspaceId, null);
      }
    },
    ...ordered.map((id, index) => ({
      id: `f${index}`,
      label: folderPath2(state, id),
      disabled: current === id,
      separatorBefore: index === 0,
      run: () => {
        folders.place(workspaceId, id);
      }
    })),
    {
      id: "new",
      label: tr("workspace.moveToNew"),
      separatorBefore: true,
      run: () => {
        dialog.set({ kind: "folder-new", parentId: null, placeWorkspaceId: workspaceId });
      }
    }
  ];
}
function folderMoveChildren(folderId) {
  const state = layout.get();
  const blocked = descendantsOf(state, folderId);
  blocked.add(folderId);
  const self = state.folders.find((f) => f.id === folderId);
  const ordered = [];
  const walk = (parent) => {
    for (const folder of childFolders(state, parent)) {
      if (blocked.has(folder.id)) continue;
      ordered.push(folder.id);
      walk(folder.id);
    }
  };
  walk(null);
  return [
    { id: "top", label: tr("folder.topLevel"), disabled: self?.parentId === null, run: () => {
      folders.move(folderId, null);
    } },
    ...ordered.map((id, index) => ({
      id: `f${index}`,
      label: folderPath2(state, id),
      disabled: self?.parentId === id,
      separatorBefore: index === 0,
      run: () => {
        folders.move(folderId, id);
      }
    }))
  ];
}
function registerMenus(menus) {
  const disposers = [];
  disposers.push(menus.register({
    id: "b-enhancer.workspace",
    target: "workspace",
    order: 120,
    resolve: (target) => {
      const { workspaceId } = target;
      const actions = [];
      const gitItems = gitMenu(workspaceId);
      if (gitItems.length > 0) {
        actions.push({ id: "git", label: tr("git.menu"), icon: { key: "b-enhancer.repo" }, children: gitItems });
      }
      actions.push({
        id: "move",
        label: tr("workspace.moveTo"),
        icon: { key: "b-enhancer.folder" },
        children: moveToFolderChildren(workspaceId)
      });
      const item = workspaceItem(workspaceId);
      if (levelBridge.levelOf.has(item)) {
        actions.push(
          { id: "rowUp", label: tr("folder.moveUp"), disabled: !canMoveItem(item, -1), run: () => {
            moveItem(item, -1);
          } },
          { id: "rowDown", label: tr("folder.moveDown"), disabled: !canMoveItem(item, 1), run: () => {
            moveItem(item, 1);
          } }
        );
      }
      return actions;
    }
  }));
  disposers.push(menus.register({
    id: "b-enhancer.git",
    target: GIT_TARGET,
    order: 100,
    resolve: (target) => gitMenu(target.workspaceId)
  }));
  disposers.push(menus.register({
    id: "b-enhancer.folder",
    target: FOLDER_TARGET,
    order: 100,
    resolve: (target) => {
      const { folderId } = target;
      const state = layout.get();
      const folder = state.folders.find((f) => f.id === folderId);
      if (folder === void 0) return [];
      const item = folderItem(folderId);
      return [
        { id: "add", label: tr("folder.addWorkspace"), icon: { key: "b-enhancer.add" }, run: () => addWorkspaceInto(folderId) },
        { id: "sub", label: tr("folder.newSub"), icon: { key: "b-enhancer.folder" }, run: () => {
          dialog.set({ kind: "folder-new", parentId: folderId });
        } },
        { id: "rename", label: tr("folder.rename"), run: () => {
          dialog.set({ kind: "folder-rename", folderId });
        } },
        { id: "up", label: tr("folder.moveUp"), disabled: !canMoveItem(item, -1), separatorBefore: true, run: () => {
          moveItem(item, -1);
        } },
        { id: "down", label: tr("folder.moveDown"), disabled: !canMoveItem(item, 1), run: () => {
          moveItem(item, 1);
        } },
        { id: "move", label: tr("folder.moveTo"), children: folderMoveChildren(folderId) },
        { id: "delete", label: tr("folder.delete"), danger: true, separatorBefore: true, run: () => {
          dialog.set({ kind: "folder-delete", folderId });
        } }
      ];
    }
  }));
  return () => {
    for (const dispose of disposers.reverse()) dispose();
  };
}

// src/enhancer/pluginmark.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
var PLUGINS_PANEL_ID = "plugins";
var MAX_LISTED = 8;
function commitsText(n, t) {
  return n === 1 ? t("versions.newCommit.one") : t("versions.newCommits", { n });
}
function updateLine(item) {
  if (item.kind === "registry") return tr("plugins.line.registry", { title: item.title, from: item.version ?? "?", to: item.latest ?? "?" });
  if (item.kind === "git") {
    return item.latest === null ? tr("plugins.line.git", { title: item.title, to: item.latestCommit ?? "?" }) : tr("plugins.line.registry", { title: item.title, from: item.version ?? "?", to: item.latest });
  }
  const commits = commitsText(item.behind ?? 1, tr);
  return item.latest === null ? tr("plugins.line.link", { title: item.title, commits }) : tr("plugins.line.linkVersion", { title: item.title, commits, from: item.version ?? "?", to: item.latest });
}
function updatesSummary(data) {
  const lines = [];
  if (data.updates > 0) lines.push(tr("plugins.updates", { n: data.updates }));
  else if (data.unknown > 0) lines.push(tr("plugins.unknown", { n: data.unknown }));
  else lines.push(tr("plugins.upToDate", { n: data.tracked }));
  const outdated = data.items.filter((item) => item.state === "update");
  for (const item of outdated.slice(0, MAX_LISTED)) lines.push(`• ${updateLine(item)}`);
  if (outdated.length > MAX_LISTED) lines.push(tr("plugins.more", { n: outdated.length - MAX_LISTED }));
  if (data.updates > 0 && data.unknown > 0) lines.push(tr("plugins.unknown", { n: data.unknown }));
  const unchecked = data.items.filter((item) => item.state === "unknown");
  for (const item of unchecked.slice(0, MAX_LISTED)) lines.push(`• ${item.title}: ${item.detail}`);
  lines.push(tr("plugins.checked", { when: relativeTime(data.checkedAt) }));
  return lines.join("\n");
}
function PluginsUpdateMark({ wide = true }) {
  useTr();
  const { phase, data } = useObservable(pluginUpdates);
  if (data === null) {
    if (phase !== "error") return null;
    return wide ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "bwe-pmark bwe-pmark-unknown", role: "img", "aria-label": tr("plugins.failed"), title: tr("plugins.failed"), children: "?" }) : null;
  }
  if (!data.available || data.tracked === 0) return null;
  const text = updatesSummary(data);
  if (!wide) {
    return data.updates > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "bwe-pmark bwe-pmark-dot", role: "img", "aria-label": text, title: text }) : null;
  }
  if (data.updates > 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "bwe-pmark bwe-pmark-update", role: "img", "aria-label": text, title: text, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("svg", { width: "9", height: "9", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M5 1.5 V8.5 M2 5.5 L5 8.5 L8 5.5", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }) }),
      data.updates
    ] });
  }
  if (data.unknown > 0) return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "bwe-pmark bwe-pmark-unknown", role: "img", "aria-label": text, title: text, children: "?" });
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "bwe-pmark bwe-pmark-ok", role: "img", "aria-label": text, title: text, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { width: "12", height: "12", viewBox: "0 0 12 12", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("circle", { cx: "6", cy: "6", r: "6", fill: "currentColor" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M3.3 6.2 L5.2 8 L8.8 4.2", fill: "none", stroke: "#fff", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" })
  ] }) });
}

// src/enhancer/pluginupdates.tsx
var import_react8 = require("react");
var import_jsx_runtime7 = require("react/jsx-runtime");
var STALE_MS = 5 * 6e4;
function newestText(item, t) {
  if (item.state === "update") {
    if (item.latest !== null) return item.latest;
    if (item.kind === "link") return commitsText(item.behind ?? 1, t);
    return t("versions.newerCommit", { c: item.latestCommit ?? "?" });
  }
  if (item.state === "current") return item.latest ?? item.version ?? "—";
  return "—";
}
var KIND_KEY = {
  registry: "versions.source.registry",
  git: "versions.source.git",
  link: "versions.source.link",
  other: "versions.source.other"
};
function updateTip(item, t) {
  if (item.kind === "link") return t("updates.tip.link");
  return t("updates.tip.replace", { from: item.version ?? "?", to: item.latest ?? "?" });
}
function StatusChip({ item }) {
  const t = useTr();
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: clsx_default("bwe-pvChip", `bwe-pvChip-${item.state}`), title: item.detail, children: t(`versions.status.${item.state}`) });
}
function ActionCell({ item, busyName, onOpen }) {
  const t = useTr();
  if (item.state !== "update") return null;
  if (busyName === item.name) return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "bwe-pvBusy", role: "status", children: t("updates.updating") });
  if (item.canUpdate === true) {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      "button",
      {
        type: "button",
        className: "bwe-pBtn bwe-pBtnPrimary",
        disabled: busyName !== null,
        title: updateTip(item, t),
        onClick: () => {
          void updatePlugin(item.name);
        },
        children: t("updates.action")
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "bwe-pvBlock", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { children: t(`updates.block.${item.updateBlock ?? "unknown-spec"}`) }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "bwe-pBtn bwe-pBtnQuiet", onClick: onOpen, children: t("updates.open") })
  ] });
}
function PluginsUpdatesTab({ openPackage }) {
  const t = useTr();
  const { phase, data } = useObservable(pluginUpdates);
  const { name: busyName, outcomes } = useObservable(pluginUpdateRun);
  (0, import_react8.useEffect)(() => {
    if (data === null || Date.now() - data.checkedAt > STALE_MS) void checkPluginUpdates();
  }, []);
  const checking = phase === "checking";
  const updatable = (data?.items ?? []).filter((item) => item.state === "update" && item.canUpdate === true);
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "bwe-pv", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "bwe-pvHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "bwe-pvHeadline", children: [
        data === null ? phase === "error" ? t("plugins.failed") : t("versions.checking") : data.available ? updatesSummary(data).split("\n")[0] : t("versions.unavailable"),
        data !== null && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "bwe-pvWhen", children: [
          " · ",
          t("plugins.checked", { when: relativeTime(data.checkedAt) })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "bwe-pvHeadBtns", children: [
        updatable.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "button",
          {
            type: "button",
            className: "bwe-pBtn bwe-pBtnPrimary",
            disabled: busyName !== null || checking,
            onClick: () => {
              void updatePlugins(updatable.map((item) => item.name));
            },
            children: t("updates.updateAll", { n: updatable.length })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "button",
          {
            type: "button",
            className: "bwe-pBtn",
            disabled: checking || busyName !== null,
            onClick: () => {
              forgetUpdateOutcomes();
              void checkPluginUpdates(true);
            },
            children: checking ? t("versions.checking") : t("versions.checkAgain")
          }
        )
      ] })
    ] }),
    data !== null && data.items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "bwe-pEmpty", children: t("versions.empty") }),
    data !== null && data.items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("table", { className: "bwe-pvTable", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("tr", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("th", { scope: "col", children: t("versions.col.plugin") }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("th", { scope: "col", children: t("versions.col.installed") }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("th", { scope: "col", children: t("versions.col.newest") }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("th", { scope: "col", children: t("versions.col.status") }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("th", { scope: "col", children: t("versions.col.source") }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("th", { scope: "col", children: t("versions.col.action") })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("tbody", { children: data.items.map((item) => {
        const outcome = outcomes[item.name];
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("tr", { className: clsx_default(item.state === "update" && "bwe-pvRowUpdate"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("td", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "bwe-pvName", title: item.name, onClick: () => {
              openPackage(item.name);
            }, children: item.title }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "bwe-pvPkg", children: item.name }),
            outcome !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: clsx_default("bwe-pvOutcome", outcome.ok ? "bwe-pvOutcome-ok" : "bwe-pvOutcome-bad"), role: "status", children: [
              outcome.ok ? "✓ " : "✕ ",
              outcome.message
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("td", { className: "bwe-pvVer", children: item.version ?? "—" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("td", { className: clsx_default("bwe-pvVer", item.state === "update" && "bwe-pvNewer"), children: newestText(item, t) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StatusChip, { item }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("td", { children: t(KIND_KEY[item.kind]) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ActionCell, { item, busyName, onOpen: () => {
            openPackage(item.name);
          } }) })
        ] }, item.name);
      }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "bwe-pvHow", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "bwe-pvHowTitle", children: t("versions.how.title") }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("ul", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("li", { children: t("versions.how.registry") }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("li", { children: t("versions.how.git") }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("li", { children: t("versions.how.link") })
      ] })
    ] })
  ] });
}
function PluginVersionBadge({ subject }) {
  const t = useTr();
  const { data } = useObservable(pluginUpdates);
  if (subject.kind !== "bundle" || subject.pkg === void 0 || data === null) return null;
  const item = data.items.find((candidate) => candidate.name === subject.pkg?.name);
  if (item === void 0) return null;
  if (item.state === "update") {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "bwe-pvBadge bwe-pvBadge-update", title: item.detail, children: t("versions.badge.newest", { v: newestText(item, t) }) });
  }
  if (item.state === "current") return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "bwe-pvBadge bwe-pvBadge-ok", title: item.detail, children: t("versions.badge.latest") });
  return null;
}

// src/enhancer/panel.tsx
var import_react10 = require("react");

// src/enhancer/compare.tsx
var import_react9 = require("react");

// src/enhancer/diff.ts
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

// src/enhancer/compare.tsx
var import_jsx_runtime8 = require("react/jsx-runtime");
function useFold(name2) {
  const key = `b-dsh-workspace-enhancer.fold.${name2}`;
  const [open, setOpen] = (0, import_react9.useState)(() => {
    try {
      return (window.localStorage.getItem(key) ?? window.localStorage.getItem(key.replace("enhancer", "organizer"))) !== "closed";
    } catch {
      return true;
    }
  });
  const toggle = (0, import_react9.useCallback)(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-seg", role: "radiogroup", "aria-label": label, children: options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
    "button",
    {
      type: "button",
      role: "radio",
      "aria-checked": option.id === value,
      title: option.title,
      className: clsx_default("bwe-segBtn", option.id === value && "bwe-segOn"),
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
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: clsx_default("bwe-sideTag", side === "online" ? "bwe-sideOnline" : "bwe-sideLocal"), children: side === "online" ? t(short ? "cmp.github.short" : "cmp.github") : t(short ? "cmp.local.short" : "cmp.local") });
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
  const [open, setOpen] = (0, import_react9.useState)(false);
  const [apps, setApps] = (0, import_react9.useState)([]);
  const [pos, setPos] = (0, import_react9.useState)(null);
  const box = (0, import_react9.useRef)(null);
  (0, import_react9.useEffect)(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-openIn", ref: box, children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
      "button",
      {
        type: "button",
        className: clsx_default(compact ? "bwe-pIcon" : "bwe-pBtn"),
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
        children: compact ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M9 3 H13 V7 M13 3 L7.5 8.5 M11 9.5 V12.5 a.5 .5 0 0 1-.5.5 H3.5 a.5 .5 0 0 1-.5-.5 V5.5 a.5 .5 0 0 1 .5-.5 H6.5", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
          label ?? t("cmp.openIn"),
          " ▾"
        ] })
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-menu", role: "menu", "aria-label": heading, style: pos === null ? void 0 : { top: pos.top, right: pos.right }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-menuHead", children: heading }),
      apps.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-menuHead", children: "…" }),
      apps.map((app) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", role: "menuitem", className: "bwe-menuItem", onClick: (event) => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-banner", children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-bannerRow bwe-bannerOnline", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-bannerWho", children: online ? t("cmp.github") : t("cmp.lastCommit") }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-bannerRef", title: data.ref ?? "", children: data.ref }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-bannerInfo", title: commitLine(online ? data.online : data.local), children: commitLine(online ? data.online : data.local) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-bannerRow bwe-bannerLocal", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-bannerWho", children: t("cmp.local") }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-bannerRef", title: data.branch ?? "", children: data.branch ?? t("panel.detached") }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-bannerInfo", children: [
        online ? commitLine(data.local) : "",
        uncommitted > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-bannerDirty", children: [
          online ? " · " : "",
          t("cmp.uncommitted", { n: uncommitted })
        ] })
      ] })
    ] }),
    online && (data.ahead > 0 || data.behind > 0) && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-bannerCounts", children: [
      data.ahead > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-sideLocalText", children: [
        "↑ ",
        t("cmp.toPush", { n: data.ahead })
      ] }),
      data.behind > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-sideOnlineText", children: [
        "↓ ",
        t("cmp.toUpdate", { n: data.behind })
      ] })
    ] })
  ] });
}
function Marked({ row }) {
  if (row.mark === void 0) return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_jsx_runtime8.Fragment, { children: row.text === "" ? " " : row.text });
  const [from, to] = row.mark;
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
    row.text.slice(0, from),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("mark", { className: row.kind === "add" ? "bwe-markAdd" : "bwe-markDel", children: row.text.slice(from, to) }),
    row.text.slice(to)
  ] });
}
function DiffTable({ diff, split }) {
  const t = useTr();
  const rows = (0, import_react9.useMemo)(() => markInline(parseUnifiedDiff(diff)), [diff]);
  const pairs = (0, import_react9.useMemo)(() => split ? toSplit(rows) : [], [rows, split]);
  if (rows.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: t("panel.noDiff") });
  if (split) {
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-dTable bwe-dSplit", role: "region", "aria-label": t("cmp.diffAria"), children: pairs.map((pair, index) => pair.kind === "hunk" ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-dHunk", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
      "⋯ ",
      pair.text
    ] }) }, index) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-dPair", children: [pair.left, pair.right].map((row, side) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: clsx_default("bwe-dHalf", row === null ? "bwe-dEmpty" : row.kind === "add" ? "bwe-dAdd" : row.kind === "del" ? "bwe-dDel" : void 0), children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-dNo", children: row === null ? "" : (side === 0 ? row.oldNo : row.newNo) ?? "" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-dText", children: row === null ? "" : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Marked, { row }) })
    ] }, side)) }, index)) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-dTable", role: "region", "aria-label": t("cmp.diffAria"), children: rows.map((row, index) => row.kind === "hunk" ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-dHunk", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
    "⋯ ",
    row.text
  ] }) }, index) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: clsx_default("bwe-dRow", row.kind === "add" && "bwe-dAdd", row.kind === "del" && "bwe-dDel"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-dNo", children: row.oldNo ?? "" }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-dNo", children: row.newNo ?? "" }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-dSign", children: row.kind === "add" ? "+" : row.kind === "del" ? "−" : " " }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-dText", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Marked, { row }) })
  ] }, index)) });
}
function useAsync(load, deps) {
  const [state, setState] = (0, import_react9.useState)({ value: null, error: null });
  (0, import_react9.useEffect)(() => {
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
  if (error !== null) return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote bwe-error", children: error });
  if (value === null) return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: t("panel.diffLoading") });
  if (!value.exists) return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: at === "online" ? t("cmp.notOnGithub") : t("cmp.notHere") });
  if (value.binary) return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: t("panel.binary") });
  if (value.truncated) return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: t("panel.tooBig") });
  const lines = value.content.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-dTable", role: "region", "aria-label": t(at === "online" ? "cmp.githubFileAria" : "cmp.localFileAria", { name: file }), children: lines.map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-dRow", children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-dNo", children: index + 1 }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-dText", children: line === "" ? " " : line })
  ] }, index)) });
}
function FileInspector({ repo, base, path, file, data, onOpenFile, open, onToggle }) {
  const t = useTr();
  const changed = file !== null;
  const [mode, setMode] = (0, import_react9.useState)(changed ? "changes" : "local");
  const [split, setSplit] = (0, import_react9.useState)(false);
  const [full, setFull] = (0, import_react9.useState)(false);
  (0, import_react9.useEffect)(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: "bwe-inspect", "aria-label": t("panel.diffOf", { name: path }), children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-inspectHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: "bwe-inspectToggle", "aria-expanded": open, title: open ? t("cmp.fold.hideViewer") : t("cmp.fold.showViewer"), onClick: onToggle, children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Chevron, { open }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-inspectName", title: path, children: name2 }),
        !changed && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-foldHint", children: t("cmp.unchanged") }),
        !open && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-foldHint", children: t("cmp.fold.folded") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-inspectBtns", children: [
        file?.status !== "D" && !incoming && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "bwe-pIcon", title: t("panel.openFile"), "aria-label": t("panel.openFileNamed", { name: name2 }), onClick: () => {
          onOpenFile(path);
        }, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M3 2.5 h6 l4 4 V13 a.5 .5 0 0 1-.5.5 h-9.5 a.5 .5 0 0 1-.5-.5 Z M9 2.5 V6.5 H13", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinejoin: "round" }) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(OpenInMenu, { repo, file: path, compact: true })
      ] })
    ] }),
    open && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-inspectBar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Segmented, { value: mode, options: modes, onChange: setMode, label: t("cmp.viewAs") }),
        mode === "changes" && changed && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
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
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "bwe-check", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { type: "checkbox", checked: full, onChange: (event) => {
              setFull(event.target.checked);
            } }),
            t("cmp.fullFile")
          ] })
        ] })
      ] }),
      mode === "changes" && changed && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-legend", "aria-label": t("cmp.legendAria"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-legendOld", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: "−" }),
            " ",
            t("cmp.old"),
            ": ",
            oldLabel
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-legendNew", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: "+" }),
            " ",
            t("cmp.new"),
            ": ",
            newLabel
          ] })
        ] }),
        incoming && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-note bwe-noteOnline", children: t("cmp.incomingNote") }),
        !incoming && file?.side === "both" && base === "online" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-note", children: t("cmp.bothNote") }),
        diff.error !== null ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote bwe-error", children: diff.error }) : diff.value === null ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: t("panel.diffLoading") }) : diff.value.binary ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: t("panel.binary") }) : diff.value.diff === "" ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: diff.value.truncated ? t("panel.tooBig") : t("panel.noDiff") }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(DiffTable, { diff: diff.value.diff, split }),
          diff.value.truncated && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: t("panel.truncated") })
        ] })
      ] }),
      mode !== "changes" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: clsx_default("bwe-viewing", mode === "online" ? "bwe-viewingOnline" : "bwe-viewingLocal"), role: "status", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(SideTag, { side: mode }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: mode === "online" ? t("cmp.viewingGithub", { ref: data.ref ?? "", sha: data.online?.short ?? "" }) : t("cmp.viewingLocal") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(FileText, { repo, file: path, at: mode })
      ] })
    ] })
  ] });
}
var SIDE_MARK = {
  local: { glyph: "↑", cls: "bwe-sideLocalText", key: "cmp.side.local" },
  online: { glyph: "↓", cls: "bwe-sideOnlineText", key: "cmp.side.online" },
  both: { glyph: "⇅", cls: "bwe-sideBothText", key: "cmp.side.both" }
};
function Chevron({ open }) {
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("svg", { className: clsx_default("bwe-chev", open && "bwe-chevOpen"), width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M3 1.5 L7 5 L3 8.5", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function TreeRow({ node: node2, depth, label, open, selected, showSides, repo, onToggle, onSelect }) {
  const t = useTr();
  const file = node2.file;
  const changed = file !== void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("li", { role: "treeitem", "aria-expanded": node2.dir ? open : void 0, "aria-selected": selected, className: clsx_default("bwe-tRow", selected && "bwe-tRowOn", !node2.dir && !changed && "bwe-tQuiet"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: "bwe-tMain", style: { paddingInlineStart: 4 + depth * 14 }, onClick: node2.dir ? onToggle : onSelect, title: node2.path, children: [
      node2.dir ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Chevron, { open }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-chev" }),
      file !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: clsx_default("bwe-st", `bwe-st-${file.status}`), title: t(`cmp.status.${file.status}`), children: file.status }) : node2.dir ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-folderGlyph", "aria-hidden": "true", children: "▣" }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-st bwe-st-none" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: clsx_default("bwe-tName", node2.dir && "bwe-tDir"), children: label }),
      node2.dir && node2.changed > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-tCounts", title: t("cmp.folderTip", { n: node2.changed }), children: [
        showSides && node2.local + node2.both > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-sideLocalText", children: [
          "↑",
          node2.local + node2.both
        ] }),
        showSides && node2.online + node2.both > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-sideOnlineText", children: [
          "↓",
          node2.online + node2.both
        ] }),
        !showSides && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: node2.changed })
      ] }),
      file !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-tCounts", children: [
        file.uncommitted && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-dirtyDot", title: t("cmp.notCommitted"), children: "●" }),
        showSides && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: SIDE_MARK[file.side].cls, title: t(SIDE_MARK[file.side].key), children: SIDE_MARK[file.side].glyph }),
        file.binary ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-num", children: "bin" }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
          file.added > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-numAdd", children: [
            "+",
            file.added
          ] }),
          file.deleted > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-numDel", children: [
            "−",
            file.deleted
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-tOpen", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(OpenInMenu, { repo, file: node2.path, dir: node2.dir, compact: true }) })
  ] });
}
function ComparePane({ repo, signature, onOpenFile }) {
  const t = useTr();
  const [base, setBase] = (0, import_react9.useState)("online");
  const [tick, setTick] = (0, import_react9.useState)(0);
  const [selected, setSelected] = (0, import_react9.useState)(null);
  const [layout2, setLayout] = (0, import_react9.useState)("tree");
  const [showAll, setShowAll] = (0, import_react9.useState)(false);
  const [side, setSide] = (0, import_react9.useState)("all");
  const [query, setQuery] = (0, import_react9.useState)("");
  const [toggled, setToggled] = (0, import_react9.useState)({});
  const [noOnline, setNoOnline] = (0, import_react9.useState)(false);
  const [treeOpen, toggleTree] = useFold("files");
  const [fileOpen, toggleFile] = useFold("viewer");
  const cmp = useAsync((signal) => api.compare(repo, base, signal), [repo, base, signature, tick]);
  const [data, setData] = (0, import_react9.useState)(null);
  const [error, setError] = (0, import_react9.useState)(null);
  (0, import_react9.useEffect)(() => {
    if (cmp.value !== null) {
      setData(cmp.value);
      setError(null);
    } else if (cmp.error !== null) setError(cmp.error);
  }, [cmp.value, cmp.error]);
  (0, import_react9.useEffect)(() => {
    setData(null);
    setSelected(null);
    setToggled({});
    setSide("all");
    setQuery("");
    setNoOnline(false);
    setBase("online");
  }, [repo]);
  (0, import_react9.useEffect)(() => {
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
  const treeLayout = layout2 === "tree" || files.length === 0;
  const shown = (0, import_react9.useMemo)(() => files.filter((file) => (side === "all" || (side === "local" ? file.side !== "online" : file.side !== "local")) && (q === "" || file.path.toLowerCase().includes(q))), [files, side, q]);
  const tree = (0, import_react9.useMemo)(() => buildTree(shown, showAll && treeLayout ? (allFiles.value?.paths ?? []).filter((p) => q === "" || p.toLowerCase().includes(q)) : void 0), [shown, showAll, treeLayout, allFiles.value, q]);
  const rows = (0, import_react9.useMemo)(() => {
    if (!treeLayout) return shown.map((file) => ({ node: { name: file.path, path: file.path, dir: false, children: [], file, changed: 1, local: 0, online: 0, both: 0, added: file.added, deleted: file.deleted }, depth: 0, label: file.path }));
    const many = shown.length > 60;
    return flatten(tree, (path) => toggled[path] ?? (many ? path.split("/").length <= 1 : true));
  }, [tree, treeLayout, shown, toggled]);
  const chosen = files.find((file) => file.path === selected) ?? null;
  const unchangedOk = chosen === null && selected !== null && showAll && (allFiles.value === null || allFiles.value.paths.includes(selected));
  (0, import_react9.useEffect)(() => {
    if (data === null || selected !== null) return;
    const first = firstChanged(tree);
    if (first !== null) setSelected(first.path);
  }, [data, tree, selected]);
  (0, import_react9.useEffect)(() => {
    if (data !== null && selected !== null && !files.some((file) => file.path === selected) && !(showAll && (allFiles.value === null || allFiles.value.paths.includes(selected)))) setSelected(null);
  }, [data, files, selected, showAll, allFiles.value]);
  const reload = (0, import_react9.useCallback)(() => {
    setTick((n) => n + 1);
  }, []);
  const online = base === "online" && data?.ref != null;
  const uncommittedCount = files.filter((file) => file.uncommitted).length;
  const sums = (0, import_react9.useMemo)(() => ({
    added: files.reduce((n, file) => n + file.added, 0),
    deleted: files.reduce((n, file) => n + file.deleted, 0),
    here: files.filter((file) => file.side !== "online").length,
    github: files.filter((file) => file.side !== "local").length
  }), [files]);
  if (data === null) {
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-pEmpty bwe-cmpLoading", children: error !== null ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-error", children: error }) : t("panel.loading") });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-cmp", children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-cmpTop", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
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
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "bwe-pBtn bwe-pBtnQuiet", onClick: reload, title: t("cmp.reload"), children: "↻" })
    ] }),
    noOnline && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-note", children: t("cmp.noOnline") }),
    data.reason === "no-commits" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-note", children: t("cmp.noCommits") }),
    data.ref !== null && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(CompareBanner, { data, uncommitted: uncommittedCount }),
    online && data.behind > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-note bwe-noteOnline", children: t("cmp.staleNote") }),
    data.ref !== null && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
        "button",
        {
          type: "button",
          className: "bwe-foldHead",
          "aria-expanded": treeOpen,
          title: treeOpen ? t("cmp.fold.hideFiles") : t("cmp.fold.showFiles"),
          onClick: toggleTree,
          disabled: files.length === 0 && !showAll,
          children: [
            (files.length > 0 || showAll) && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Chevron, { open: treeOpen }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-foldTitle", children: files.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: online ? t("cmp.same") : t("panel.noChanges") }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: t("cmp.filesDiffer", { n: files.length }) }),
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-numAdd", children: [
                "+",
                sums.added
              ] }),
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "bwe-numDel", children: [
                "−",
                sums.deleted
              ] })
            ] }) }),
            (files.length > 0 || showAll) && !treeOpen && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "bwe-foldHint", children: t("cmp.fold.folded") })
          ]
        }
      ),
      files.length === 0 && !showAll && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "bwe-check bwe-checkAll", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { type: "checkbox", checked: showAll, onChange: (event) => {
          setShowAll(event.target.checked);
        } }),
        t("cmp.showAll")
      ] }),
      (files.length > 0 || showAll) && treeOpen && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
        online && files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-filters", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Segmented, { value: side, onChange: setSide, label: t("cmp.filter"), options: [
          { id: "all", label: t("cmp.filter.all", { n: files.length }) },
          { id: "local", label: `↑ ${t("cmp.filter.local", { n: sums.here })}`, title: t("cmp.filter.localTip") },
          { id: "online", label: `↓ ${t("cmp.filter.online", { n: sums.github })}`, title: t("cmp.filter.onlineTip") }
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bwe-treeBar", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { className: "bwe-search", type: "search", value: query, placeholder: t("cmp.search"), "aria-label": t("cmp.search"), onChange: (event) => {
            setQuery(event.target.value);
          } }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Segmented, { value: treeLayout ? "tree" : "list", onChange: setLayout, label: t("cmp.layoutTree"), options: [{ id: "tree", label: t("cmp.tree") }, { id: "list", label: t("cmp.list") }] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "bwe-check bwe-checkAll", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { type: "checkbox", checked: showAll, disabled: !treeLayout, onChange: (event) => {
            setShowAll(event.target.checked);
          } }),
          t("cmp.showAll")
        ] }),
        online && files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-keyLine", children: t("cmp.key") })
      ] }),
      (files.length > 0 || showAll) && treeOpen && (rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-pEmpty", children: t("cmp.noMatch") }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("ul", { className: "bwe-tree", role: "tree", "aria-label": t("cmp.treeAria"), children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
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
      data.truncated && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-diffNote", children: t("cmp.truncatedList") }),
      chosen !== null || unchangedOk ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(FileInspector, { repo, base, path: selected, file: chosen, data, onOpenFile, open: fileOpen, onToggle: toggleFile }) : (files.length > 0 || showAll) && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "bwe-pEmpty", children: t("cmp.pick") })
    ] })
  ] });
}

// src/enhancer/panel.tsx
var import_jsx_runtime9 = require("react/jsx-runtime");
var PANEL_ID = "@ml-hub476/b-dsh-workspace-enhancer/git";
function useSessionGit(cwd, active) {
  const [data, setData] = (0, import_react10.useState)({ phase: "loading", payload: null, error: null });
  const [tick, setTick] = (0, import_react10.useState)(0);
  const generation = useObservable(git);
  const reload = (0, import_react10.useCallback)(() => {
    setTick((n) => n + 1);
  }, []);
  (0, import_react10.useEffect)(() => {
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
  const [checking, setChecking] = (0, import_react10.useState)(false);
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
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("section", { className: "bwe-pRepo", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "bwe-pRepoHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "bwe-pRepoTitle", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "bwe-pRepoName", title: repo.path, children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "bwe-pBranch", children: repo.detached ? t("panel.detached") : repo.branch ?? "—" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: clsx_default("bwe-badge", "bwe-badgeStatic"), children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(BadgeBody, { repos: [repo], busy }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-pStatus", children: busyText ?? repoDetailParts(repo).join(" · ") }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "bwe-pActions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "bwe-pBtn", disabled: !canPull, onClick: () => {
          void run("pull");
        }, children: t("git.update") }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "button",
          {
            type: "button",
            className: "bwe-pBtn bwe-pBtnPrimary",
            disabled: !canCommit,
            onClick: () => {
              dialog.set({ kind: "commit", repo: repo.id, repoLabel: label });
            },
            children: t("git.commit")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "bwe-pBtn", disabled: !canPush, onClick: () => {
          void run("push");
        }, children: t("git.push") }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "button",
          {
            type: "button",
            className: "bwe-pBtn bwe-pBtnQuiet",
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
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(OpenInMenu, { repo: repo.id })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(ComparePane, { repo: repo.id, signature, onOpenFile: (relative) => {
      onOpenFile(`${repo.path}/${relative}`);
    } }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "bwe-pFoot", children: [
      repo.lastFetchAt === null ? t("git.neverChecked") : t("git.lastChecked", { when: relativeTime(repo.lastFetchAt) }),
      repo.remoteUrl !== null && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
        " · ",
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "bwe-pRemote", title: repo.remoteUrl, children: repo.remoteUrl.replace(/^https?:\/\//, "").replace(/\.git$/, "") })
      ] })
    ] })
  ] });
}
function GitPanelBody(props) {
  const t = useTr();
  const { tab, panel } = props.useTabInfo();
  const sessionCwd = useSessionCwd(props.sessionId);
  const target = useObservable(panelTarget);
  (0, import_react10.useEffect)(() => {
    if (target !== null && target.claimedBy === void 0 && tab.visible) panelTarget.set({ ...target, claimedBy: props.sessionId });
  }, [target, tab.visible, props.sessionId]);
  const pointed = target !== null && (target.claimedBy === void 0 || target.claimedBy === props.sessionId) ? target : null;
  const cwd = pointed?.path ?? sessionCwd;
  const { data, reload } = useSessionGit(cwd, tab.visible);
  const [chosen, setChosen] = (0, import_react10.useState)(null);
  (0, import_react10.useEffect)(() => {
    if (pointed?.repoId !== void 0) setChosen(pointed.repoId);
  }, [pointed?.repoId, pointed?.path]);
  const reloadRef = (0, import_react10.useRef)(reload);
  reloadRef.current = reload;
  (0, import_react10.useEffect)(() => tab.actions.bindCommands?.({ refresh: () => {
    reloadRef.current();
  } }), [tab.actions]);
  const onOpenFile = (0, import_react10.useCallback)((absolutePath) => {
    const address = fileAddressFor(props.sessionId, cwd, absolutePath);
    try {
      if (panel.isFloating) tab.actions.openResource(address);
      else tab.actions.openResource(address, { paneId: panel.id });
    } catch (error) {
      notify(tr("panel.openFailed"), false, error instanceof Error ? error.message : String(error));
    }
  }, [props.sessionId, cwd, panel.id, panel.isFloating, tab.actions]);
  if (cwd === void 0) return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-panel", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-pEmpty", children: t("panel.noSession") }) });
  if (data.phase === "loading" && data.payload === null) return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-panel", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-pEmpty", children: t("panel.loading") }) });
  if (data.payload === null) return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-panel", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-pEmpty bwe-error", children: data.error ?? t("git.state.error") }) });
  const payload = data.payload;
  if (payload.repos.length === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "bwe-panel", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-pPath", title: cwd, children: cwd }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-pEmpty", children: payload.workspaceId === null ? t("panel.outside") : t("panel.noRepo") })
    ] });
  }
  const ordered = [...payload.repos].sort((a, b) => Number(b.id === payload.focusRepo) - Number(a.id === payload.focusRepo));
  const selected = ordered.find((repo) => repo.id === chosen) ?? ordered[0];
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "bwe-panel", children: [
    pointed !== null && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "bwe-pointed", role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: t("panel.pointed", { name: pointed.label }) }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "bwe-pBtn bwe-pBtnQuiet", onClick: () => {
        panelTarget.set(null);
      }, children: t("panel.backToSession") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-pPath", title: cwd, children: payload.workspacePath ?? cwd }),
    ordered.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "bwe-pTabs", role: "tablist", "aria-label": t("panel.repos"), children: ordered.map((repo) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": repo.id === selected.id,
        className: clsx_default("bwe-pTab", repo.id === selected.id && "bwe-pTabOn"),
        title: repoDetailParts(repo).join(" · "),
        onClick: () => {
          setChosen(repo.id);
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: repo.relative === "" ? repo.name : repo.relative }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "bwe-badge bwe-badgeStatic", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(BadgeBody, { repos: [repo], busy: false }) })
        ]
      },
      repo.id
    )) }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(RepoSection, { repo: selected, workspaceId: payload.workspaceId ?? void 0, onChanged: reload, onOpenFile }, selected.id)
  ] });
}
function GitGuideArt() {
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("svg", { width: "40", height: "40", viewBox: "0 0 40 40", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "4", y: "4", width: "32", height: "32", rx: "8", fill: "var(--dsw-alias-bg-layer-2)" }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("circle", { cx: "14", cy: "13", r: "3", fill: "none", stroke: "var(--dsw-alias-brand-primary)", strokeWidth: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("circle", { cx: "14", cy: "27", r: "3", fill: "none", stroke: "var(--dsw-alias-brand-primary)", strokeWidth: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("circle", { cx: "26", cy: "17", r: "3", fill: "none", stroke: "var(--dsw-alias-state-warn-primary)", strokeWidth: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M14 16 V24 M26 20 C26 24 18 23 15.5 25", fill: "none", stroke: "var(--dsw-alias-label-secondary)", strokeWidth: "2", strokeLinecap: "round" })
  ] });
}
function SessionGitChip(props) {
  useTr();
  const cwd = useSessionCwd(props.sessionId);
  const snapshot2 = useObservable(git);
  const repos = (0, import_react10.useMemo)(() => {
    if (cwd === void 0) return [];
    let best;
    for (const workspace of Object.values(snapshot2.byWorkspace)) {
      const inside = cwd === workspace.path || cwd.startsWith(`${workspace.path}/`);
      if (inside && (best === void 0 || workspace.path.length > best.path.length)) best = workspace;
    }
    return best?.repos ?? [];
  }, [cwd, snapshot2.byWorkspace]);
  if (repos.length === 0) return null;
  const status = repos.map((repo) => `${repo.relative || repo.name}: ${repoDetailParts(repo).join(", ")}`).join("\n");
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
    "button",
    {
      type: "button",
      className: "bwe-headerChip",
      title: `${tr("panel.title")}
${status}`,
      "aria-label": tr("panel.openAria", { status }),
      onClick: () => {
        openChangesPage();
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(BadgeBody, { repos, busy: false })
      ]
    }
  );
}

// src/enhancer/overview.tsx
var import_react11 = require("react");
var import_jsx_runtime10 = require("react/jsx-runtime");
var OVERVIEW_PANEL_ID = "@ml-hub476/b-dsh-workspace-enhancer/workspace";
var OVERVIEW_PANEL_KIND = "b-enhancer-workspace";
function baseName(path) {
  const trimmed = path.replace(/[\\/]+$/, "");
  const cut = Math.max(trimmed.lastIndexOf("/"), trimmed.lastIndexOf("\\"));
  return cut === -1 ? trimmed : trimmed.slice(cut + 1);
}
function useConnectorSummary(active, tick) {
  const [state, setState] = (0, import_react11.useState)({ phase: "idle", summary: null, error: null });
  (0, import_react11.useEffect)(() => {
    if (!active) return;
    const controller = new AbortController();
    setState((prev) => ({ ...prev, phase: prev.summary === null ? "loading" : prev.phase }));
    api.connectors(controller.signal).then((summary) => {
      if (controller.signal.aborted) return;
      setState({ phase: "ready", summary, error: null });
    }).catch((error) => {
      if (controller.signal.aborted) return;
      setState((prev) => ({
        ...prev,
        phase: prev.summary === null ? "error" : "ready",
        error: error instanceof Error ? error.message : String(error)
      }));
    });
    return () => {
      controller.abort();
    };
  }, [active, tick]);
  return state;
}
function stateText(state, t) {
  switch (state) {
    case "enabled":
    case "on":
      return t("overview.connectors.on");
    case "installed":
    case "off":
      return t("overview.connectors.off");
    case "missing":
      return t("overview.connectors.missing");
    case "failed":
      return t("overview.connectors.failed");
    default:
      return t("overview.connectors.unknown");
  }
}
function stateTone(state) {
  switch (state) {
    case "enabled":
    case "on":
      return "bwe-ovStateOn";
    case "installed":
    case "off":
      return "bwe-ovStateOff";
    case "failed":
      return "bwe-ovStateFailed";
    default:
      return "bwe-ovStateMuted";
  }
}
function ConnectorStateChip({ state }) {
  const t = useTr();
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: clsx_default("bwe-ovState", stateTone(state)), children: stateText(state, t) });
}
function GitGlyph() {
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("path", { d: "M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function LinkGlyph() {
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("path", { d: "M6.8 9.2 L9.2 6.8 M5.6 11.3 l-1 1 a1.9 1.9 0 0 1 -2.7 -2.7 l2.1 -2.1 a1.9 1.9 0 0 1 2.7 0 M10.4 4.7 l1 -1 a1.9 1.9 0 0 1 2.7 2.7 l-2.1 2.1 a1.9 1.9 0 0 1 -2.7 0", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function OverviewRepo({ repo, workspacePath, workspaceName, onChanged }) {
  const t = useTr();
  const snapshot2 = useObservable(git);
  const pending = snapshot2.pending[repo.id];
  const busy = pending !== void 0 || repo.busy !== null;
  const label = repo.relative === "" ? repo.name : repo.relative;
  const canPull = !busy && repo.upstream !== null && repo.behind > 0 && repo.state !== "conflict";
  const canCommit = !busy && changeCount(repo) > 0 && repo.conflicted === 0;
  const canPush = !busy && repo.hasRemote && !repo.detached && (repo.upstream === null || repo.ahead > 0) && repo.state !== "conflict";
  const busyText = pending !== void 0 ? tr(`git.busy.${pending === "refresh" ? "fetch" : pending}`) : repo.busy !== null ? tr(`git.busy.${repo.busy}`) : null;
  const run = async (kind) => {
    const result = kind === "pull" ? await gitActions.pull(repo.id) : await gitActions.push(repo.id);
    notify(
      result.ok ? tr(`git.done.${kind}`, { name: label }) : tr(`git.failed.${kind}`, { name: label }),
      result.ok,
      result.ok ? void 0 : result.output
    );
    onChanged();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("article", { className: "bwe-ovRepo", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovRepoTop", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "bwe-ovRepoName", title: repo.path, children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "bwe-pBranch", children: repo.detached ? t("panel.detached") : repo.branch ?? "—" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "bwe-badge bwe-badgeStatic", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(BadgeBody, { repos: [repo], busy }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: clsx_default("bwe-ovRepoStatus", repo.state === "error" && "bwe-error"), title: repo.error ?? void 0, children: busyText ?? repoDetailParts(repo).join(" · ") }),
    changeCount(repo) > 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovCounts", children: [
      t("git.changesSummary", { staged: repo.staged, unstaged: repo.unstaged, untracked: repo.untracked }),
      repo.conflicted > 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
        " · ",
        t("panel.group.conflict"),
        ": ",
        repo.conflicted
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovRepoActions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "bwe-pBtn", disabled: !canPull, onClick: () => {
        void run("pull");
      }, children: t("git.update") }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "button",
        {
          type: "button",
          className: "bwe-pBtn bwe-pBtnPrimary",
          disabled: !canCommit,
          onClick: () => {
            dialog.set({ kind: "commit", repo: repo.id, repoLabel: label });
          },
          children: t("git.commit")
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "bwe-pBtn", disabled: !canPush, onClick: () => {
        void run("push");
      }, children: t("git.push") }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
        "button",
        {
          type: "button",
          className: "bwe-pBtn bwe-pBtnQuiet",
          onClick: () => {
            openChangesPage({ path: workspacePath, label: workspaceName, repoId: repo.id });
          },
          children: [
            t("overview.repo.changes"),
            " →"
          ]
        }
      )
    ] })
  ] });
}
function OfficialConnectorRow({ item }) {
  const t = useTr();
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("li", { className: "bwe-ovRow", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "bwe-ovName", children: t(`connector.${item.id}`) }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(ConnectorStateChip, { state: item.state })
  ] });
}
function CustomConnectorRow({ server }) {
  const t = useTr();
  const transport = server.transport === null ? null : t(server.transport === "stdio" ? "overview.connectors.transport.stdio" : "overview.connectors.transport.http");
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("li", { className: "bwe-ovServer", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovRow", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "bwe-ovName", title: server.name, children: server.name }),
      transport !== null && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "bwe-ovTransport", children: transport }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(ConnectorStateChip, { state: server.state })
    ] }),
    server.state === "failed" && server.error !== null && server.error !== "" && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "bwe-ovError", children: server.error })
  ] });
}
function ConnectorsCard({ state, onRetry }) {
  const t = useTr();
  const summary = state.summary;
  const official = summary?.official;
  const custom = summary?.custom;
  let body;
  if (state.phase === "idle" || state.phase === "loading" && summary === null) {
    body = /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "bwe-pEmpty", children: t("overview.connectors.loading") });
  } else if (summary === null) {
    body = /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovErrorBlock", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "bwe-error", children: state.error ?? t("overview.connectors.error") }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "bwe-pBtn", onClick: onRetry, children: t("overview.connectors.retry") })
    ] });
  } else {
    body = /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
      !summary.connectorsAvailable && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "bwe-ovNotice", role: "status", children: t("overview.connectors.disabled") }),
      state.error !== null && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "bwe-ovError", children: state.error }),
      summary.errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "bwe-ovError", title: summary.errors.join("\n"), children: summary.errors[0] }),
      official !== void 0 && official.available ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("h3", { className: "bwe-ovH3", children: t("overview.connectors.official") }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("ul", { className: "bwe-ovList", children: official.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(OfficialConnectorRow, { item }, item.id)) })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "bwe-note", children: t("overview.connectors.officialUnavailable") }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("h3", { className: "bwe-ovH3", children: t("overview.connectors.custom") }),
      custom !== void 0 && custom.available ? custom.items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "bwe-ovQuiet", children: t("overview.connectors.none") }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("ul", { className: "bwe-ovList", children: custom.items.map((server) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(CustomConnectorRow, { server }, server.id)) }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "bwe-note", children: t("overview.connectors.customUnavailable") })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("section", { className: "bwe-ovCard", "aria-label": t("overview.connectors.title"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovCardHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovHeading", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "bwe-ovGlyph", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(LinkGlyph, {}) }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("h2", { className: "bwe-ovH2", children: t("overview.connectors.title") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "bwe-pBtn bwe-pBtnQuiet", onClick: () => {
        openConnectorsPage();
      }, children: [
        t("overview.connectors.open"),
        " ↗"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovBody", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "bwe-ovHint", children: t("overview.connectors.hint") }),
      body
    ] })
  ] });
}
function openOverviewSidebar() {
  const sidebar = runtime.get("sidebarRight");
  if (sidebar?.openTab === void 0) {
    notify(tr("overview.cantOpen"), false, "The right sidebar service is not available (sidebarRight).");
    return;
  }
  try {
    sidebar.openTab(OVERVIEW_PANEL_KIND);
    if (sidebar.isExpanded?.() === false) sidebar.toggleExpanded?.();
  } catch (error) {
    notify(tr("overview.cantOpen"), false, error instanceof Error ? error.message : String(error));
  }
}
function WorkspaceOverview({ sessionId, active, variant }) {
  const t = useTr();
  const cwd = useSessionCwd(sessionId);
  const { data, reload: reloadGit } = useSessionGit(cwd, active);
  const [tick, setTick] = (0, import_react11.useState)(0);
  const connectors = useConnectorSummary(active, tick);
  const refresh = (0, import_react11.useCallback)(() => {
    reloadGit();
    setTick((n) => n + 1);
  }, [reloadGit]);
  const payload = data.payload;
  const workspacePath = payload?.workspacePath ?? cwd;
  const workspaceName = workspacePath === void 0 ? t("overview.eyebrow") : baseName(workspacePath) || workspacePath;
  const ordered = payload === null ? [] : [...payload.repos].sort((a, b) => Number(b.id === payload.focusRepo) - Number(a.id === payload.focusRepo));
  let gitBody;
  if (cwd === void 0) {
    gitBody = /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "bwe-pEmpty", children: t("panel.noSession") });
  } else if (data.phase === "loading" && payload === null) {
    gitBody = /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "bwe-pEmpty", children: t("panel.loading") });
  } else if (payload === null) {
    gitBody = /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "bwe-pEmpty bwe-error", children: data.error ?? t("git.state.error") });
  } else if (payload.repos.length === 0) {
    gitBody = /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "bwe-pEmpty", children: payload.workspaceId === null ? t("panel.outside") : t("panel.noRepo") });
  } else {
    gitBody = /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "bwe-ovRepos", children: ordered.map((repo) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      OverviewRepo,
      {
        repo,
        workspacePath: workspacePath ?? cwd,
        workspaceName,
        onChanged: reloadGit
      },
      repo.id
    )) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { "data-bwe-overview": variant, className: clsx_default("bwe-ovRoot", variant === "view" ? "bwe-ovRootView" : "bwe-ovRootSidebar"), children: /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovInner", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("header", { className: "bwe-ovHero", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovHeroMain", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "bwe-ovEyebrow", children: t("overview.eyebrow") }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("h1", { className: "bwe-ovTitle", children: workspaceName }),
        cwd !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "bwe-ovPath", title: cwd, children: cwd })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovHeroActions", children: [
        variant === "view" && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "bwe-pBtn", onClick: () => {
          openOverviewSidebar();
        }, children: t("overview.openSide") }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "bwe-pBtn", onClick: refresh, children: t("overview.refresh") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovGrid", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("section", { className: "bwe-ovCard", "aria-label": t("overview.git.title"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovCardHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "bwe-ovHeading", children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "bwe-ovGlyph", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(GitGlyph, {}) }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("h2", { className: "bwe-ovH2", children: t("overview.git.title") }),
            payload !== null && payload.repos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "bwe-ovPill", children: t(payload.repos.length === 1 ? "overview.git.repoCountOne" : "overview.git.repoCount", { n: payload.repos.length }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "bwe-pBtn bwe-pBtnQuiet", onClick: () => {
            openChangesPage();
          }, children: [
            t("overview.git.open"),
            " ↗"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "bwe-ovBody", children: gitBody })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(ConnectorsCard, { state: connectors, onRetry: () => {
        setTick((n) => n + 1);
      } })
    ] })
  ] }) });
}
function OverviewGuideArt() {
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("svg", { width: "40", height: "40", viewBox: "0 0 40 40", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "4", y: "4", width: "32", height: "32", rx: "8", fill: "var(--dsw-alias-bg-layer-2)" }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "10", y: "11", width: "9", height: "18", rx: "2.5", fill: "none", stroke: "var(--dsw-alias-brand-primary)", strokeWidth: "1.8" }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "22", y: "11", width: "9", height: "9", rx: "2.5", fill: "none", stroke: "var(--dsw-alias-state-success-primary)", strokeWidth: "1.8" }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("path", { d: "M24 25 H28 M26 23 V27", fill: "none", stroke: "var(--dsw-alias-label-secondary)", strokeWidth: "1.6", strokeLinecap: "round" })
  ] });
}
function WorkspaceOverviewView({ sessionId }) {
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(WorkspaceOverview, { sessionId, active: true, variant: "view" });
}
function OverviewPanelBody({ sessionId, useTabInfo }) {
  const { tab } = useTabInfo();
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(WorkspaceOverview, { sessionId, active: tab.visible, variant: "sidebar" });
}

// src/client/index.tsx
var import_jsx_runtime11 = require("react/jsx-runtime");
var name = "b-dsh-workspace-enhancer";
var inject = ["slots", "contextMenus", "locale", "sessions", "workspaces", "uiWorkspace", "sidebarRight", "sidebarRightTabs"];
var PACKAGE = "@ml-hub476/b-dsh-workspace-enhancer";
var SLOT = "sidebar.workspaces";
var SeatBoundary = class extends import_react12.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error("[b-dsh-workspace-enhancer] the enhanced list crashed; showing the built-in list instead", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
};
var glyph = (d) => function Glyph() {
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "bwe-menuIcon", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("path", { d, fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) }) });
};
var ICONS = {
  "b-enhancer.pull": glyph("M8 2.5 V11 M4.5 7.5 L8 11 L11.5 7.5 M3 13.5 H13"),
  "b-enhancer.push": glyph("M8 13 V4.5 M4.5 8 L8 4.5 L11.5 8 M3 2.5 H13"),
  "b-enhancer.commit": glyph("M2 8 H5.5 M10.5 8 H14 M8 5.5 A2.5 2.5 0 1 1 8 10.5 A2.5 2.5 0 1 1 8 5.5"),
  "b-enhancer.check": glyph("M13 8 A5 5 0 1 1 11.5 4.4 M13 2.5 V5 H10.5"),
  "b-enhancer.changes": glyph("M2.5 3 H13.5 V13 H2.5 Z M10 3 V13 M4.5 6.5 H7.5 M4.5 9.5 H7.5"),
  "b-enhancer.repo": glyph("M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11")
};
function apply(ctx) {
  const slots = ctx.get("slots");
  if (slots === void 0) return;
  runtime.locale = ctx.get("locale");
  runtime.contextMenus = ctx.get("contextMenus");
  runtime.get = (service) => {
    let fromGet;
    try {
      fromGet = ctx.get(service);
    } catch {
      fromGet = void 0;
    }
    if (fromGet !== void 0) return fromGet;
    try {
      return ctx[service];
    } catch {
      return void 0;
    }
  };
  ctx.effect(() => {
    const tag = document.createElement("style");
    tag.dataset.plugin = PACKAGE;
    tag.textContent = "/* src/browser/client/rows/WorkspaceBrowser.module.css */\n.WorkspaceBrowser_root {\n  --workspace-toolbar-height: 36px;\n  --workspace-toolbar-gap: 0px;\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  box-sizing: border-box;\n}\n.WorkspaceBrowser_root:not(.WorkspaceBrowser_rail) {\n  flex: none;\n  max-height: 100cqh;\n}\n.WorkspaceBrowser_root:not(.WorkspaceBrowser_rail):has(.WorkspaceBrowser_searchExpanded) {\n  height: 100cqh;\n}\n.WorkspaceBrowser_iconButton {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  padding: 0;\n  background: transparent;\n  cursor: pointer;\n  color: var(--dsw-alias-label-secondary);\n}\n.WorkspaceBrowser_iconButton:focus-visible,\n.WorkspaceBrowser_searchButton:focus-visible,\n.WorkspaceBrowser_clearButton:focus-visible {\n  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: -2px;\n}\n@media (hover: hover) {\n  .WorkspaceBrowser_iconButton:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n  }\n}\n.WorkspaceBrowser_viewOptionsMenu {\n  min-width: 200px;\n}\n.WorkspaceBrowser_sectionHeader {\n  flex: none;\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 4px;\n  height: var(--workspace-toolbar-height);\n  padding-left: var(--dsh-sidebar-row-padding);\n  margin-bottom: var(--workspace-toolbar-gap);\n  box-sizing: border-box;\n  border-radius: var(--dsw-radius-md);\n  overflow: hidden;\n  color: var(--dsw-alias-label-tertiary);\n}\n.WorkspaceBrowser_root:not(.WorkspaceBrowser_rail) .WorkspaceBrowser_sectionHeader.WorkspaceBrowser_searchSpacingMotion {\n  transition:\n    margin-right 180ms var(--ds-ease-in-out),\n    padding-inline 180ms var(--ds-ease-in-out),\n    gap 180ms var(--ds-ease-in-out);\n}\n.WorkspaceBrowser_root:not(.WorkspaceBrowser_rail) .WorkspaceBrowser_sectionHeader:not(:has(.WorkspaceBrowser_searchExpanded)) {\n  margin-right: -4px;\n  padding-right: 1px;\n}\n.WorkspaceBrowser_sectionLabel {\n  position: relative;\n  left: -1px;\n  flex: none;\n  max-width: 45%;\n  min-width: 0;\n  overflow: hidden;\n  white-space: nowrap;\n  line-height: 20px;\n  opacity: 1;\n  visibility: visible;\n  transition:\n    max-width 180ms var(--ds-ease-in-out),\n    margin-right 180ms var(--ds-ease-in-out),\n    opacity 120ms var(--ds-ease-in-out),\n    transform 180ms var(--ds-ease-in-out),\n    visibility 0s linear;\n}\n.WorkspaceBrowser_sectionLabelHidden {\n  max-width: 0;\n  margin-right: -4px;\n  opacity: 0;\n  transform: translateX(-4px);\n  visibility: hidden;\n  transition-delay:\n    0s,\n    0s,\n    0s,\n    0s,\n    180ms;\n}\n.WorkspaceBrowser_searchSlot {\n  flex: 1;\n  max-width: 28px;\n  min-width: 0;\n  display: flex;\n  align-items: center;\n  margin-left: auto;\n  padding-left: 0;\n  box-sizing: border-box;\n  transition: max-width 180ms var(--ds-ease-in-out), padding-left 180ms var(--ds-ease-in-out);\n}\n.WorkspaceBrowser_searchSlotExpanded {\n  max-width: 100%;\n  padding-left: 0;\n}\n.WorkspaceBrowser_headerActions {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  max-width: 60px;\n  opacity: 1;\n  overflow: hidden;\n  visibility: visible;\n  transition:\n    max-width 180ms var(--ds-ease-in-out),\n    opacity 120ms var(--ds-ease-in-out),\n    transform 180ms var(--ds-ease-in-out),\n    visibility 0s linear;\n}\n.WorkspaceBrowser_headerActionsHidden {\n  max-width: 0;\n  opacity: 0;\n  transform: translateX(4px);\n  visibility: hidden;\n  pointer-events: none;\n  transition-delay:\n    0s,\n    0s,\n    0s,\n    180ms;\n}\n.WorkspaceBrowser_search {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 0;\n  width: 100%;\n  height: 28px;\n  margin: 0;\n  padding: 0;\n  box-sizing: border-box;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  background: transparent;\n  cursor: text;\n  color: var(--dsw-alias-label-secondary);\n  overflow: hidden;\n  transition:\n    width 180ms var(--ds-ease-in-out),\n    padding 180ms var(--ds-ease-in-out),\n    border-color 180ms var(--ds-ease-in-out),\n    background-color 180ms var(--ds-ease-in-out);\n}\n.WorkspaceBrowser_root:not(.WorkspaceBrowser_rail) .WorkspaceBrowser_sectionHeader:has(.WorkspaceBrowser_searchExpanded) {\n  margin-right: 0;\n  padding-inline: calc(var(--dsh-sidebar-paint-inset) + 1px);\n  gap: 0;\n}\n.WorkspaceBrowser_sectionHeader .WorkspaceBrowser_wide.WorkspaceBrowser_sectionLabelHidden {\n  margin-right: 0;\n}\n.WorkspaceBrowser_searchExpanded {\n  width: 100%;\n  height: 32px;\n  margin-inline: 0;\n  padding: 0 4px 0 0;\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  border-radius: var(--dsw-radius-md);\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n}\n.WorkspaceBrowser_searchButton {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  padding: 0;\n  background: transparent;\n  cursor: pointer;\n  color: inherit;\n}\n.WorkspaceBrowser_searchExpanded .WorkspaceBrowser_searchButton {\n  width: 28px;\n  height: 32px;\n}\n@media (hover: hover) {\n  .WorkspaceBrowser_searchButton:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n  }\n  .WorkspaceBrowser_searchExpanded .WorkspaceBrowser_searchButton:hover {\n    background: transparent;\n  }\n}\n.WorkspaceBrowser_searchInput {\n  flex: 1;\n  width: 0;\n  min-width: 0;\n  border: none;\n  outline: none;\n  background: transparent;\n  opacity: 0;\n  pointer-events: none;\n  font-size: 13px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-primary);\n  transition: opacity 120ms var(--ds-ease-in-out);\n}\n.WorkspaceBrowser_searchExpanded .WorkspaceBrowser_searchInput {\n  margin-left: -2px;\n  opacity: 1;\n  pointer-events: auto;\n}\n.WorkspaceBrowser_searchInput::placeholder {\n  color: var(--dsw-alias-label-tertiary);\n}\n.WorkspaceBrowser_clearButton {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  height: 24px;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  padding: 0;\n  background: transparent;\n  cursor: pointer;\n  color: var(--dsw-alias-label-secondary);\n}\n@media (hover: hover) {\n  .WorkspaceBrowser_clearButton:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n  }\n}\n.WorkspaceBrowser_rail .WorkspaceBrowser_sectionHeader {\n  gap: 0;\n  padding-left: 0;\n  margin-bottom: 12px;\n  justify-content: flex-start;\n}\n.WorkspaceBrowser_rail .WorkspaceBrowser_headerActions {\n  max-width: none;\n}\n.WorkspaceBrowser_rail .WorkspaceBrowser_iconButton {\n  width: 36px;\n  height: 36px;\n  border-radius: var(--dsw-radius-md);\n  color: var(--dsw-alias-label-primary);\n}\n.WorkspaceBrowser_rail .WorkspaceBrowser_search {\n  width: 36px;\n  height: 36px;\n  padding: 0;\n  margin: 0 0 12px;\n  gap: 0;\n  border-radius: var(--dsw-radius-md);\n  border-color: transparent;\n  background: transparent;\n}\n.WorkspaceBrowser_rail .WorkspaceBrowser_searchButton {\n  width: 36px;\n  height: 36px;\n  border-radius: var(--dsw-radius-md);\n  color: var(--dsw-alias-label-primary);\n}\n@media (hover: hover) {\n  .WorkspaceBrowser_rail .WorkspaceBrowser_searchButton:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n  }\n}\n.WorkspaceBrowser_listArea {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  overflow: visible;\n}\n.WorkspaceBrowser_root:not(.WorkspaceBrowser_rail) .WorkspaceBrowser_listArea {\n  display: block;\n  margin-left: -4px;\n  margin-right: calc(2px - var(--dsh-sidebar-inline-padding));\n  padding-left: 4px;\n  padding-right: calc(var(--dsh-sidebar-inline-padding) - var(--dsh-scrollbar-width) - 2px);\n  overflow-x: hidden;\n  overflow-y: auto;\n  scrollbar-gutter: stable;\n}\n@container scroll-state(scrollable: bottom) {\n  .WorkspaceBrowser_root:not(.WorkspaceBrowser_rail) .WorkspaceBrowser_listArea {\n    overflow-y: hidden;\n  }\n}\n.WorkspaceBrowser_treeBody {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  position: relative;\n}\n.WorkspaceBrowser_wide {\n  animation: WorkspaceBrowser_wide-in 200ms var(--ds-ease-in-out);\n}\n@keyframes WorkspaceBrowser_wide-in {\n  from {\n    opacity: 0;\n  }\n}\n.WorkspaceBrowser_list {\n  flex: 1;\n  min-height: 0;\n  overflow: visible;\n  padding-bottom: 16px;\n}\n.WorkspaceBrowser_flatList > * + *,\n.WorkspaceBrowser_searchTree > [role=treeitem] + [role=treeitem],\n.WorkspaceBrowser_groupSection > * + * {\n  margin-top: 2px;\n}\n.WorkspaceBrowser_searchStatus {\n  padding: 10px 12px;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-tertiary);\n}\n.WorkspaceBrowser_skeletonRow {\n  display: flex;\n  align-items: flex-start;\n  gap: var(--dsh-sidebar-label-gap);\n  box-sizing: border-box;\n  min-height: 48px;\n  padding: 6px var(--dsh-sidebar-row-padding) 7px;\n}\n.WorkspaceBrowser_skeletonDot {\n  flex: none;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  corner-shape: round;\n}\n.WorkspaceBrowser_skeletonBars {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.WorkspaceBrowser_skeletonDot,\n.WorkspaceBrowser_skeletonBar {\n  background: var(--dsw-alias-bg-skeleton);\n  animation: WorkspaceBrowser_search-skeleton 2s cubic-bezier(0.36, 0, 0.64, 1) infinite;\n}\n.WorkspaceBrowser_skeletonBar {\n  width: 65%;\n  height: 16px;\n  border-radius: var(--dsw-radius-xs);\n}\n.WorkspaceBrowser_skeletonBarWide {\n  width: 90%;\n  height: 13px;\n}\n@keyframes WorkspaceBrowser_search-skeleton {\n  0% {\n    opacity: 1;\n  }\n  40% {\n    opacity: 0.6;\n  }\n  80%, 100% {\n    opacity: 1;\n  }\n}\n.WorkspaceBrowser_groupSection {\n  position: relative;\n}\n.WorkspaceBrowser_groupSection + .WorkspaceBrowser_groupSection {\n  margin-top: 4px;\n}\n.WorkspaceBrowser_listTopDropIndicator,\n.WorkspaceBrowser_workspaceDropBefore::before,\n.WorkspaceBrowser_workspaceDropAfter::after {\n  content: \"\";\n  position: absolute;\n  z-index: 1;\n  left: 0;\n  right: 0;\n  height: 12px;\n  background:\n    linear-gradient(\n      55deg,\n      transparent calc(50% - 1px),\n      var(--dsw-alias-state-business-primary) calc(50% - 1px) calc(50% + 1px),\n      transparent calc(50% + 1px)) 0 0 / 5px 7px no-repeat,\n    linear-gradient(\n      125deg,\n      transparent calc(50% - 1px),\n      var(--dsw-alias-state-business-primary) calc(50% - 1px) calc(50% + 1px),\n      transparent calc(50% + 1px)) 0 5px / 5px 7px no-repeat,\n    linear-gradient(var(--dsw-alias-state-business-primary) 0 0) 4px 5px / calc(100% - 4px) 2px no-repeat;\n  pointer-events: none;\n}\n.WorkspaceBrowser_listTopDropIndicator {\n  top: -8px;\n}\n.WorkspaceBrowser_listTopDropActive > .WorkspaceBrowser_workspaceDropBefore:first-child::before {\n  display: none;\n}\n.WorkspaceBrowser_workspaceDropBefore::before {\n  top: -8px;\n}\n.WorkspaceBrowser_workspaceDropAfter::after {\n  bottom: -8px;\n}\n.WorkspaceBrowser_sessionOverflowButton {\n  width: 100%;\n  height: 28px;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  padding: 0 var(--dsh-sidebar-row-padding) 0 calc(var(--dsh-sidebar-row-padding) + 16px + var(--dsh-sidebar-label-gap) + var(--dsh-workspace-indent, 0px));\n  background: transparent;\n  cursor: pointer;\n  text-align: left;\n  font-size: 12px;\n  color: var(--dsw-alias-label-tertiary);\n}\n.WorkspaceBrowser_groupSection > .WorkspaceBrowser_sessionOverflowButton {\n  margin-top: 0;\n}\n@media (hover: hover) {\n  .WorkspaceBrowser_sessionOverflowButton:hover {\n    background: transparent;\n    color: var(--dsw-alias-label-secondary);\n  }\n}\n.WorkspaceBrowser_empty {\n  padding: 16px 12px;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 13px;\n}\n.WorkspaceBrowser_emptyState {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 8px;\n  margin-top: 80px;\n  padding: 0 12px;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 13px;\n  line-height: 20px;\n}\n.WorkspaceBrowser_emptyState > svg {\n  margin-bottom: 4px;\n  color: var(--dsw-alias-label-caption);\n}\n.WorkspaceBrowser_emptyAction {\n  padding: 0;\n  border: none;\n  background: none;\n  cursor: pointer;\n  font-size: 13px;\n  line-height: 20px;\n  color: var(--dsw-alias-link);\n}\n.WorkspaceBrowser_renameInput {\n  box-sizing: border-box;\n  width: 100%;\n  height: 44px;\n  padding: 7px 14px;\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  border-radius: var(--dsw-radius-lg);\n  outline: none;\n  background: transparent;\n  font-size: 14px;\n  font-weight: 400;\n  line-height: 22px;\n  color: var(--dsw-alias-label-primary);\n}\n.WorkspaceBrowser_renameInput:disabled {\n  color: var(--dsw-alias-label-dimmed);\n}\n.WorkspaceBrowser_renameError {\n  margin-top: 8px;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-state-error-primary);\n}\n.WorkspaceBrowser_deleteAction:not(:disabled) {\n  color: var(--dsw-alias-state-error-primary);\n}\n.WorkspaceBrowser_deleteStatus {\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-secondary);\n}\n.WorkspaceBrowser_archiveActivity {\n  margin: 0 0 8px;\n  padding-left: 18px;\n  font-size: 13px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-primary);\n}\n.WorkspaceBrowser_archiveActivity li {\n  overflow-wrap: anywhere;\n}\n@media (pointer: coarse) {\n  .WorkspaceBrowser_searchInput,\n  .WorkspaceBrowser_renameInput {\n    font-size: 16px;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .WorkspaceBrowser_wide {\n    animation: none;\n  }\n  .WorkspaceBrowser_skeletonDot,\n  .WorkspaceBrowser_skeletonBar {\n    animation: none;\n  }\n  .WorkspaceBrowser_root:not(.WorkspaceBrowser_rail) .WorkspaceBrowser_sectionHeader.WorkspaceBrowser_searchSpacingMotion,\n  .WorkspaceBrowser_search,\n  .WorkspaceBrowser_sectionLabel,\n  .WorkspaceBrowser_searchSlot,\n  .WorkspaceBrowser_searchInput,\n  .WorkspaceBrowser_headerActions {\n    transition: none;\n  }\n}\n\n/* src/browser/client/rows/Rows.module.css */\n.Rows_projectRow,\n.Rows_sessionRow {\n  display: flex;\n  align-items: center;\n  gap: var(--dsh-sidebar-label-gap);\n  border-radius: var(--dsw-radius-md);\n  border-inline: var(--dsh-sidebar-paint-inset) solid transparent;\n  background-clip: padding-box;\n  box-sizing: border-box;\n  padding: 0 8px;\n  padding-inline-start: calc(var(--dsh-sidebar-row-padding) - var(--dsh-sidebar-paint-inset) + var(--dsh-workspace-indent, 0px));\n  cursor: pointer;\n  -webkit-user-select: none;\n  user-select: none;\n  color: var(--dsw-alias-label-primary);\n}\n@media (hover: hover) {\n  .Rows_projectRow:hover {\n    background-color: var(--dsw-alias-interactive-bg-hover);\n  }\n}\n.Rows_sessionRow.Rows_selected {\n  background-color: var(--dsw-alias-interactive-bg-hover);\n}\n.Rows_dragPreview {\n  background: var(--dsw-specific-sidebar-fill);\n}\n.Rows_searchResultRow {\n  display: flex;\n  flex-direction: column;\n  align-items: stretch;\n  width: 100%;\n  min-height: 48px;\n  box-sizing: border-box;\n  border: none;\n  border-radius: var(--dsw-radius-lg);\n  padding: 4px calc(var(--dsh-sidebar-row-padding) - var(--dsh-sidebar-paint-inset));\n  border-inline: var(--dsh-sidebar-paint-inset) solid transparent;\n  background: transparent;\n  background-clip: padding-box;\n  cursor: pointer;\n  text-align: left;\n  color: var(--dsw-alias-label-primary);\n}\n@media (hover: hover) {\n  .Rows_searchResultRow:hover {\n    background-color: var(--dsw-alias-interactive-bg-hover);\n  }\n}\n.Rows_searchResultRow.Rows_selected {\n  background-color: var(--dsw-alias-interactive-bg-hover);\n}\n.Rows_searchResultHeading {\n  display: flex;\n  align-items: center;\n  min-width: 0;\n}\n.Rows_searchResultTitle {\n  flex: 0 1 auto;\n  min-width: 0;\n  margin: 0 var(--dsh-sidebar-label-gap);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 14px;\n  line-height: 20px;\n}\n.Rows_searchResultMeta {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  margin-left: calc(16px + var(--dsh-sidebar-label-gap));\n}\n.Rows_searchResultWorkspace,\n.Rows_searchResultSnippet {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 12px;\n  line-height: 17px;\n}\n.Rows_searchResultWorkspace {\n  flex: none;\n  max-width: 40%;\n  color: var(--dsw-alias-label-tertiary);\n}\n.Rows_searchResultWorkspace:only-child {\n  max-width: 100%;\n}\n.Rows_searchResultSnippet {\n  flex: 1;\n  min-width: 0;\n  color: var(--dsw-alias-label-secondary);\n}\n.Rows_projectRow {\n  height: 32px;\n  align-items: center;\n  box-sizing: border-box;\n}\n.Rows_projectRow .Rows_rowActions {\n  height: 20px;\n}\n.Rows_sessionRow {\n  height: 32px;\n  gap: 0;\n}\n.Rows_sessionRow .Rows_title {\n  margin: 0 12px 0 var(--dsh-sidebar-label-gap);\n}\n.Rows_slot {\n  flex: none;\n  width: 16px;\n  height: 20px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--dsw-alias-label-tertiary);\n}\n.Rows_visuallyHidden {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n  white-space: nowrap;\n}\n.Rows_folderActive {\n  color: var(--dsw-alias-state-business-primary);\n}\n.Rows_projectRow .Rows_chevron {\n  display: none;\n}\n@media (hover: hover) {\n  .Rows_projectRow:hover .Rows_chevron {\n    display: inline-flex;\n  }\n  .Rows_projectRow:hover .Rows_folder {\n    display: none;\n  }\n}\n.Rows_arrow {\n  transition: transform 150ms var(--ds-ease-in-out);\n}\n.Rows_arrowOpen {\n  transform: rotate(90deg);\n}\n.Rows_projectText {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n.Rows_title {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 14px;\n  line-height: 20px;\n}\n.Rows_renameInput {\n  min-width: 0;\n  font-size: 14px;\n  line-height: 20px;\n  padding: 0 2px;\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  border-radius: var(--dsw-radius-sm);\n  background: var(--dsw-alias-button-elevated-fill);\n  color: inherit;\n  outline: none;\n}\n.Rows_sessionRow .Rows_title {\n  flex: 1;\n}\n.Rows_meta {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 12px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-tertiary);\n}\n.Rows_time {\n  flex: none;\n  font-size: 10px;\n  line-height: 16px;\n  color: var(--dsw-alias-label-tertiary);\n  margin-inline-end: -1px;\n}\n.Rows_pinIndicator {\n  display: inline-flex;\n  flex: none;\n  width: 16px;\n  height: 20px;\n  align-items: center;\n  justify-content: center;\n  margin-left: 6px;\n  color: var(--dsw-alias-label-caption);\n}\n.Rows_sessionRow.Rows_archived .Rows_title,\n.Rows_searchResultRow.Rows_archived .Rows_searchResultTitle,\n.Rows_searchResultRow.Rows_archived .Rows_searchResultWorkspace,\n.Rows_searchResultRow.Rows_archived .Rows_searchResultSnippet {\n  color: var(--dsw-alias-label-caption);\n}\n.Rows_dot {\n  flex: none;\n}\n.Rows_rowActions {\n  flex: none;\n  display: none;\n  align-items: center;\n  gap: 12px;\n}\n.Rows_sessionRow .Rows_rowActions {\n  margin-left: 1px;\n}\n@media (hover: hover) {\n  .Rows_projectRow:hover .Rows_rowActions,\n  .Rows_searchResultRow:hover .Rows_rowActions {\n    display: inline-flex;\n  }\n}\n.Rows_projectRow.Rows_menuOpen .Rows_rowActions {\n  display: inline-flex;\n}\n.Rows_rowQuickActions {\n  display: contents;\n}\n.Rows_searchResultHeading .Rows_rowActions {\n  margin-left: auto;\n}\n.Rows_rowResting {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--dsw-alias-label-tertiary);\n}\n.Rows_rowResting .Rows_pinIndicator {\n  margin-left: 0;\n}\n@media (hover: hover) {\n  .Rows_sessionRow:hover {\n    background-color: var(--dsw-alias-interactive-bg-hover);\n  }\n  .Rows_sessionRow:hover .Rows_rowActions,\n  .Rows_sessionRow.Rows_menuOpen .Rows_rowActions,\n  html[data-input-modality=keyboard] .Rows_sessionRow:focus-within .Rows_rowActions {\n    display: inline-flex;\n  }\n  .Rows_sessionRow:hover .Rows_rowResting,\n  .Rows_sessionRow.Rows_menuOpen .Rows_rowResting,\n  html[data-input-modality=keyboard] .Rows_sessionRow:focus-within .Rows_rowResting {\n    display: none;\n  }\n  .Rows_sessionRow:hover .Rows_title,\n  .Rows_sessionRow.Rows_menuOpen .Rows_title {\n    text-overflow: clip;\n  }\n}\n@media (hover: none) {\n  .Rows_projectRow .Rows_rowActions,\n  .Rows_searchResultRow .Rows_rowActions,\n  .Rows_sessionRow .Rows_rowActions {\n    display: inline-flex;\n  }\n  .Rows_sessionRow .Rows_timestamp,\n  .Rows_sessionRow:has(.Rows_pinnedAction) .Rows_pinIndicator,\n  .Rows_projectRow[aria-expanded=false] .Rows_rowActions {\n    display: none;\n  }\n  .Rows_sessionRow .Rows_rowQuickActions > [data-slot] > *,\n  .Rows_sessionRow .Rows_rowQuickActions > [data-slot] > [data-slot-item] > * {\n    display: var(--workspace-touch-action-display, none);\n  }\n  .Rows_sessionRow .Rows_pinnedAction {\n    --workspace-touch-action-display: inline-flex;\n    order: -1;\n  }\n}\n.Rows_projectRow.Rows_menuOpen,\n.Rows_sessionRow.Rows_menuOpen {\n  background-color: var(--dsw-alias-interactive-bg-hover);\n}\n.Rows_sessionRow.Rows_dropBefore,\n.Rows_sessionRow.Rows_dropAfter {\n  position: relative;\n}\n.Rows_sessionRow.Rows_dropBefore::before,\n.Rows_sessionRow.Rows_dropAfter::after {\n  content: \"\";\n  position: absolute;\n  z-index: 1;\n  left: calc(-1 * var(--dsh-sidebar-paint-inset));\n  right: calc(4px - var(--dsh-sidebar-paint-inset));\n  height: 12px;\n  background:\n    linear-gradient(\n      55deg,\n      transparent calc(50% - 1px),\n      var(--dsw-alias-state-business-primary) calc(50% - 1px) calc(50% + 1px),\n      transparent calc(50% + 1px)) 0 0 / 5px 7px no-repeat,\n    linear-gradient(\n      125deg,\n      transparent calc(50% - 1px),\n      var(--dsw-alias-state-business-primary) calc(50% - 1px) calc(50% + 1px),\n      transparent calc(50% + 1px)) 0 5px / 5px 7px no-repeat,\n    linear-gradient(var(--dsw-alias-state-business-primary) 0 0) 4px 5px / calc(100% - 4px) 2px no-repeat;\n  pointer-events: none;\n}\n.Rows_sessionRow.Rows_dropBefore::before {\n  top: -7px;\n}\n.Rows_sessionRow.Rows_dropAfter::after {\n  bottom: -7px;\n}\n.Rows_hoverContent {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n.Rows_hoverTitle {\n  font-size: 14px;\n  line-height: 20px;\n  color: var(--dsw-alias-hovercard-label-primary);\n  overflow-wrap: break-word;\n}\n.Rows_hoverPath {\n  font-size: 12px;\n  line-height: 16px;\n  color: var(--dsw-alias-hovercard-label-secondary);\n  word-break: break-all;\n}\n.Rows_hoverTime {\n  font-size: 12px;\n  line-height: 16px;\n  color: var(--dsw-alias-hovercard-label-secondary);\n}\n.Rows_hoverStatus {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 12px;\n  line-height: 20px;\n  color: var(--dsw-alias-hovercard-label-tertiary);\n}\n.Rows_hoverArchived svg {\n  flex-shrink: 0;\n  margin: 0 -4px;\n}\n.Rows_iconButton {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  height: 24px;\n  margin: -4px;\n  border: none;\n  border-radius: var(--dsw-radius-xs);\n  padding: 0;\n  background: transparent;\n  cursor: pointer;\n  color: var(--dsw-alias-label-tertiary);\n}\n.Rows_iconButton > svg {\n  width: 14px;\n  height: 14px;\n}\n.Rows_iconButton:focus-visible {\n  outline-offset: -2px;\n}\n@media (hover: hover) {\n  .Rows_iconButton:hover {\n    color: var(--dsw-alias-label-primary);\n  }\n}\n.Rows_chevron {\n  color: var(--dsw-alias-label-caption);\n}\n@media (prefers-reduced-motion: reduce) {\n  .Rows_arrow {\n    animation: none;\n    transition: none;\n  }\n}\n\n/* src/browser/client/WorkspacePicker.module.css */\n.WorkspacePicker_modalAction {\n  min-width: 72px;\n}\n.WorkspacePicker_modalError,\n.WorkspacePicker_menuStatus {\n  margin-top: 8px;\n  font-size: 12px;\n  line-height: 18px;\n}\n.WorkspacePicker_modalError {\n  color: var(--dsw-alias-state-error-primary);\n}\n.WorkspacePicker_menuStatus,\n.WorkspacePicker_pathSuffix {\n  color: var(--dsw-alias-label-secondary);\n}\n.WorkspacePicker_disambiguated {\n  display: flex;\n  gap: 4px;\n  min-width: 0;\n}\n.WorkspacePicker_title,\n.WorkspacePicker_pathSuffix {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.WorkspacePicker_pathSuffix {\n  flex: none;\n  max-width: 75%;\n}\n\n/* B-dsh Workspace Enhancer — styles for the pieces it adds.\n   Every class starts with `bwe-`; colours come only from DSH theme tokens. */\n\n/* ---- Section fold ------------------------------------------------- */\n.bwe-sectionFold {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  border: none;\n  background: transparent;\n  padding: 0 4px 0 0;\n  margin: 0;\n  font: inherit;\n  color: inherit;\n  cursor: pointer;\n  border-radius: var(--dsw-radius-sm);\n}\n.bwe-sectionFold > span {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.bwe-sectionFold:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }\n@media (hover: hover) {\n  .bwe-sectionFold:hover { color: var(--dsw-alias-label-secondary); }\n}\n.bwe-sectionArrow {\n  flex: none;\n  width: 10px;\n  height: 10px;\n  transition: transform 150ms ease-in-out;\n}\n.bwe-sectionArrowOpen { transform: rotate(90deg); }\n\n/* ---- Git chip ----------------------------------------------------- */\n.bwe-badge {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 18px;\n  padding: 0 5px;\n  margin-inline-start: 2px;\n  border: none;\n  border-radius: 9px;\n  background: transparent;\n  font: inherit;\n  font-size: 11px;\n  line-height: 18px;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n  color: var(--dsw-alias-label-secondary);\n}\n.bwe-badgeStatic { cursor: default; }\n.bwe-badge:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 0; }\n@media (hover: hover) {\n  .bwe-badge:not(.bwe-badgeStatic):hover {\n    background: var(--dsw-alias-bg-layer-2);\n  }\n}\n.bwe-token { display: inline-flex; align-items: center; gap: 1px; }\n.bwe-count { opacity: 0.7; }\n\n.bwe-tone-ok { color: var(--dsw-alias-state-success-primary); }\n.bwe-tone-info { color: var(--dsw-alias-brand-primary); }\n.bwe-tone-warn { color: var(--dsw-alias-state-warn-primary); }\n.bwe-tone-bad { color: var(--dsw-alias-state-error-primary); }\n.bwe-tone-quiet { color: var(--dsw-alias-label-secondary); }\n/* An all-clear chip stays quiet until you look for it. */\n.bwe-tone-ok.bwe-badge { opacity: 0.75; }\n\n.bwe-spin { animation: bwe-spin 0.9s linear infinite; }\n@keyframes bwe-spin { to { transform: rotate(360deg); } }\n@media (prefers-reduced-motion: reduce) { .bwe-spin { animation: none; } }\n\n/* ---- Folder rows -------------------------------------------------- */\n.bwe-folderIcon { color: var(--dsw-alias-label-secondary); }\n.bwe-folderTitle { font-weight: 500; }\n.bwe-folderCount {\n  flex: none;\n  font-size: 11px;\n  color: var(--dsw-alias-label-secondary);\n  font-variant-numeric: tabular-nums;\n}\n.bwe-dropTarget {\n  background-color: var(--dsw-alias-bg-layer-2);\n  box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary);\n}\n\n/* ---- Dialogs ------------------------------------------------------ */\n.bwe-input {\n  width: 100%;\n  box-sizing: border-box;\n  padding: 8px 10px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 14px;\n  line-height: 20px;\n}\n.bwe-input:focus { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -1px; }\n.bwe-textarea { resize: vertical; min-height: 64px; }\n.bwe-commit { display: flex; flex-direction: column; gap: 10px; }\n.bwe-files {\n  list-style: none;\n  margin: 0;\n  padding: 6px 8px;\n  max-height: 180px;\n  overflow: auto;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n  font-size: 12px;\n  line-height: 20px;\n}\n.bwe-file { display: flex; gap: 8px; min-width: 0; }\n.bwe-fileKind {\n  flex: none;\n  width: 14px;\n  text-align: center;\n  font-weight: 600;\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n}\n.bwe-kind-modified, .bwe-kind-renamed { color: var(--dsw-alias-state-warn-primary); }\n.bwe-kind-added, .bwe-kind-untracked { color: var(--dsw-alias-state-success-primary); }\n.bwe-kind-deleted, .bwe-kind-conflict { color: var(--dsw-alias-state-error-primary); }\n.bwe-filePath {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n}\n.bwe-muted { color: var(--dsw-alias-label-secondary); font-size: 13px; }\n.bwe-error { color: var(--dsw-alias-state-error-primary); font-size: 13px; }\n.bwe-output {\n  margin: 0;\n  max-height: 320px;\n  overflow: auto;\n  white-space: pre-wrap;\n  word-break: break-word;\n  font-size: 12px;\n  line-height: 18px;\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n  color: var(--dsw-alias-label-primary);\n}\n.bwe-danger { color: var(--dsw-alias-state-error-primary); }\n\n/* ---- Menu glyphs -------------------------------------------------- */\n.bwe-menuIcon { display: inline-flex; width: 16px; height: 16px; align-items: center; justify-content: center; }\n\n/* ---- Session header chip ----------------------------------------- */\n.bwe-headerChip {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 24px;\n  padding: 0 7px;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n}\n.bwe-headerChip .bwe-token { gap: 2px; }\n@media (hover: hover) { .bwe-headerChip:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); } }\n.bwe-headerChip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\n\n/* ---- Right-sidebar Git page -------------------------------------- */\n.bwe-panel {\n  height: 100%;\n  overflow: auto;\n  box-sizing: border-box;\n  padding: 10px 12px 16px;\n  font-size: 13px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-primary);\n}\n.bwe-pPath {\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  direction: rtl;\n  text-align: left;\n  margin-bottom: 8px;\n}\n.bwe-pTabs { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }\n.bwe-pTab {\n  display: inline-flex; align-items: center; gap: 4px;\n  height: 26px; padding: 0 8px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--dsw-radius-md);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit; font-size: 12px; cursor: pointer;\n}\n.bwe-pTabOn { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); }\n.bwe-pTab .bwe-badge { padding: 0; height: auto; }\n.bwe-pRepo { display: flex; flex-direction: column; gap: 8px; }\n.bwe-pRepoHead {\n  display: flex; flex-direction: column; gap: 6px;\n  padding: 10px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n}\n.bwe-pRepoTitle { display: flex; align-items: center; gap: 8px; min-width: 0; }\n.bwe-pRepoName { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.bwe-pBranch {\n  flex: none;\n  font-size: 11px; line-height: 18px; padding: 0 6px;\n  border-radius: 9px;\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n}\n.bwe-pStatus { color: var(--dsw-alias-label-secondary); font-size: 12px; }\n.bwe-pActions { display: flex; flex-wrap: wrap; gap: 6px; }\n.bwe-pBtn {\n  height: 28px; padding: 0 10px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font: inherit; font-size: 12px; cursor: pointer;\n}\n.bwe-pBtn:disabled { opacity: 0.45; cursor: default; }\n.bwe-pBtnPrimary:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\n.bwe-pBtnQuiet { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }\n@media (hover: hover) { .bwe-pBtn:not(:disabled):hover { background: var(--dsw-alias-bg-layer-2); } }\n.bwe-pBtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }\n.bwe-pEmpty { color: var(--dsw-alias-label-secondary); padding: 8px 2px; }\n.bwe-pGroupHead {\n  font-size: 11px; font-weight: 600; letter-spacing: 0.02em; text-transform: uppercase;\n  color: var(--dsw-alias-label-secondary);\n  padding: 6px 2px 2px;\n}\n.bwe-pGroupCount { font-weight: 400; margin-left: 4px; }\n.bwe-pFiles { list-style: none; margin: 0; padding: 0; }\n.bwe-pFileRow { display: flex; align-items: center; border-radius: var(--dsw-radius-sm); }\n@media (hover: hover) { .bwe-pFileRow:hover { background: var(--dsw-alias-bg-layer-2); } }\n.bwe-pFileRowOpen { background: var(--dsw-alias-bg-layer-1); }\n.bwe-pFileMain {\n  flex: 1; min-width: 0;\n  display: flex; align-items: baseline; gap: 6px;\n  height: 26px; padding: 0 4px;\n  border: none; background: transparent; color: inherit;\n  font: inherit; font-size: 13px; text-align: left; cursor: pointer;\n}\n.bwe-pFileMain:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\n.bwe-pFileName { flex: none; max-width: 60%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.bwe-pFileDir { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: var(--dsw-alias-label-secondary); }\n.bwe-pIcon {\n  flex: none; width: 24px; height: 24px;\n  display: inline-flex; align-items: center; justify-content: center;\n  border: none; border-radius: var(--dsw-radius-sm); background: transparent;\n  color: var(--dsw-alias-label-secondary); cursor: pointer;\n}\n@media (hover: hover) { .bwe-pIcon:hover { color: var(--dsw-alias-label-primary); } }\n.bwe-diff {\n  margin: 2px 0 8px 22px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--dsw-radius-sm);\n  overflow: auto;\n  max-height: 360px;\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n  font-size: 11.5px;\n  line-height: 17px;\n}\n.bwe-diffLine { white-space: pre; padding: 0 8px; min-width: max-content; }\n.bwe-diffAdd { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }\n.bwe-diffDel { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent); }\n.bwe-diffHunk { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-1); }\n.bwe-diffNote { margin: 2px 0 8px 22px; font-size: 12px; color: var(--dsw-alias-label-secondary); }\n.bwe-pFoot { font-size: 11px; color: var(--dsw-alias-label-secondary); padding-top: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n\n/* ---- \"This computer vs GitHub\" ------------------------------------\n   blue = GitHub (online, read-only here)   amber = this computer (local)\n   green / red = lines added / removed, going from old to new            */\n.bwe-sideOnlineText { color: var(--dsw-alias-brand-primary); }\n.bwe-sideLocalText { color: var(--dsw-alias-state-warn-primary); }\n.bwe-sideBothText { color: var(--dsw-alias-label-primary); }\n.bwe-sideTag {\n  display: inline-block; flex: none;\n  font-size: 11px; line-height: 18px; font-weight: 600; padding: 0 7px; border-radius: 9px;\n}\n.bwe-sideOnline { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); }\n.bwe-sideLocal { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); }\n\n.bwe-pointed {\n  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;\n  margin-bottom: 8px; padding: 6px 8px; font-size: 12px;\n  border: 1px solid var(--dsw-alias-brand-primary); border-radius: var(--dsw-radius-md);\n  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);\n}\n\n.bwe-cmp { display: flex; flex-direction: column; gap: 8px; min-width: 0; }\n.bwe-cmpTop { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }\n.bwe-seg { display: inline-flex; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); overflow: hidden; max-width: 100%; }\n.bwe-segBtn {\n  height: 26px; padding: 0 9px; border: none; border-inline-start: 1px solid var(--dsw-alias-border-l1);\n  background: transparent; color: var(--dsw-alias-label-secondary);\n  font: inherit; font-size: 12px; cursor: pointer; white-space: nowrap;\n}\n.bwe-segBtn:first-child { border-inline-start: none; }\n.bwe-segOn { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }\n@media (hover: hover) { .bwe-segBtn:not(.bwe-segOn):hover { background: var(--dsw-alias-bg-layer-1); } }\n.bwe-segBtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\n\n.bwe-banner { display: flex; flex-direction: column; gap: 4px; }\n.bwe-bannerRow {\n  display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 6px 8px;\n  border-radius: var(--dsw-radius-md); border-inline-start: 4px solid; font-size: 12px; line-height: 18px;\n}\n.bwe-bannerOnline { border-color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); }\n.bwe-bannerLocal { border-color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent); }\n.bwe-bannerWho { flex: none; font-weight: 700; text-transform: uppercase; font-size: 11px; letter-spacing: 0.03em; min-width: 78px; }\n.bwe-bannerOnline .bwe-bannerWho { color: var(--dsw-alias-brand-primary); }\n.bwe-bannerLocal .bwe-bannerWho { color: var(--dsw-alias-state-warn-primary); }\n.bwe-bannerRef { flex: none; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 600; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.bwe-bannerInfo { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); }\n.bwe-bannerDirty { color: var(--dsw-alias-state-warn-primary); font-weight: 600; }\n.bwe-bannerCounts { display: flex; gap: 12px; flex-wrap: wrap; font-size: 12px; padding: 0 2px; }\n\n.bwe-note {\n  font-size: 12px; padding: 5px 8px; border-radius: var(--dsw-radius-sm);\n  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary);\n}\n.bwe-noteOnline { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); color: var(--dsw-alias-label-primary); }\n.bwe-sumLine { font-size: 13px; }\n.bwe-numAdd { color: var(--dsw-alias-state-success-primary); font-variant-numeric: tabular-nums; }\n.bwe-numDel { color: var(--dsw-alias-state-error-primary); font-variant-numeric: tabular-nums; }\n.bwe-num { color: var(--dsw-alias-label-secondary); font-size: 11px; }\n.bwe-filters { display: flex; }\n.bwe-treeBar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }\n.bwe-search {\n  flex: 1; min-width: 90px; height: 26px; box-sizing: border-box; padding: 0 8px;\n  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px;\n}\n.bwe-search:focus { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -1px; }\n.bwe-check { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--dsw-alias-label-secondary); cursor: pointer; }\n.bwe-check input { margin: 0; }\n.bwe-keyLine { font-size: 11px; color: var(--dsw-alias-label-secondary); }\n\n/* tree */\n.bwe-tree {\n  list-style: none; margin: 0; padding: 2px;\n  max-height: 36vh; overflow: auto;\n  border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-md);\n}\n.bwe-tRow { display: flex; align-items: center; border-radius: var(--dsw-radius-sm); }\n@media (hover: hover) { .bwe-tRow:hover { background: var(--dsw-alias-bg-layer-2); } }\n.bwe-tRowOn, .bwe-tRowOn:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); }\n.bwe-tQuiet .bwe-tName { color: var(--dsw-alias-label-secondary); }\n.bwe-tMain {\n  flex: 1; min-width: 0; display: flex; align-items: center; gap: 5px; height: 24px; padding-inline-end: 4px;\n  border: none; background: transparent; color: inherit; font: inherit; font-size: 12.5px; text-align: left; cursor: pointer;\n}\n.bwe-tMain:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\n.bwe-chev { flex: none; width: 10px; height: 10px; transition: transform 120ms ease-in-out; color: var(--dsw-alias-label-secondary); }\n.bwe-chevOpen { transform: rotate(90deg); }\n.bwe-folderGlyph { flex: none; width: 14px; text-align: center; font-size: 9px; color: var(--dsw-alias-label-secondary); }\n.bwe-st {\n  flex: none; width: 14px; height: 14px; line-height: 14px; text-align: center; border-radius: 3px;\n  font-size: 10px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n}\n.bwe-st-A { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 16%, transparent); }\n.bwe-st-M { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); }\n.bwe-st-D { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent); }\n.bwe-st-none { background: transparent; }\n.bwe-tName { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.bwe-tDir { font-weight: 500; }\n.bwe-tCounts { margin-inline-start: auto; flex: none; display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-variant-numeric: tabular-nums; }\n.bwe-dirtyDot { color: var(--dsw-alias-state-warn-primary); font-size: 9px; }\n.bwe-tOpen { flex: none; display: none; }\n@media (hover: hover) { .bwe-tRow:hover .bwe-tOpen { display: inline-flex; } }\n.bwe-tRow:focus-within .bwe-tOpen { display: inline-flex; }\n\n/* open-in menu */\n.bwe-openIn { display: inline-flex; }\n.bwe-menu {\n  position: fixed; z-index: 2000; min-width: 180px; padding: 4px;\n  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-base); box-shadow: 0 6px 24px rgba(0, 0, 0, 0.22);\n  display: flex; flex-direction: column;\n}\n.bwe-menuHead { padding: 4px 8px; font-size: 11px; color: var(--dsw-alias-label-secondary); }\n.bwe-menuItem {\n  text-align: left; height: 28px; padding: 0 8px; border: none; border-radius: var(--dsw-radius-sm);\n  background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; cursor: pointer;\n}\n@media (hover: hover) { .bwe-menuItem:hover { background: var(--dsw-alias-bg-layer-2); } }\n.bwe-menuItem:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\n\n/* file inspector */\n.bwe-inspect { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding-top: 4px; border-top: 2px solid var(--dsw-alias-border-l1); }\n.bwe-inspectHead { display: flex; align-items: center; gap: 6px; }\n.bwe-inspectName { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.bwe-inspectBtns { flex: none; display: inline-flex; gap: 2px; }\n.bwe-inspectBar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }\n.bwe-legend { display: flex; flex-direction: column; gap: 2px; font-size: 12px; }\n.bwe-legendOld, .bwe-legendNew { padding: 1px 8px; border-radius: var(--dsw-radius-sm); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.bwe-legendOld { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }\n.bwe-legendNew { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }\n.bwe-legendOld b { color: var(--dsw-alias-state-error-primary); }\n.bwe-legendNew b { color: var(--dsw-alias-state-success-primary); }\n.bwe-viewing {\n  display: flex; align-items: center; gap: 8px; padding: 5px 8px; font-size: 12px; border-radius: var(--dsw-radius-sm); border-inline-start: 4px solid;\n}\n.bwe-viewingOnline { border-color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); }\n.bwe-viewingLocal { border-color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 11%, transparent); }\n\n/* diff tables */\n.bwe-dTable {\n  border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm);\n  overflow: auto; max-height: 55vh;\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; line-height: 17px;\n}\n.bwe-dRow { display: flex; min-width: max-content; }\n.bwe-dNo {\n  flex: none; width: 38px; padding: 0 5px; text-align: right; user-select: none;\n  color: var(--dsw-alias-label-secondary); opacity: 0.8; font-variant-numeric: tabular-nums;\n}\n.bwe-dSign { flex: none; width: 14px; text-align: center; user-select: none; font-weight: 700; }\n.bwe-dText { white-space: pre; padding-inline-end: 8px; }\n.bwe-dAdd { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 15%, transparent); }\n.bwe-dDel { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 15%, transparent); }\n.bwe-dAdd .bwe-dSign { color: var(--dsw-alias-state-success-primary); }\n.bwe-dDel .bwe-dSign { color: var(--dsw-alias-state-error-primary); }\n.bwe-dAdd .bwe-dNo { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }\n.bwe-dDel .bwe-dNo { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }\n.bwe-markAdd { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 42%, transparent); color: inherit; border-radius: 2px; }\n.bwe-markDel { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 42%, transparent); color: inherit; border-radius: 2px; }\n.bwe-dHunk { min-width: max-content; padding: 1px 8px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-1); }\n.bwe-dSplit .bwe-dPair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }\n.bwe-dSplit .bwe-dHunk { min-width: 0; }\n.bwe-dHalf { display: flex; min-width: 0; border-inline-start: 1px solid var(--dsw-alias-border-l1); }\n.bwe-dHalf:first-child { border-inline-start: none; }\n.bwe-dSplit .bwe-dText { white-space: pre-wrap; word-break: break-all; min-width: 0; flex: 1; }\n.bwe-dEmpty { background: var(--dsw-alias-bg-layer-1); }\n.bwe-cmpLoading { padding: 12px 2px; }\n\n/* foldable sections */\n.bwe-foldHead {\n  display: flex; align-items: center; gap: 6px; width: 100%; box-sizing: border-box; min-height: 28px; padding: 2px 6px;\n  border: none; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1);\n  color: inherit; font: inherit; font-size: 13px; text-align: left; cursor: pointer;\n}\n.bwe-foldHead:disabled { cursor: default; background: transparent; padding-inline-start: 2px; }\n@media (hover: hover) { .bwe-foldHead:not(:disabled):hover { background: var(--dsw-alias-bg-layer-2); } }\n.bwe-foldHead:focus-visible, .bwe-inspectToggle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\n.bwe-foldTitle { flex: 1; min-width: 0; }\n.bwe-foldHint { flex: none; font-size: 11px; color: var(--dsw-alias-label-secondary); }\n.bwe-inspectToggle {\n  flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px; min-height: 28px; padding: 2px 6px;\n  border: none; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1);\n  color: inherit; font: inherit; text-align: left; cursor: pointer;\n}\n@media (hover: hover) { .bwe-inspectToggle:hover { background: var(--dsw-alias-bg-layer-2); } }\n\n/* ---- GitHub = white card, light-grey stripe -------------------------\n   Always a white card with dark text (in every theme), edged by a light-grey\n   stripe. This computer stays amber. */\n.bwe-sideOnlineText { color: var(--dsw-alias-label-primary); font-weight: 600; }\n.bwe-sideOnline { background: #ffffff; color: #1f2328; box-shadow: inset 0 0 0 1px #d0d7de; }\n.bwe-bannerOnline,\n.bwe-viewingOnline,\n.bwe-noteOnline {\n  background: #ffffff;\n  color: #1f2328;\n  border-color: #d0d7de;\n  border-inline-start: 4px solid #d0d7de;\n  box-shadow: inset 0 0 0 1px #eaeef2;\n}\n.bwe-bannerOnline .bwe-bannerWho,\n.bwe-bannerOnline .bwe-bannerRef,\n.bwe-viewingOnline span { color: #1f2328; }\n.bwe-bannerOnline .bwe-bannerInfo { color: #57606a; }\n\n/* ---- Workspace overview (Conversation View + right sidebar) -------- */\n.bwe-ovRoot {\n  color: var(--dsw-alias-label-primary);\n  font-size: 13px;\n  line-height: 20px;\n  box-sizing: border-box;\n  min-width: 0;\n}\n.bwe-ovRootView { width: 100%; }\n.bwe-ovRootSidebar { height: 100%; overflow-y: auto; }\n.bwe-ovInner {\n  width: 100%;\n  box-sizing: border-box;\n  margin: 0 auto;\n  padding: 22px 24px 40px;\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n}\n.bwe-ovRootView .bwe-ovInner { max-width: 1120px; }\n.bwe-ovRootSidebar .bwe-ovInner { padding: 10px 12px 20px; gap: 12px; }\n\n.bwe-ovHero { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }\n.bwe-ovHeroMain { min-width: 0; }\n.bwe-ovEyebrow {\n  margin-bottom: 2px;\n  font-size: 11px; line-height: 16px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;\n  color: var(--dsw-alias-label-tertiary);\n}\n.bwe-ovTitle {\n  margin: 0;\n  font-size: 22px; line-height: 28px; font-weight: 650; letter-spacing: -0.01em;\n  overflow-wrap: anywhere;\n}\n.bwe-ovRootSidebar .bwe-ovTitle { font-size: 17px; line-height: 24px; }\n.bwe-ovPath {\n  margin-top: 2px;\n  font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary);\n  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;\n}\n.bwe-ovHeroActions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }\n\n.bwe-ovGrid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr));\n  gap: 14px;\n  align-items: start;\n}\n.bwe-ovRootSidebar .bwe-ovGrid { grid-template-columns: minmax(0, 1fr); gap: 12px; }\n\n.bwe-ovCard {\n  min-width: 0;\n  display: flex; flex-direction: column; gap: 10px;\n  padding: 14px 16px 16px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n}\n.bwe-ovRootSidebar .bwe-ovCard { padding: 11px 12px 12px; gap: 8px; background: transparent; }\n.bwe-ovCardHead { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }\n.bwe-ovHeading { display: flex; align-items: center; gap: 6px; min-width: 0; }\n.bwe-ovGlyph { display: inline-flex; min-width: 18px; justify-content: center; color: var(--dsw-alias-label-secondary); }\n.bwe-ovH2 { margin: 0; font-size: 14px; line-height: 20px; font-weight: 650; }\n.bwe-ovH3 {\n  margin: 4px 0 0;\n  font-size: 11px; line-height: 16px; font-weight: 650; letter-spacing: 0.03em; text-transform: uppercase;\n  color: var(--dsw-alias-label-secondary);\n}\n.bwe-ovPill {\n  flex: none; font-size: 11px; line-height: 18px; padding: 0 7px; border-radius: 9px;\n  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); white-space: nowrap;\n}\n.bwe-ovBody { display: flex; flex-direction: column; gap: 8px; min-width: 0; }\n.bwe-ovHint { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 17px; }\n.bwe-ovQuiet { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }\n.bwe-ovNotice {\n  padding: 6px 8px; border-radius: var(--dsw-radius-sm);\n  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary);\n  font-size: 12px; line-height: 18px;\n}\n.bwe-ovError { color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }\n.bwe-ovErrorBlock { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\n\n.bwe-ovRepos { display: flex; flex-direction: column; gap: 8px; }\n.bwe-ovRepo {\n  display: flex; flex-direction: column; gap: 5px;\n  padding: 10px 11px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-base);\n}\n.bwe-ovRootSidebar .bwe-ovRepo { padding: 8px 9px; }\n.bwe-ovRepoTop { display: flex; align-items: center; gap: 6px; min-width: 0; }\n.bwe-ovRepoName { flex: 0 1 auto; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.bwe-ovRepoTop .bwe-badge { flex: none; }\n.bwe-ovRepoStatus { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 17px; }\n.bwe-ovCounts { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }\n.bwe-ovRepoActions { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 2px; }\n\n.bwe-ovList { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }\n.bwe-ovList > li + li { border-top: 1px solid var(--dsw-alias-border-l1); }\n.bwe-ovRow { display: flex; align-items: center; gap: 8px; min-height: 28px; min-width: 0; }\n.bwe-ovList > li.bwe-ovRow { padding: 3px 0; }\n.bwe-ovServer { padding: 4px 0; min-width: 0; }\n.bwe-ovServer .bwe-ovRow { min-height: 24px; }\n.bwe-ovName { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.bwe-ovTransport {\n  flex: none; font-size: 11px; line-height: 18px; padding: 0 6px; border-radius: 9px;\n  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); white-space: nowrap;\n}\n.bwe-ovState {\n  flex: none; display: inline-flex; align-items: center; gap: 5px;\n  height: 20px; padding: 0 7px; border-radius: 10px;\n  font-size: 11px; line-height: 18px; font-weight: 600; white-space: nowrap;\n  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary);\n}\n.bwe-ovState::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }\n.bwe-ovStateOn { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }\n.bwe-ovStateOff { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }\n.bwe-ovStateFailed { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }\n.bwe-ovStateMuted { color: var(--dsw-alias-label-tertiary); background: transparent; border: 1px dashed var(--dsw-alias-border-l2); }\n.bwe-ovStateMuted::before { opacity: 0.55; }\n\n/* ---- Session roll-up dots on folders, workspaces and the section title ----\n   The dot is the same one a session row shows (amber = waiting for you, red = failed,\n   green = finished and not viewed, spinner = running), on the corner of the folder icon. */\n.bwe-slotHost { position: relative; }\n.bwe-attn { display: inline-flex; align-items: center; gap: 3px; flex: none; }\n.bwe-attn-icon {\n  position: absolute;\n  top: -2px;\n  right: -4px;\n  line-height: 0;\n  border-radius: 50%;\n  box-shadow: 0 0 0 2px var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base));\n  background: var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base));\n}\n.bwe-attn-inline { margin-inline-start: 6px; font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); }\n.bwe-attn-inline[data-attention='warning'] { color: var(--dsw-alias-state-warn-primary); }\n.bwe-attn-inline[data-attention='error'] { color: var(--dsw-alias-state-error-primary); }\n.bwe-attn-inline[data-attention='done'] { color: var(--dsw-alias-state-success-primary); }\n.bwe-attnCount { line-height: 1; }\n\n/* ---- Plugins row: are the plugins up to date? ---- */\n.bwe-pmark { display: inline-flex; align-items: center; justify-content: center; gap: 2px; flex: none; margin-inline-start: 6px; line-height: 1; }\n.bwe-pmark-ok { color: var(--dsw-alias-state-success-primary); opacity: 0.85; }\n.bwe-pmark-update {\n  height: 16px; min-width: 16px; padding: 0 5px; box-sizing: border-box; border-radius: 8px;\n  font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums;\n  color: #fff; background: var(--dsw-alias-brand-primary);\n}\n.bwe-pmark-unknown {\n  width: 14px; height: 14px; border-radius: 50%; font-size: 10px; font-weight: 700;\n  color: var(--dsw-alias-label-secondary); box-shadow: inset 0 0 0 1.5px currentColor;\n}\n.bwe-pmark-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-brand-primary); margin-inline-start: 0; }\n\n/* ---- Plugins page: Versions tab and version tag ---- */\n.bwe-pv { padding: 4px 2px 16px; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); }\n.bwe-pvHead { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }\n.bwe-pvHeadline { font-weight: 600; }\n.bwe-pvWhen { font-weight: 400; color: var(--dsw-alias-label-secondary); }\n.bwe-pvTable { width: 100%; border-collapse: collapse; }\n.bwe-pvTable th {\n  text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.02em; text-transform: uppercase;\n  color: var(--dsw-alias-label-secondary); padding: 6px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n.bwe-pvTable td { padding: 8px 10px; vertical-align: top; border-bottom: 1px solid var(--dsw-alias-border-l1); }\n.bwe-pvRowUpdate { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent); }\n.bwe-pvName {\n  border: none; background: transparent; padding: 0; font: inherit; font-weight: 600; color: inherit; cursor: pointer; text-align: left;\n}\n@media (hover: hover) { .bwe-pvName:hover { text-decoration: underline; } }\n.bwe-pvName:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }\n.bwe-pvPkg { font-size: 11px; color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }\n.bwe-pvVer { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; white-space: nowrap; }\n.bwe-pvNewer { color: var(--dsw-alias-brand-primary); font-weight: 600; }\n.bwe-pvChip, .bwe-pvBadge { display: inline-block; font-size: 11px; line-height: 18px; padding: 0 8px; border-radius: 9px; white-space: nowrap; }\n.bwe-pvChip-update, .bwe-pvBadge-update { color: #fff; background: var(--dsw-alias-brand-primary); }\n.bwe-pvChip-current, .bwe-pvBadge-ok { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }\n.bwe-pvChip-unknown { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); }\n.bwe-pvChip-untracked { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }\n.bwe-pvBadge { margin-inline-start: 6px; }\n.bwe-pvHow { margin-top: 16px; padding: 10px 12px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; }\n.bwe-pvHowTitle { font-weight: 600; color: var(--dsw-alias-label-primary); margin-bottom: 2px; }\n.bwe-pvHow ul { margin: 0; padding-inline-start: 18px; }\n\n/* Updates tab: the Update buttons */\n.bwe-pvHeadBtns { display: flex; gap: 8px; flex: none; }\n.bwe-pvBusy { color: var(--dsw-alias-label-secondary); font-size: 12px; }\n.bwe-pvBlock { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; max-width: 220px; font-size: 12px; color: var(--dsw-alias-label-secondary); }\n.bwe-pvOutcome { margin-top: 4px; font-size: 12px; line-height: 17px; max-width: 360px; }\n.bwe-pvOutcome-ok { color: var(--dsw-alias-state-success-primary); }\n.bwe-pvOutcome-bad { color: var(--dsw-alias-state-error-primary); }\n";
    document.head.appendChild(tag);
    return () => {
      tag.remove();
    };
  }, "b-enhancer: styles");
  const locale = runtime.locale;
  if (locale !== void 0) {
    ctx.effect(() => {
      const offs = [locale.register(NS, "en", en), locale.register(NS, "zh", zh)];
      return () => {
        for (const off of offs) off();
      };
    }, "b-enhancer: locale");
    ctx.effect(followLocale, "b-enhancer: follow language");
  }
  void loadLayout();
  ctx.effect(() => startPolling(), "b-enhancer: git polling");
  ctx.effect(() => startPluginUpdates(), "b-enhancer: plugin update check");
  ctx.effect(() => {
    const onHide = () => {
      flushLayout();
    };
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      flushLayout();
    };
  }, "b-enhancer: save layout on close");
  const menus = ctx.get("contextMenus");
  if (menus !== void 0) ctx.effect(() => registerMenus(menus), "b-enhancer: menus");
  try {
    slots.inject("contextMenu.icon", function* () {
      for (const [key, Icon] of Object.entries(ICONS)) yield slots.register({ name: "contextMenu.icon", key }, Icon);
    });
  } catch (error) {
    console.warn("[b-dsh-workspace-enhancer] menu icon seat unavailable", error);
  }
  try {
    slots.inject("shell.overlay", () => slots.register({ name: "shell.overlay", id: "b-enhancer.dialogs" }, EnhancerDialogs));
  } catch (error) {
    console.warn("[b-dsh-workspace-enhancer] overlay seat unavailable", error);
  }
  const tabs = runtime.get("sidebarRightTabs");
  if (tabs !== void 0) {
    ctx.effect(() => tabs.register({
      id: PANEL_ID,
      kind: PANEL_KIND,
      priority: "extension",
      title: () => tr("panel.title"),
      guide: [{ id: "changes", order: 35, title: () => tr("panel.title"), description: () => tr("panel.guide"), icon: GitGuideArt }]
    }), "b-enhancer: git page type");
    ctx.effect(() => tabs.register({
      id: OVERVIEW_PANEL_ID,
      kind: OVERVIEW_PANEL_KIND,
      priority: "extension",
      title: () => tr("overview.tab"),
      guide: [{ id: "workspace", order: 30, title: () => tr("overview.tab"), description: () => tr("overview.guide"), icon: OverviewGuideArt }]
    }), "b-enhancer: workspace overview type");
    try {
      slots.inject("sidebar.right.pane.tab", () => slots.register({ name: "sidebar.right.pane.tab", key: PANEL_ID }, GitPanelBody));
      slots.inject("sidebar.right.pane.tab", () => slots.register({ name: "sidebar.right.pane.tab", key: OVERVIEW_PANEL_ID }, OverviewPanelBody));
    } catch (error) {
      console.warn("[b-dsh-workspace-enhancer] right sidebar seat unavailable", error);
    }
  }
  try {
    slots.inject("conversation.view", () => slots.register({
      name: "conversation.view",
      id: "b-enhancer-workspace",
      order: 40,
      label: () => tr("overview.tab")
    }, WorkspaceOverviewView));
  } catch (error) {
    console.warn("[b-dsh-workspace-enhancer] conversation view seat unavailable", error);
  }
  try {
    slots.inject("sidebar.panellist.trailing", () => slots.register(
      { name: "sidebar.panellist.trailing", id: PLUGINS_PANEL_ID },
      PluginsUpdateMark
    ));
  } catch (error) {
    console.warn("[b-dsh-workspace-enhancer] sidebar row seat unavailable", error);
  }
  try {
    slots.inject("plugins.tab", () => slots.register(
      { name: "plugins.tab", id: "b-enhancer-updates", label: () => tr("versions.tab") },
      PluginsUpdatesTab
    ));
    slots.inject("plugins.detail.badge", () => slots.register(
      { name: "plugins.detail.badge", id: "b-enhancer.version-badge" },
      PluginVersionBadge
    ));
  } catch (error) {
    console.warn("[b-dsh-workspace-enhancer] Plugins page seats unavailable", error);
  }
  try {
    slots.inject("conversation.session.header.utilities", () => slots.register(
      { name: "conversation.session.header.utilities", id: "b-enhancer.git-chip", order: 40 },
      SessionGitChip
    ));
  } catch (error) {
    console.warn("[b-dsh-workspace-enhancer] session header seat unavailable", error);
  }
  const seated = /* @__PURE__ */ new Map();
  const repaint = () => {
    try {
      const off = slots.register({ name: SLOT, id: "b-enhancer-repaint", priority: 9999 }, () => null);
      off();
    } catch {
    }
  };
  const seat = () => {
    const entry = slots.entries(SLOT)[0];
    if (entry === void 0 || seated.has(entry)) return;
    const Shipped = entry.component;
    if (typeof Shipped !== "function") return;
    const Organized = (props) => (0, import_react12.createElement)(
      SeatBoundary,
      { fallback: (0, import_react12.createElement)(Shipped, props) },
      (0, import_react12.createElement)(WorkspaceBrowser, props)
    );
    seated.set(entry, Shipped);
    entry.component = Organized;
    repaint();
  };
  seat();
  const timer = setTimeout(seat, 1200);
  ctx.effect(() => slots.subscribe(SLOT, seat), "b-enhancer: seat watcher");
  ctx.effect(() => () => {
    clearTimeout(timer);
    for (const [entry, Shipped] of seated) entry.component = Shipped;
    seated.clear();
    repaint();
  }, "b-enhancer: restore the built-in list");
}

return module.exports}});
