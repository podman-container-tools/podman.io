import React, { useEffect, useState } from 'react';
import { LATEST_VERSION } from '@site/static/data/global';
import { docsService } from '@site/src/services/docsService';
import type { DocManifest } from '@site/src/services/docsTypes';

export interface DocsVersionInfo {
  /** Human-readable label, e.g. `v6.2.1` or `main @ 0eab672`. */
  label: string;
  /** True when the docs were built from a stable release tag. */
  isRelease: boolean;
  /** Upstream git ref used for "View Source" links. */
  sourceRef: string;
}

// Default pin (.podman-docs-revision) tracks the latest stable release, so this matches SSR output.
const DEFAULT_VERSION: DocsVersionInfo = {
  label: `v${LATEST_VERSION}`,
  isRelease: true,
  sourceRef: `v${LATEST_VERSION}`,
};

function toVersionInfo(manifest: DocManifest | null): DocsVersionInfo {
  if (!manifest || !manifest.revision || manifest.revision === 'unknown') {
    return DEFAULT_VERSION;
  }
  if (manifest.version) {
    return { label: manifest.version, isRelease: true, sourceRef: manifest.version };
  }
  const ref = manifest.ref || manifest.revision;
  const isSha = /^[0-9a-f]{40}$/i.test(ref);
  return {
    label: isSha ? `main @ ${ref.slice(0, 7)}` : ref,
    isRelease: false,
    sourceRef: ref,
  };
}

/** Which upstream Podman version the generated CLI reference documents. */
export function useDocsVersion(): DocsVersionInfo {
  const [info, setInfo] = useState<DocsVersionInfo>(DEFAULT_VERSION);

  useEffect(() => {
    let mounted = true;
    docsService.getManifest().then(m => {
      if (mounted) setInfo(toVersionInfo(m));
    });
    const onUpdate = (e: CustomEvent<DocManifest>) => {
      if (mounted && e.detail) setInfo(toVersionInfo(e.detail));
    };
    window.addEventListener('podman-docs-manifest-updated', onUpdate as EventListener);
    return () => {
      mounted = false;
      window.removeEventListener('podman-docs-manifest-updated', onUpdate as EventListener);
    };
  }, []);

  return info;
}

/** Small pill showing the documented Podman version. */
export function DocsVersionBadge({ info }: { info: DocsVersionInfo }): JSX.Element {
  return (
    <span
      title={info.isRelease ? `Documentation for Podman ${info.label}` : 'Documentation built from unreleased code'}
      className="rounded-full bg-purple-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-purple-700 dark:bg-purple-700/25 dark:text-purple-300">
      Podman {info.label}
      {!info.isRelease && ' (unreleased)'}
    </span>
  );
}

/** Footer notice stating the documented version, with a link to docs.podman.io for other versions. */
export default function DocsVersionNotice({ className = '' }: { className?: string }): JSX.Element {
  const info = useDocsVersion();
  return (
    <div
      className={`flex flex-col items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-sm text-slate-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400 sm:flex-row sm:items-center sm:px-5 ${className}`}>
      <span className="flex flex-wrap items-center gap-2">
        <span>
          {info.isRelease
            ? 'This documentation is for the latest stable release:'
            : 'This documentation is built from unreleased code:'}
        </span>
        <DocsVersionBadge info={info} />
        <span>Looking for another Podman version?</span>
      </span>
      <a
        href="https://docs.podman.io/en/latest/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold !text-slate-800 !no-underline transition-colors hover:border-slate-300 hover:bg-slate-100 hover:!text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:!text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-700">
        <span>docs.podman.io</span>
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
          />
        </svg>
      </a>
    </div>
  );
}
