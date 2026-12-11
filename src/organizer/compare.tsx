/**
 * "This computer vs GitHub": the main body of the Git changes page.
 *
 *  - CompareBanner   two labelled cards: GitHub's copy (blue) and this computer (amber)
 *  - the file tree   changed files in their folders, each marked as changed here,
 *                    only on GitHub, or both; optionally every file
 *  - FileInspector   one file: Changes (old vs new), the file on this computer, or GitHub's copy
 *  - OpenInMenu      Finder, VS Code, Terminal, … for the repo folder or one file
 *
 * Colour language, used everywhere on this page:
 *   blue  = GitHub (the online copy, read-only here)
 *   amber = this computer (your local files)
 *   green / red = lines added / removed, going from old to new
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import clsx from 'clsx'
import {
  api, type AppInfo, type CompareBase, type CompareDiffPayload, type CompareFile, type ComparePayload, type FilePayload,
} from './api.ts'
import { markInline, parseUnifiedDiff, buildTree, firstChanged, flatten, toSplit, type LineRow, type TreeNode } from './diff.ts'
import { notify, relativeTime, tr, useTr } from './runtime.ts'

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */

/** Open/closed state of a foldable section, remembered between visits. */
function useFold(name: string): [boolean, () => void] {
  const key = `b-dsh-workspace-organizer.fold.${name}`
  const [open, setOpen] = useState(() => {
    try { return window.localStorage.getItem(key) !== 'closed' } catch { return true }
  })
  const toggle = useCallback(() => {
    setOpen(current => {
      try { window.localStorage.setItem(key, current ? 'closed' : 'open') } catch { /* private mode: not remembered */ }
      return !current
    })
  }, [key])
  return [open, toggle]
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function Segmented<T extends string>({ value, options, onChange, label }: {
  value: T; options: ReadonlyArray<{ id: T; label: string; title?: string }>; onChange: (id: T) => void; label: string
}) {
  return (
    <div className="bwo-seg" role="radiogroup" aria-label={label}>
      {options.map(option => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={option.id === value}
          title={option.title}
          className={clsx('bwo-segBtn', option.id === value && 'bwo-segOn')}
          onClick={() => { onChange(option.id) }}
        >{option.label}</button>
      ))}
    </div>
  )
}

