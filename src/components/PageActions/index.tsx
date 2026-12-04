import React, {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from './styles.module.css';

type CopyState = 'idle' | 'copied' | 'failed';

/** Path of the Markdown copy generated for a doc permalink, e.g. /quick-start -> /quick-start.md */
export function markdownPath(permalink: string): string {
  const path = permalink.replace(/\/+$/, '');
  return `${path || '/index'}.md`;
}

function CopyIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"
      />
    </svg>
  );
}

function ChevronIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path fill="currentColor" d="M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z" />
    </svg>
  );
}

async function fetchMarkdown(url: string): Promise<string> {
  const response = await fetch(url);
  const type = response.headers.get('content-type') ?? '';
  if (!response.ok || type.includes('text/html')) {
    throw new Error(`Markdown not available at ${url}`);
  }
  return response.text();
}

async function copyMarkdown(url: string): Promise<void> {
  // ClipboardItem with a promise keeps the user gesture in Safari while the file loads.
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    const blob = fetchMarkdown(url).then((text) => new Blob([text], {type: 'text/plain'}));
    await navigator.clipboard.write([new ClipboardItem({'text/plain': blob})]);
    return;
  }
  await navigator.clipboard.writeText(await fetchMarkdown(url));
}

export default function PageActions({permalink}: {permalink: string}): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const [open, setOpen] = useState(false);
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const rootRef = useRef<HTMLDivElement>(null);

  const mdPath = markdownPath(permalink);
  const mdUrl = `${siteConfig.url.replace(/\/$/, '')}${mdPath}`;
  const prompt = `Read ${mdUrl} so I can ask questions about it.`;

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onCopy = useCallback(async () => {
    setOpen(false);
    try {
      await copyMarkdown(mdPath);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
    window.setTimeout(() => setCopyState('idle'), 2000);
  }, [mdPath]);

  const copyLabel = copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy failed' : 'Copy page';

  return (
    <div className={styles.root} ref={rootRef}>
      <div className={styles.group}>
        <button type="button" className={styles.main} onClick={onCopy} aria-live="polite">
          <CopyIcon />
          <span>{copyLabel}</span>
        </button>
        <button
          type="button"
          className={styles.toggle}
          aria-label="More page actions"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <ChevronIcon />
        </button>
      </div>
      {open && (
        <ul className={styles.menu} role="menu">
          <li role="none">
            <button type="button" role="menuitem" className={styles.item} onClick={onCopy}>
              <strong>Copy page</strong>
              <span>Copy this page as Markdown for LLMs</span>
            </button>
          </li>
          <li role="none">
            <a role="menuitem" className={styles.item} href={mdPath} target="_blank" rel="noopener" onClick={() => setOpen(false)}>
              <strong>View as Markdown</strong>
              <span>Open this page as plain Markdown</span>
            </a>
          </li>
          <li role="none">
            <a
              role="menuitem"
              className={styles.item}
              href={`https://claude.ai/new?q=${encodeURIComponent(prompt)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              <strong>Open in Claude</strong>
              <span>Ask questions about this page</span>
            </a>
          </li>
          <li role="none">
            <a
              role="menuitem"
              className={styles.item}
              href={`https://chatgpt.com/?q=${encodeURIComponent(prompt)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              <strong>Open in ChatGPT</strong>
              <span>Ask questions about this page</span>
            </a>
          </li>
        </ul>
      )}
    </div>
  );
}
