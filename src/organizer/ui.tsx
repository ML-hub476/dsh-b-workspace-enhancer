/**
 * Visible pieces the organizer adds on top of DSH's own Workspaces UI:
 *  - the shared git badge body the Git changes page and chips render;
 *  - OrganizerDialogs: the commit dialog and the git-output dialog, rendered
 *    once in the frame-wide `shell.overlay` layer.
 */
import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import {
  Button, Modal,
} from '@deepseek-ai/dsh-client-ui-primitives'
import { api, type ChangedFile, type RepoStatus } from './api.ts'
import { dialog, git, gitActions, useObservable } from './stores.ts'
import { notify, tr, useTr } from './runtime.ts'

export const GIT_TARGET = 'b-organizer-git'

/* ------------------------------------------------------------------ */
/* Git status wording                                                  */
/* ------------------------------------------------------------------ */

export function changeCount(repo: RepoStatus): number {
  return repo.staged + repo.unstaged + repo.untracked + repo.conflicted
}

/** One plain-language line describing a repo's state. */
export function repoStatusText(repo: RepoStatus): string {
  switch (repo.state) {
    case 'behind': return tr('git.state.behind', { n: repo.behind })
    case 'ahead': return tr('git.state.ahead', { n: repo.ahead })
    case 'dirty': return tr('git.state.dirty', { n: changeCount(repo) })
    default: return tr(`git.state.${repo.state}`)
  }
}

/** Everything a repo needs, joined: "↓2 new on GitHub · 3 uncommitted · 1 not pushed". */
export function repoDetailParts(repo: RepoStatus): string[] {
  const parts: string[] = []
  if (repo.state === 'error' || repo.state === 'conflict' || repo.state === 'diverged'
    || repo.state === 'no-remote' || repo.state === 'no-upstream') parts.push(repoStatusText(repo))
  if (repo.behind > 0 && repo.state !== 'diverged') parts.push(tr('git.state.behind', { n: repo.behind }))
  if (changeCount(repo) > 0) parts.push(tr('git.state.dirty', { n: changeCount(repo) }))
  if (repo.ahead > 0 && repo.state !== 'diverged') parts.push(tr('git.state.ahead', { n: repo.ahead }))
  if (parts.length === 0) parts.push(tr('git.state.clean'))
  return parts
}

interface Tokens { behind: number; dirty: number; ahead: number; problem: boolean; noUpstream: boolean; local: boolean }

function tokensOf(repos: readonly RepoStatus[]): Tokens {
  const tokens: Tokens = { behind: 0, dirty: 0, ahead: 0, problem: false, noUpstream: false, local: false }
  for (const repo of repos) {
    tokens.behind += repo.behind
    tokens.ahead += repo.ahead
    tokens.dirty += changeCount(repo)
    if (repo.state === 'error' || repo.state === 'conflict' || repo.state === 'diverged') tokens.problem = true
    if (repo.state === 'no-upstream') tokens.noUpstream = true
    if (repo.state === 'no-remote') tokens.local = true
  }
  return tokens
}

/* Small inline glyphs (16px grid, currentColor). */
const Arrow = ({ up }: { up: boolean }) => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path d={up ? 'M5 1.5 L5 8.5 M2 4.5 L5 1.5 L8 4.5' : 'M5 8.5 L5 1.5 M2 5.5 L5 8.5 L8 5.5'} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const Pencil = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <circle cx="5" cy="5" r="3" fill="currentColor" />
  </svg>
)
const Check = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path d="M2 5.2 L4.2 7.4 L8 2.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const Bang = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path d="M5 1.5 L5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="5" cy="8.3" r="0.9" fill="currentColor" />
  </svg>
)
const Spinner = () => (
  <svg className="bwo-spin" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path d="M5 1 A4 4 0 1 1 1 5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
)
const Ring = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <circle cx="5" cy="5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
  </svg>
)

export function BadgeBody({ repos, busy }: { repos: readonly RepoStatus[]; busy: boolean }) {
  const tokens = tokensOf(repos)
  const pieces: JSX.Element[] = []
  if (busy) pieces.push(<span key="busy" className="bwo-token"><Spinner /></span>)
  if (tokens.problem) pieces.push(<span key="problem" className="bwo-token"><Bang /></span>)
  if (tokens.behind > 0) pieces.push(<span key="behind" className="bwo-token"><Arrow up={false} />{tokens.behind}</span>)
  if (tokens.dirty > 0) pieces.push(<span key="dirty" className="bwo-token"><Pencil />{tokens.dirty}</span>)
  if (tokens.ahead > 0) pieces.push(<span key="ahead" className="bwo-token"><Arrow up />{tokens.ahead}</span>)
  else if (tokens.noUpstream) pieces.push(<span key="pub" className="bwo-token"><Arrow up /></span>)
  if (pieces.length === 0) pieces.push(<span key="state" className="bwo-token">{tokens.local ? <Ring /> : <Check />}</span>)
  return <>{pieces}</>
}