/** The two sides, as small coloured words. */
function SideTag({ side, short }: { side: 'online' | 'local'; short?: boolean }) {
  const t = useTr()
  return (
    <span className={clsx('bwo-sideTag', side === 'online' ? 'bwo-sideOnline' : 'bwo-sideLocal')}>
      {side === 'online' ? t(short ? 'cmp.github.short' : 'cmp.github') : t(short ? 'cmp.local.short' : 'cmp.local')}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Open in another app                                                 */
/* ------------------------------------------------------------------ */

let appsCache: Promise<AppInfo[]> | null = null
function loadApps(): Promise<AppInfo[]> {
  appsCache ??= api.apps().then(result => result.apps).catch(() => { appsCache = null; return [] })
  return appsCache
}

/** A button with a small menu: Reveal in Finder, Open in VS Code, … */
export function OpenInMenu({ repo, file, dir, compact, label }: { repo: string; file?: string; dir?: boolean; compact?: boolean; label?: string }) {
  const t = useTr()
  const [open, setOpen] = useState(false)
  const [apps, setApps] = useState<AppInfo[]>([])
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null)
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    void loadApps().then(setApps)
    const onDown = (event: PointerEvent): void => { if (box.current !== null && !box.current.contains(event.target as Node)) setOpen(false) }
    const onKey = (event: KeyboardEvent): void => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('keydown', onKey, true)
    return () => { document.removeEventListener('pointerdown', onDown, true); document.removeEventListener('keydown', onKey, true) }
  }, [open])
  const run = (app: AppInfo): void => {
    setOpen(false)
    api.open(repo, app.id, file, app.id === 'finder').catch((error: unknown) => {
      notify(t('cmp.openFailed', { app: app.label }), false, errorText(error))
    })
  }
  const heading = file === undefined || dir === true ? t('cmp.openFolder') : t('cmp.openFile')
  return (
    <span className="bwo-openIn" ref={box}>
      <button
        type="button"
        className={clsx(compact ? 'bwo-pIcon' : 'bwo-pBtn')}
        aria-haspopup="menu"
        aria-expanded={open}
        title={heading}
        aria-label={heading}
        onClick={(event) => {
          event.stopPropagation()
          const rect = event.currentTarget.getBoundingClientRect()
          setPos({ top: rect.bottom + 2, right: Math.max(4, window.innerWidth - rect.right) })
          setOpen(value => !value)
        }}
      >
        {compact
          ? <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M9 3 H13 V7 M13 3 L7.5 8.5 M11 9.5 V12.5 a.5 .5 0 0 1-.5.5 H3.5 a.5 .5 0 0 1-.5-.5 V5.5 a.5 .5 0 0 1 .5-.5 H6.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          : <>{label ?? t('cmp.openIn')} ▾</>}
      </button>
      {open && (
        <div className="bwo-menu" role="menu" aria-label={heading} style={pos === null ? undefined : { top: pos.top, right: pos.right }}>
          <div className="bwo-menuHead">{heading}</div>
          {apps.length === 0 && <div className="bwo-menuHead">…</div>}
          {apps.map(app => (
            <button key={app.id} type="button" role="menuitem" className="bwo-menuItem" onClick={(event) => { event.stopPropagation(); run(app) }}>
              {app.id === 'finder' && file !== undefined && dir !== true ? t('cmp.reveal', { app: app.label }) : t('cmp.openWith', { app: app.label })}
            </button>
          ))}
        </div>
      )}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Banner: which side is which                                         */
/* ------------------------------------------------------------------ */

function commitLine(info: { short: string; subject: string; date: string } | null): string {
  if (info === null) return ''
  const when = relativeTime(Date.parse(info.date))
  return `${info.short} · ${info.subject}${when === '' ? '' : ` · ${when}`}`
}

export function CompareBanner({ data, uncommitted }: { data: ComparePayload; uncommitted: number }) {
  const t = useTr()
  const online = data.base === 'online'
  return (
    <div className="bwo-banner">
      <div className="bwo-bannerRow bwo-bannerOnline">
        <span className="bwo-bannerWho">{online ? t('cmp.github') : t('cmp.lastCommit')}</span>
        <span className="bwo-bannerRef" title={data.ref ?? ''}>{data.ref}</span>
        <span className="bwo-bannerInfo" title={commitLine(online ? data.online : data.local)}>{commitLine(online ? data.online : data.local)}</span>
      </div>
      <div className="bwo-bannerRow bwo-bannerLocal">
        <span className="bwo-bannerWho">{t('cmp.local')}</span>
        <span className="bwo-bannerRef" title={data.branch ?? ''}>{data.branch ?? t('panel.detached')}</span>
        <span className="bwo-bannerInfo">
          {online ? commitLine(data.local) : ''}
          {uncommitted > 0 && <span className="bwo-bannerDirty">{online ? ' · ' : ''}{t('cmp.uncommitted', { n: uncommitted })}</span>}
        </span>
      </div>
      {online && (data.ahead > 0 || data.behind > 0) && (
        <div className="bwo-bannerCounts">
          {data.ahead > 0 && <span className="bwo-sideLocalText">↑ {t('cmp.toPush', { n: data.ahead })}</span>}
          {data.behind > 0 && <span className="bwo-sideOnlineText">↓ {t('cmp.toUpdate', { n: data.behind })}</span>}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Diff drawing                                                        */
/* ------------------------------------------------------------------ */

function Marked({ row }: { row: LineRow }) {
  if (row.mark === undefined) return <>{row.text === '' ? ' ' : row.text}</>
  const [from, to] = row.mark
  return (
    <>
      {row.text.slice(0, from)}
      <mark className={row.kind === 'add' ? 'bwo-markAdd' : 'bwo-markDel'}>{row.text.slice(from, to)}</mark>
      {row.text.slice(to)}
    </>
  )
}

export function DiffTable({ diff, split }: { diff: string; split: boolean }) {
  const t = useTr()
  const rows = useMemo(() => markInline(parseUnifiedDiff(diff)), [diff])
  const pairs = useMemo(() => (split ? toSplit(rows) : []), [rows, split])
  if (rows.length === 0) return <div className="bwo-diffNote">{t('panel.noDiff')}</div>
  if (split) {
    return (
      <div className="bwo-dTable bwo-dSplit" role="region" aria-label={t('cmp.diffAria')}>
        {pairs.map((pair, index) => pair.kind === 'hunk'
          ? <div key={index} className="bwo-dHunk"><span>⋯ {pair.text}</span></div>
          : (
            <div key={index} className="bwo-dPair">
              {[pair.left, pair.right].map((row, side) => (
                <div key={side} className={clsx('bwo-dHalf', row === null ? 'bwo-dEmpty' : row.kind === 'add' ? 'bwo-dAdd' : row.kind === 'del' ? 'bwo-dDel' : undefined)}>
                  <span className="bwo-dNo">{row === null ? '' : (side === 0 ? row.oldNo : row.newNo) ?? ''}</span>
                  <span className="bwo-dText">{row === null ? '' : <Marked row={row} />}</span>
                </div>
              ))}
            </div>
          ))}
      </div>
    )
  }
  return (
    <div className="bwo-dTable" role="region" aria-label={t('cmp.diffAria')}>
      {rows.map((row, index) => row.kind === 'hunk'
        ? <div key={index} className="bwo-dHunk"><span>⋯ {row.text}</span></div>
        : (
          <div key={index} className={clsx('bwo-dRow', row.kind === 'add' && 'bwo-dAdd', row.kind === 'del' && 'bwo-dDel')}>
            <span className="bwo-dNo">{row.oldNo ?? ''}</span>
            <span className="bwo-dNo">{row.newNo ?? ''}</span>
            <span className="bwo-dSign">{row.kind === 'add' ? '+' : row.kind === 'del' ? '−' : ' '}</span>
            <span className="bwo-dText"><Marked row={row} /></span>
          </div>
        ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* One file                                                            */
/* ------------------------------------------------------------------ */

type ViewMode = 'changes' | 'local' | 'online'

function useAsync<T>(load: (signal: AbortSignal) => Promise<T>, deps: readonly unknown[]): { value: T | null; error: string | null } {
  const [state, setState] = useState<{ value: T | null; error: string | null }>({ value: null, error: null })
  useEffect(() => {
    const controller = new AbortController()
    setState({ value: null, error: null })
    load(controller.signal).then(value => { setState({ value, error: null }) })
      .catch((error: unknown) => { if (!controller.signal.aborted) setState({ value: null, error: errorText(error) }) })
    return () => { controller.abort() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return state
}

function FileText({ repo, file, at }: { repo: string; file: string; at: 'local' | 'online' }) {
  const t = useTr()
  const { value, error } = useAsync<FilePayload>(signal => api.file(repo, file, at, signal), [repo, file, at])
  if (error !== null) return <div className="bwo-diffNote bwo-error">{error}</div>
  if (value === null) return <div className="bwo-diffNote">{t('panel.diffLoading')}</div>
  if (!value.exists) return <div className="bwo-diffNote">{at === 'online' ? t('cmp.notOnGithub') : t('cmp.notHere')}</div>
  if (value.binary) return <div className="bwo-diffNote">{t('panel.binary')}</div>
  if (value.truncated) return <div className="bwo-diffNote">{t('panel.tooBig')}</div>
  const lines = value.content.split('\n')
  if (lines[lines.length - 1] === '') lines.pop()
  return (
    <div className="bwo-dTable" role="region" aria-label={t(at === 'online' ? 'cmp.githubFileAria' : 'cmp.localFileAria', { name: file })}>
      {lines.map((line, index) => (
        <div key={index} className="bwo-dRow">
          <span className="bwo-dNo">{index + 1}</span>
          <span className="bwo-dText">{line === '' ? ' ' : line}</span>
        </div>
      ))}
    </div>
  )
}

function FileInspector({ repo, base, path, file, data, onOpenFile, open, onToggle }: {
  repo: string; base: CompareBase; path: string; file: CompareFile | null; data: ComparePayload; onOpenFile: (relative: string) => void
  open: boolean; onToggle: () => void
}) {
  const t = useTr()
  // A changed file opens as a diff; an unchanged one has no diff, so it opens as the whole file.
  const changed = file !== null
  const [mode, setMode] = useState<ViewMode>(changed ? 'changes' : 'local')
  const [split, setSplit] = useState(false)
  const [full, setFull] = useState(false)
  useEffect(() => { setMode(changed ? 'changes' : 'local') }, [path, base, changed])
  const incoming = file?.side === 'online'
  const view = incoming ? 'incoming' : 'local'
  const diff = useAsync<CompareDiffPayload>(
    signal => (mode === 'changes' && changed && open ? api.compareDiff(repo, path, base, view, full, signal) : Promise.resolve(null as never)),
    [repo, path, base, view, full, mode, open, changed, data.mergeBase, data.local?.sha, data.online?.sha],
  )
  const oldLabel = incoming ? t('cmp.commonVersion') : base === 'online' ? `${t('cmp.github')} · ${data.ref ?? ''}` : t('cmp.lastCommit')
  const newLabel = incoming ? `${t('cmp.github')} · ${data.ref ?? ''}` : t('cmp.localFile')
  const modes: Array<{ id: ViewMode; label: string; title: string }> = [
    ...(changed ? [{ id: 'changes' as ViewMode, label: t('cmp.view.changes'), title: t('cmp.view.changesTip') }] : []),
    { id: 'local', label: t('cmp.local.short'), title: t('cmp.view.localTip') },
  ]
  if (base === 'online') modes.push({ id: 'online', label: t('cmp.github.short'), title: t('cmp.view.githubTip') })
  const name = path.slice(path.lastIndexOf('/') + 1)
  return (
    <section className="bwo-inspect" aria-label={t('panel.diffOf', { name: path })}>
      <div className="bwo-inspectHead">
        <button type="button" className="bwo-inspectToggle" aria-expanded={open} title={open ? t('cmp.fold.hideViewer') : t('cmp.fold.showViewer')} onClick={onToggle}>
          <Chevron open={open} />
          <span className="bwo-inspectName" title={path}>{name}</span>
          {!changed && <span className="bwo-foldHint">{t('cmp.unchanged')}</span>}
          {!open && <span className="bwo-foldHint">{t('cmp.fold.folded')}</span>}
        </button>
        <span className="bwo-inspectBtns">
          {file?.status !== 'D' && !incoming && (
            <button type="button" className="bwo-pIcon" title={t('panel.openFile')} aria-label={t('panel.openFileNamed', { name })} onClick={() => { onOpenFile(path) }}>
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2.5 h6 l4 4 V13 a.5 .5 0 0 1-.5.5 h-9.5 a.5 .5 0 0 1-.5-.5 Z M9 2.5 V6.5 H13" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /></svg>
            </button>
          )}
          <OpenInMenu repo={repo} file={path} compact />
        </span>
      </div>
      {open && (
        <>
      <div className="bwo-inspectBar">
        <Segmented value={mode} options={modes} onChange={setMode} label={t('cmp.viewAs')} />
        {mode === 'changes' && changed && (
          <>
            <Segmented value={split ? 'split' : 'unified'} onChange={(id) => { setSplit(id === 'split') }} label={t('cmp.layout')}
              options={[{ id: 'unified', label: t('cmp.unified') }, { id: 'split', label: t('cmp.split') }]} />
            <label className="bwo-check"><input type="checkbox" checked={full} onChange={(event) => { setFull(event.target.checked) }} />{t('cmp.fullFile')}</label>
          </>
        )}
      </div>
      {mode === 'changes' && changed && (
        <>
          <div className="bwo-legend" aria-label={t('cmp.legendAria')}>
            <span className="bwo-legendOld"><b>−</b> {t('cmp.old')}: {oldLabel}</span>
            <span className="bwo-legendNew"><b>+</b> {t('cmp.new')}: {newLabel}</span>
          </div>
          {incoming && <div className="bwo-note bwo-noteOnline">{t('cmp.incomingNote')}</div>}
          {!incoming && file?.side === 'both' && base === 'online' && <div className="bwo-note">{t('cmp.bothNote')}</div>}
          {diff.error !== null
            ? <div className="bwo-diffNote bwo-error">{diff.error}</div>
            : diff.value === null
              ? <div className="bwo-diffNote">{t('panel.diffLoading')}</div>
              : diff.value.binary
                ? <div className="bwo-diffNote">{t('panel.binary')}</div>
                : diff.value.diff === ''
                  ? <div className="bwo-diffNote">{diff.value.truncated ? t('panel.tooBig') : t('panel.noDiff')}</div>
                  : <><DiffTable diff={diff.value.diff} split={split} />{diff.value.truncated && <div className="bwo-diffNote">{t('panel.truncated')}</div>}</>}
        </>
      )}
      {mode !== 'changes' && (
        <>
          <div className={clsx('bwo-viewing', mode === 'online' ? 'bwo-viewingOnline' : 'bwo-viewingLocal')} role="status">
            <SideTag side={mode} />
            <span>{mode === 'online' ? t('cmp.viewingGithub', { ref: data.ref ?? '', sha: data.online?.short ?? '' }) : t('cmp.viewingLocal')}</span>
          </div>
          <FileText repo={repo} file={path} at={mode} />
        </>
      )}
        </>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* The tree                                                            */
/* ------------------------------------------------------------------ */

const SIDE_MARK: Record<CompareFile['side'], { glyph: string; cls: string; key: string }> = {
  local: { glyph: '↑', cls: 'bwo-sideLocalText', key: 'cmp.side.local' },
  online: { glyph: '↓', cls: 'bwo-sideOnlineText', key: 'cmp.side.online' },
  both: { glyph: '⇅', cls: 'bwo-sideBothText', key: 'cmp.side.both' },
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg className={clsx('bwo-chev', open && 'bwo-chevOpen')} width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M3 1.5 L7 5 L3 8.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function TreeRow({ node, depth, label, open, selected, showSides, repo, onToggle, onSelect }: {
  node: TreeNode; depth: number; label: string; open: boolean; selected: boolean; showSides: boolean; repo: string
  onToggle: () => void; onSelect: () => void
}) {
  const t = useTr()
  const file = node.file
  const changed = file !== undefined
  return (
    <li role="treeitem" aria-expanded={node.dir ? open : undefined} aria-selected={selected} className={clsx('bwo-tRow', selected && 'bwo-tRowOn', !node.dir && !changed && 'bwo-tQuiet')}>
      <button type="button" className="bwo-tMain" style={{ paddingInlineStart: 4 + depth * 14 }} onClick={node.dir ? onToggle : onSelect} title={node.path}>
        {node.dir ? <Chevron open={open} /> : <span className="bwo-chev" />}
        {file !== undefined
          ? <span className={clsx('bwo-st', `bwo-st-${file.status}`)} title={t(`cmp.status.${file.status}`)}>{file.status}</span>
          : node.dir ? <span className="bwo-folderGlyph" aria-hidden="true">▣</span> : <span className="bwo-st bwo-st-none" />}
        <span className={clsx('bwo-tName', node.dir && 'bwo-tDir')}>{label}</span>
        {node.dir && node.changed > 0 && (
          <span className="bwo-tCounts" title={t('cmp.folderTip', { n: node.changed })}>
            {showSides && node.local + node.both > 0 && <span className="bwo-sideLocalText">↑{node.local + node.both}</span>}
            {showSides && node.online + node.both > 0 && <span className="bwo-sideOnlineText">↓{node.online + node.both}</span>}
            {!showSides && <span>{node.changed}</span>}
          </span>
        )}
        {file !== undefined && (
          <span className="bwo-tCounts">
            {file.uncommitted && <span className="bwo-dirtyDot" title={t('cmp.notCommitted')}>●</span>}
            {showSides && <span className={SIDE_MARK[file.side].cls} title={t(SIDE_MARK[file.side].key)}>{SIDE_MARK[file.side].glyph}</span>}
            {file.binary ? <span className="bwo-num">bin</span> : (
              <>
                {file.added > 0 && <span className="bwo-numAdd">+{file.added}</span>}
                {file.deleted > 0 && <span className="bwo-numDel">−{file.deleted}</span>}
              </>
            )}
          </span>
        )}
      </button>
      <span className="bwo-tOpen"><OpenInMenu repo={repo} file={node.path} dir={node.dir} compact /></span>
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* The comparison pane                                                 */
/* ------------------------------------------------------------------ */

type SideFilter = 'all' | 'local' | 'online'

export function ComparePane({ repo, signature, onOpenFile }: {
  /** Absolute repo path (its id). */
  repo: string
  /** Changes when the repo's status changed, so the pane reloads. */
  signature: string
  onOpenFile: (relative: string) => void
}) {
  const t = useTr()
  const [base, setBase] = useState<CompareBase>('online')
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [layout, setLayout] = useState<'tree' | 'list'>('tree')
  const [showAll, setShowAll] = useState(false)
  const [side, setSide] = useState<SideFilter>('all')
  const [query, setQuery] = useState('')
  const [toggled, setToggled] = useState<Record<string, boolean>>({})
  const [noOnline, setNoOnline] = useState(false)
  const [treeOpen, toggleTree] = useFold('files')
  const [fileOpen, toggleFile] = useFold('viewer')

  const cmp = useAsync<ComparePayload>(signal => api.compare(repo, base, signal), [repo, base, signature, tick])
  const [data, setData] = useState<ComparePayload | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { if (cmp.value !== null) { setData(cmp.value); setError(null) } else if (cmp.error !== null) setError(cmp.error) }, [cmp.value, cmp.error])
  // A different repo starts fresh.
  useEffect(() => { setData(null); setSelected(null); setToggled({}); setSide('all'); setQuery(''); setNoOnline(false); setBase('online') }, [repo])
  // No online copy: show what is uncommitted instead.
  useEffect(() => { if (data?.reason === 'no-online') { setNoOnline(true); if (base === 'online') setBase('head') } }, [data, base])

  const allFiles = useAsync<{ paths: string[] }>(
    signal => (showAll ? api.tree(repo, signal) : Promise.resolve({ paths: [] })),
    [repo, showAll, signature, tick],
  )

  const files = data?.files ?? []
  const q = query.trim().toLowerCase()
  // With no differing files there is nothing to list, so "unchanged files" browsing uses the tree.
  const treeLayout = layout === 'tree' || files.length === 0
  const shown = useMemo(() => files.filter(file =>
    (side === 'all' || (side === 'local' ? file.side !== 'online' : file.side !== 'local'))
    && (q === '' || file.path.toLowerCase().includes(q))), [files, side, q])
  const tree = useMemo(() => buildTree(shown, showAll && treeLayout ? (allFiles.value?.paths ?? []).filter(p => q === '' || p.toLowerCase().includes(q)) : undefined), [shown, showAll, treeLayout, allFiles.value, q])
  const rows = useMemo(() => {
    if (!treeLayout) return shown.map(file => ({ node: { name: file.path, path: file.path, dir: false, children: [], file, changed: 1, local: 0, online: 0, both: 0, added: file.added, deleted: file.deleted } as TreeNode, depth: 0, label: file.path }))
    const many = shown.length > 60
    return flatten(tree, path => toggled[path] ?? (many ? path.split('/').length <= 1 : true))
  }, [tree, treeLayout, shown, toggled])

  const chosen = files.find(file => file.path === selected) ?? null
  // An unchanged file can be picked too (it is listed when "unchanged files" are shown).
  const unchangedOk = chosen === null && selected !== null && showAll && (allFiles.value === null || allFiles.value.paths.includes(selected))
  // Preselect the first changed file once the list arrives.
  useEffect(() => {
    if (data === null || selected !== null) return
    const first = firstChanged(tree)
    if (first !== null) setSelected(first.path)
  }, [data, tree, selected])
  useEffect(() => { if (data !== null && selected !== null && !files.some(file => file.path === selected) && !(showAll && (allFiles.value === null || allFiles.value.paths.includes(selected)))) setSelected(null) }, [data, files, selected, showAll, allFiles.value])

  const reload = useCallback(() => { setTick(n => n + 1) }, [])
  const online = base === 'online' && data?.ref != null
  const uncommittedCount = files.filter(file => file.uncommitted).length
  const sums = useMemo(() => ({
    added: files.reduce((n, file) => n + file.added, 0),
    deleted: files.reduce((n, file) => n + file.deleted, 0),
    here: files.filter(file => file.side !== 'online').length,
    github: files.filter(file => file.side !== 'local').length,
  }), [files])

  if (data === null) {
    return <div className="bwo-pEmpty bwo-cmpLoading">{error !== null ? <span className="bwo-error">{error}</span> : t('panel.loading')}</div>
  }
  return (
    <div className="bwo-cmp">
      <div className="bwo-cmpTop">
        <Segmented
          value={base}
          onChange={(id) => { setBase(id); setSelected(null); setSide('all') }}
          label={t('cmp.compare')}
          options={[
            { id: 'online', label: t('cmp.base.online'), title: t('cmp.base.onlineTip') },
            { id: 'head', label: t('cmp.base.head'), title: t('cmp.base.headTip') },
          ]}
        />
        <button type="button" className="bwo-pBtn bwo-pBtnQuiet" onClick={reload} title={t('cmp.reload')}>↻</button>
      </div>
      {noOnline && <div className="bwo-note">{t('cmp.noOnline')}</div>}
      {data.reason === 'no-commits' && <div className="bwo-note">{t('cmp.noCommits')}</div>}
      {data.ref !== null && <CompareBanner data={data} uncommitted={uncommittedCount} />}
      {online && data.behind > 0 && <div className="bwo-note bwo-noteOnline">{t('cmp.staleNote')}</div>}

      {data.ref !== null && (
        <>
          <button
            type="button"
            className="bwo-foldHead"
            aria-expanded={treeOpen}
            title={treeOpen ? t('cmp.fold.hideFiles') : t('cmp.fold.showFiles')}
            onClick={toggleTree}
            disabled={files.length === 0 && !showAll}
          >
            {(files.length > 0 || showAll) && <Chevron open={treeOpen} />}
            <span className="bwo-foldTitle">
              {files.length === 0
                ? <span>{online ? t('cmp.same') : t('panel.noChanges')}</span>
                : <span><b>{t('cmp.filesDiffer', { n: files.length })}</b> <span className="bwo-numAdd">+{sums.added}</span> <span className="bwo-numDel">−{sums.deleted}</span></span>}
            </span>
            {(files.length > 0 || showAll) && !treeOpen && <span className="bwo-foldHint">{t('cmp.fold.folded')}</span>}
          </button>
          {files.length === 0 && !showAll && (
            <label className="bwo-check bwo-checkAll"><input type="checkbox" checked={showAll} onChange={(event) => { setShowAll(event.target.checked) }} />{t('cmp.showAll')}</label>
          )}
          {(files.length > 0 || showAll) && treeOpen && (
            <>
              {online && files.length > 0 && (
                <div className="bwo-filters">
                  <Segmented value={side} onChange={setSide} label={t('cmp.filter')} options={[
                    { id: 'all', label: t('cmp.filter.all', { n: files.length }) },
                    { id: 'local', label: `↑ ${t('cmp.filter.local', { n: sums.here })}`, title: t('cmp.filter.localTip') },
                    { id: 'online', label: `↓ ${t('cmp.filter.online', { n: sums.github })}`, title: t('cmp.filter.onlineTip') },
                  ]} />
                </div>
              )}
              <div className="bwo-treeBar">
                <input className="bwo-search" type="search" value={query} placeholder={t('cmp.search')} aria-label={t('cmp.search')} onChange={(event) => { setQuery(event.target.value) }} />
                <Segmented value={treeLayout ? 'tree' : 'list'} onChange={setLayout} label={t('cmp.layoutTree')} options={[{ id: 'tree', label: t('cmp.tree') }, { id: 'list', label: t('cmp.list') }]} />
              </div>
              <label className="bwo-check bwo-checkAll"><input type="checkbox" checked={showAll} disabled={!treeLayout} onChange={(event) => { setShowAll(event.target.checked) }} />{t('cmp.showAll')}</label>
              {online && files.length > 0 && <div className="bwo-keyLine">{t('cmp.key')}</div>}
            </>
          )}
          {(files.length > 0 || showAll) && treeOpen && (
            rows.length === 0
              ? <div className="bwo-pEmpty">{t('cmp.noMatch')}</div>
              : (
                <ul className="bwo-tree" role="tree" aria-label={t('cmp.treeAria')}>
                  {rows.map(row => (
                    <TreeRow
                      key={row.node.path}
                      node={row.node}
                      depth={row.depth}
                      label={row.label}
                      open={toggled[row.node.path] ?? (shown.length > 60 ? row.node.path.split('/').length <= 1 : true)}
                      selected={row.node.path === selected}
                      showSides={online}
                      repo={repo}
                      onToggle={() => { setToggled(current => ({ ...current, [row.node.path]: !(current[row.node.path] ?? (shown.length > 60 ? row.node.path.split('/').length <= 1 : true)) })) }}
                      onSelect={() => { if (!row.node.dir) setSelected(row.node.path) }}
                    />
                  ))}
                </ul>
              )
          )}
          {data.truncated && <div className="bwo-diffNote">{t('cmp.truncatedList')}</div>}
          {chosen !== null || unchangedOk
            ? <FileInspector repo={repo} base={base} path={selected!} file={chosen} data={data} onOpenFile={onOpenFile} open={fileOpen} onToggle={toggleFile} />
            : (files.length > 0 || showAll) && <div className="bwo-pEmpty">{t('cmp.pick')}</div>}
        </>
      )}
    </div>
  )
}