/* ------------------------------------------------------------------ */
/* Dialogs                                                             */
/* ------------------------------------------------------------------ */

const FILE_LIMIT = 12

function CommitDialog({ repo, repoLabel, pushAfter }: { repo: string; repoLabel: string; pushAfter?: boolean }) {
  const t = useTr()
  const [files, setFiles] = useState<ChangedFile[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    api.changes(repo, controller.signal).then((result) => {
      setFiles(result.files)
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : String(error))
    })
    return () => { controller.abort() }
  }, [repo])
  const close = () => { if (!busy) dialog.set(null) }
  const trimmed = message.trim()
  const blocked = busy || trimmed === '' || files === null || files.length === 0
  const run = async (andPush: boolean) => {
    if (blocked) return
    setBusy(true)
    const committed = await gitActions.commit(repo, trimmed)
    if (!committed.ok) {
      setBusy(false)
      notify(tr('git.failed.commit', { name: repoLabel }), false, committed.output)
      return
    }
    if (andPush) {
      const pushed = await gitActions.push(repo)
      notify(pushed.ok ? tr('git.done.push', { name: repoLabel }) : tr('git.failed.push', { name: repoLabel }), pushed.ok, pushed.ok ? undefined : pushed.output)
    } else {
      notify(tr('git.done.commit', { name: repoLabel }), true)
    }
    setBusy(false)
    dialog.set(null)
  }
  return (
    <Modal
      open
      onClose={close}
      closeLabel={t('close')}
      title={t('commit.title', { name: repoLabel })}
      description={t('commit.description')}
      footer={(
        <>
          <Button variant="outline" disabled={busy} onClick={close}>{t('cancel')}</Button>
          <Button variant="outline" disabled={blocked} onClick={() => { void run(false) }}>{t('commit.confirm')}</Button>
          <Button variant="primary" disabled={blocked} onClick={() => { void run(true) }}>{t('commit.confirmPush')}</Button>
        </>
      )}
    >
      <div className="bwo-commit">
        {loadError !== null && <div className="bwo-error" role="alert">{loadError}</div>}
        {files === null && loadError === null && <div className="bwo-muted">{t('commit.loading')}</div>}
        {files !== null && files.length === 0 && <div className="bwo-muted">{t('commit.none')}</div>}
        {files !== null && files.length > 0 && (
          <ul className="bwo-files">
            {files.slice(0, FILE_LIMIT).map(file => (
              <li key={file.path} className="bwo-file">
                <span className={clsx('bwo-fileKind', `bwo-kind-${file.kind}`)}>{file.kind[0]!.toUpperCase()}</span>
                <span className="bwo-filePath" title={file.path}>{file.path}</span>
              </li>
            ))}
            {files.length > FILE_LIMIT && <li className="bwo-muted">{t('commit.more', { n: files.length - FILE_LIMIT })}</li>}
          </ul>
        )}
        <textarea
          className="bwo-input bwo-textarea"
          value={message}
          rows={3}
          maxLength={5000}
          placeholder={t('commit.placeholder')}
          aria-label={t('commit.message')}
          data-modal-autofocus
          disabled={busy}
          onChange={(e) => { setMessage(e.target.value) }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              void run(pushAfter === true)
            }
          }}
        />
      </div>
    </Modal>
  )
}

function OutputDialog({ title, output }: { title: string; output: string }) {
  const t = useTr()
  const close = () => { dialog.set(null) }
  return (
    <Modal
      open
      onClose={close}
      closeLabel={t('close')}
      title={title}
      footer={<Button variant="primary" onClick={close}>{t('close')}</Button>}
    >
      <pre className="bwo-output">{output}</pre>
    </Modal>
  )
}

/** Rendered once in `shell.overlay`; shows whichever dialog was requested. */
export function OrganizerDialogs() {
  const request = useObservable(dialog)
  if (request === null) return null
  switch (request.kind) {
    case 'commit':
      return <CommitDialog key={request.repo} repo={request.repo} repoLabel={request.repoLabel} pushAfter={request.pushAfter} />
    case 'git-output':
      return <OutputDialog title={request.title} output={request.output} />
  }
}
