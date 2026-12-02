import React, { useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Icon } from '@iconify/react';
import WaveBorder from '@site/src/components/shapes/WaveBorder';
import {
  ADVISORY_REPOS,
  CAPABILITIES_HEADER,
  DISCLOSURE_SECTION,
  ISOLATION_PIPELINE,
  POLICY_RESOURCES,
  SECURITY_HEADER,
} from '@site/static/data/security';

const dotGridStyle: React.CSSProperties = {
  backgroundImage: 'radial-gradient(rgba(120, 120, 130, 0.16) 1px, transparent 1px)',
  backgroundSize: '16px 16px',
};

const CARD_BASE_CLASS =
  'group flex flex-col justify-between overflow-hidden rounded-md border border-black/[0.08] bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.05)] dark:border-white/[0.08] dark:bg-[#242328] dark:shadow-[0_2px_10px_rgba(0,0,0,0.22)]';

const STAGE_BASE_CLASS =
  'relative mb-6 flex h-52 items-center justify-center overflow-hidden rounded-md bg-gradient-to-br from-white via-[#f2f3f5] to-white px-5 dark:from-[#1f1f23] dark:via-[#151518] dark:to-[#1f1f23]';

function LayeredGlassIcon({ icon, size = 'md' }: { icon: string; size?: 'sm' | 'md' }): JSX.Element {
  const isSmall = size === 'sm';
  return (
    <div className={`relative shrink-0 ${isSmall ? 'h-9 w-9' : 'h-11 w-11'}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 bg-purple-700 dark:bg-purple-500 ${
          isSmall ? 'h-7 w-7 rounded-md' : 'h-9 w-9 rounded-lg'
        }`}
      />
      <span
        className={`relative z-10 flex items-center justify-center bg-gradient-to-br from-purple-100/80 via-purple-300/55 to-purple-500/50 shadow-[0_6px_16px_rgba(137,44,160,0.16)] backdrop-blur-[6px] dark:from-white/20 dark:via-purple-300/25 dark:to-purple-700/40 dark:shadow-[0_8px_20px_rgba(0,0,0,0.35)] ${
          isSmall ? 'h-8 w-8 rounded-md' : 'h-10 w-10 rounded-lg'
        }`}>
        <Icon
          icon={icon}
          className={`text-white drop-shadow-[0_1px_2px_rgba(95,36,107,0.4)] ${isSmall ? 'h-4 w-4' : 'h-5 w-5'}`}
        />
      </span>
    </div>
  );
}

function CopyIconAction({ text }: { text: string }): JSX.Element {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied to clipboard' : 'Copy email address'}
      title={copied ? 'Copied!' : 'Copy email'}
      style={{ border: 'none', outline: 'none' }}
      className="inline-flex cursor-pointer items-center justify-center bg-transparent p-1 text-purple-700 transition duration-150 hover:text-purple-900 active:scale-90 dark:text-purple-300 dark:hover:text-white">
      <Icon
        icon={copied ? 'material-symbols:check-rounded' : 'material-symbols:content-copy-rounded'}
        className="h-4 w-4"
      />
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. SLIM TOP WAVE + CLEAN WHITE/DARK PAGE HEADER                            */
/* -------------------------------------------------------------------------- */
function SecurityPageHeader(): JSX.Element {
  const heroImageSrc = useBaseUrl(SECURITY_HEADER.heroImage.src);

  return (
    <>
      <div className="bg-gradient-to-r from-blue-500 to-purple-700 dark:from-blue-700 dark:to-purple-900 lg:pt-8">
        <WaveBorder className="-mb-1 block w-full" />
      </div>

      <section className="relative z-10 mx-auto -mt-6 max-w-6xl px-4 pb-8 pt-0 md:-mt-12 md:pb-12 lg:-mt-16">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Badge, Title, Subtitle & Actions */}
          <div className="text-left lg:col-span-7">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-purple-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
              <Icon icon="material-symbols:shield-lock-outline-rounded" className="text-base" />
              <span>{SECURITY_HEADER.badge}</span>
            </div>

            <h1 className="m-0 mb-4 p-0 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-5xl lg:leading-tight">
              {SECURITY_HEADER.title}
            </h1>

            <p className="m-0 max-w-2xl !text-base font-medium leading-relaxed text-gray-700 dark:text-gray-300 sm:!text-lg">
              {SECURITY_HEADER.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={SECURITY_HEADER.primaryCta.href}
                style={{ textDecoration: 'none', backgroundColor: '#892CA0', color: '#ffffff' }}
                className="inline-flex items-center gap-2 rounded-md bg-purple-700 px-5 py-2.5 font-display !text-sm font-bold !text-white !no-underline shadow-sm transition duration-150 hover:bg-purple-900 hover:!text-white hover:!opacity-100">
                <Icon icon="material-symbols:shield-lock-rounded" className="h-4 w-4 text-white" />
                <span>{SECURITY_HEADER.primaryCta.label}</span>
              </a>

              <a
                href={SECURITY_HEADER.secondaryCta.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none' }}
                className="inline-flex items-center gap-2 rounded-md border border-black/[0.1] bg-white px-5 py-2.5 font-display !text-sm font-bold !text-gray-900 !no-underline shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition duration-150 hover:border-purple-700/40 hover:!text-purple-700 hover:!opacity-100 dark:border-white/15 dark:bg-[#242328] dark:!text-white dark:hover:border-purple-300/40 dark:hover:!text-purple-300">
                <span>{SECURITY_HEADER.secondaryCta.label}</span>
                <Icon icon="material-symbols:arrow-outward-rounded" className="h-4 w-4 opacity-75" />
              </a>
            </div>
          </div>

          {/* Right Column: Podman Security Illustration */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <img
              src={heroImageSrc}
              alt={SECURITY_HEADER.heroImage.alt}
              className="w-full max-w-xs rounded-xl object-contain sm:max-w-sm lg:max-w-md"
            />
          </div>
        </div>
      </section>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* 2A. HORIZONTAL ISOLATION PIPELINE DIAGRAM (Frosted Glass + Purple Depth)   */
/* -------------------------------------------------------------------------- */
function IsolationArchitectureComparison(): JSX.Element {
  return (
    <section id="architecture" className="mx-auto my-12 max-w-6xl scroll-mt-24 px-4 lg:my-16">
      <header className="mb-10 text-center">
        <h2 className="m-0 p-0 font-bold text-gray-900 dark:text-gray-50">{ISOLATION_PIPELINE.title}</h2>
        <p className="mx-auto mb-0 mt-3 max-w-2xl !text-base leading-relaxed text-gray-700 dark:text-gray-100">
          {ISOLATION_PIPELINE.subtitle}
        </p>
      </header>

      <article className={`${CARD_BASE_CLASS} p-5 sm:p-7`}>
        <div className="relative mb-7 flex min-h-[16rem] items-center justify-center overflow-hidden rounded-md bg-gradient-to-br from-white via-[#f2f3f5] to-white px-4 py-8 dark:from-[#1f1f23] dark:via-[#151518] dark:to-[#1f1f23] lg:h-64 lg:px-8 lg:py-0">
          <div style={dotGridStyle} className="pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.92),transparent_70%)] dark:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05),transparent_70%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex w-full max-w-4xl flex-col items-center justify-center gap-6 lg:flex-row lg:gap-0">
            {/* STAGE 1 (Left): Unprivileged User Session */}
            <div className="relative w-60 shrink-0 lg:w-56">
              <div
                className="pointer-events-none absolute -bottom-2 -left-2 h-[84%] w-[84%] rounded-md bg-purple-700 shadow-lg transition-transform duration-500 ease-out group-hover:-translate-x-1 group-hover:translate-y-0.5 dark:bg-purple-700"
                aria-hidden="true"
              />
              <div className="relative z-10 overflow-hidden rounded-md bg-white/65 shadow-[0_14px_34px_rgba(0,0,0,0.09)] backdrop-blur-md transition-transform duration-500 ease-out group-hover:-translate-y-1 dark:bg-white/[0.1] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
                <div className="p-2.5">
                  <div className="space-y-2 rounded border border-black/[0.06] bg-white/80 p-2.5 font-mono dark:border-white/10 dark:bg-[#1b1b20]/85">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-900 dark:text-white">
                      <Icon
                        icon="material-symbols:terminal-rounded"
                        className="h-4 w-4 shrink-0 text-purple-700 dark:text-purple-300"
                      />
                      <span>podman run</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-300">
                      <span>uid 1000</span>
                      <span className="rounded bg-purple-100/80 px-1.5 py-0.5 font-semibold text-purple-900 dark:bg-white/10 dark:text-purple-100">
                        loginuid
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-white/45 px-3 py-2 font-mono backdrop-blur-sm dark:bg-white/[0.06]">
                  <span className="text-xs font-bold text-gray-900 dark:text-white">User Session</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-purple-900 shadow-sm dark:bg-white/10 dark:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-700 dark:bg-purple-300" aria-hidden="true" />
                    Direct
                  </span>
                </div>
              </div>
            </div>

            {/* CONNECTOR 1: Animated 3-Branch Fork/Exec S-Curves */}
            <svg
              viewBox="0 0 64 120"
              className="relative z-0 -mx-1 hidden h-[120px] w-16 shrink-0 overflow-visible lg:block"
              aria-hidden="true">
              <path
                d="M 0 60 C 28 60, 28 24, 64 24"
                fill="none"
                strokeWidth="1.8"
                className="stroke-purple-700/25 dark:stroke-purple-300/25"
              />
              <path
                d="M 0 60 L 64 60"
                fill="none"
                strokeWidth="1.8"
                className="stroke-purple-700/25 dark:stroke-purple-300/25"
              />
              <path
                d="M 0 60 C 28 60, 28 96, 64 96"
                fill="none"
                strokeWidth="1.8"
                className="stroke-purple-700/25 dark:stroke-purple-300/25"
              />
              <path
                d="M 0 60 C 28 60, 28 24, 64 24"
                fill="none"
                strokeWidth="2.2"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100"
                className="stroke-purple-700 transition-[stroke-dashoffset] duration-700 ease-out [stroke-dashoffset:100] group-hover:[stroke-dashoffset:0] dark:stroke-purple-300"
              />
              <path
                d="M 0 60 L 64 60"
                fill="none"
                strokeWidth="2.2"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100"
                className="stroke-purple-700 transition-[stroke-dashoffset] delay-75 duration-700 ease-out [stroke-dashoffset:100] group-hover:[stroke-dashoffset:0] dark:stroke-purple-300"
              />
              <path
                d="M 0 60 C 28 60, 28 96, 64 96"
                fill="none"
                strokeWidth="2.2"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100"
                className="stroke-purple-700 transition-[stroke-dashoffset] delay-150 duration-700 ease-out [stroke-dashoffset:100] group-hover:[stroke-dashoffset:0] dark:stroke-purple-300"
              />
              <circle cx="2" cy="60" r="3" className="fill-purple-700 dark:fill-purple-300" />
            </svg>

            {/* STAGE 2 (Center): Frosted-Glass Rootless Isolation Sandbox */}
            <div className="relative w-64 shrink-0">
              <div
                className="pointer-events-none absolute -bottom-2 -right-2 h-[88%] w-[88%] rounded-md bg-purple-700 shadow-lg transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:translate-y-0.5 dark:bg-purple-700"
                aria-hidden="true"
              />
              <div className="relative z-10 overflow-hidden rounded-md bg-white/60 shadow-[0_14px_34px_rgba(0,0,0,0.09)] backdrop-blur-md transition-transform duration-500 ease-out group-hover:-translate-y-1 dark:bg-white/[0.1] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
                <div className="p-2.5">
                  <div className="space-y-1.5 rounded border border-dashed border-purple-700/35 bg-white/35 p-2 transition-colors duration-500 group-hover:border-purple-700/65 dark:border-white/20 dark:bg-white/[0.04] dark:group-hover:border-purple-300/60">
                    {ISOLATION_PIPELINE.sandboxPills.map(item => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-2 rounded bg-white/90 px-2.5 py-1 font-mono text-[11px] font-bold text-gray-900 shadow-sm ring-1 ring-black/[0.05] dark:bg-[#1b1b20]/90 dark:text-white dark:ring-white/10">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon
                            icon={item.icon}
                            className="h-3.5 w-3.5 shrink-0 text-purple-700 dark:text-purple-300"
                          />
                          <span>{item.label}</span>
                        </span>
                        <span className="text-[9px] font-semibold text-gray-500 dark:text-gray-300">{item.tag}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between bg-white/45 px-3 py-2 font-mono backdrop-blur-sm dark:bg-white/[0.06]">
                  <span className="text-xs font-bold text-purple-900 dark:text-white">UserNS Sandbox</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-purple-900 shadow-sm dark:bg-white/10 dark:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-700 dark:bg-purple-300" aria-hidden="true" />
                    Confined
                  </span>
                </div>
              </div>
            </div>

            {/* CONNECTOR 2: Kernel Boundary Gate */}
            <svg
              viewBox="0 0 64 120"
              className="relative z-0 -mx-1 hidden h-[120px] w-16 shrink-0 overflow-visible lg:block"
              aria-hidden="true">
              <line
                x1="32"
                y1="14"
                x2="32"
                y2="106"
                strokeWidth="1.5"
                strokeDasharray="3 4"
                className="stroke-purple-700/35 dark:stroke-purple-300/35"
              />
              <path
                d="M 0 60 L 64 60"
                fill="none"
                strokeWidth="1.8"
                className="stroke-purple-700/25 dark:stroke-purple-300/25"
              />
              <path
                d="M 0 60 L 64 60"
                fill="none"
                strokeWidth="2.2"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100"
                className="stroke-purple-700 transition-[stroke-dashoffset] delay-200 duration-700 ease-out [stroke-dashoffset:100] group-hover:[stroke-dashoffset:0] dark:stroke-purple-300"
              />
              <circle cx="32" cy="60" r="10" className="fill-purple-700" />
              <path
                d="M 29 60 L 31.2 62.2 L 35.5 57.8"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* STAGE 3 (Right): Protected Host Kernel */}
            <div className="relative w-60 shrink-0 lg:w-56">
              <div
                className="pointer-events-none absolute -bottom-2 -right-2 h-[84%] w-[84%] rounded-md bg-purple-700 shadow-lg transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:translate-y-0.5 dark:bg-purple-700"
                aria-hidden="true"
              />
              <div className="relative z-10 overflow-hidden rounded-md bg-white/65 shadow-[0_14px_34px_rgba(0,0,0,0.09)] backdrop-blur-md transition-transform duration-500 ease-out group-hover:-translate-y-1 dark:bg-white/[0.1] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
                <div className="p-2.5">
                  <div className="space-y-2 rounded border border-black/[0.06] bg-white/80 p-2.5 font-mono dark:border-white/10 dark:bg-[#1b1b20]/85">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-900 dark:text-white">
                      <Icon
                        icon="material-symbols:lock-outline-rounded"
                        className="h-4 w-4 shrink-0 text-purple-700 dark:text-purple-300"
                      />
                      <span>host uid 0</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-300">
                      <span>0 root sockets</span>
                      <span className="rounded bg-purple-700 px-1.5 py-0.5 font-bold text-white">Blocked</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-white/45 px-3 py-2 font-mono backdrop-blur-sm dark:bg-white/[0.06]">
                  <span className="text-xs font-bold text-gray-900 dark:text-white">Host Kernel</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-purple-900 shadow-sm dark:bg-white/10 dark:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-700 dark:bg-purple-300" aria-hidden="true" />
                    Protected
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="m-0 p-0 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            {ISOLATION_PIPELINE.cardTitle}
          </h3>
          <p className="mb-0 mt-2 max-w-4xl !text-sm leading-relaxed text-gray-700 dark:text-gray-100">
            {ISOLATION_PIPELINE.cardDescription}
          </p>
        </div>
      </article>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 2B. VISUAL STAGE CARDS (Frosted Glass + Brand Purple — WhyPodman Polish)   */
/* -------------------------------------------------------------------------- */
function SecurityCapabilitiesCards(): JSX.Element {
  return (
    <section className="mx-auto my-14 max-w-6xl px-4 lg:my-20">
      <header className="mb-10 text-center">
        <h2 className="m-0 p-0 font-bold text-gray-900 dark:text-gray-50">{CAPABILITIES_HEADER.title}</h2>
        <p className="mx-auto mb-0 mt-3 max-w-3xl !text-base leading-relaxed text-gray-700 dark:text-gray-100">
          {CAPABILITIES_HEADER.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* CARD 1: SELinux & Seccomp Confinement */}
        <article className={`${CARD_BASE_CLASS} p-5 sm:p-6`}>
          <div className={STAGE_BASE_CLASS}>
            <div style={dotGridStyle} className="pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(255,255,255,0.95),transparent_65%)] dark:bg-[radial-gradient(circle_at_75%_25%,rgba(255,255,255,0.06),transparent_65%)]"
              aria-hidden="true"
            />

            <div className="relative h-36 w-[256px] max-w-full">
              <div className="absolute left-0 top-1 flex h-24 w-40 flex-col justify-between rounded-md bg-purple-700 p-3.5 font-mono text-white shadow-lg transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-7 dark:bg-purple-700">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-100">SELinux MCS</span>
                <span className="text-xs font-extrabold tracking-tight text-white">svirt_container_t</span>
              </div>

              <div className="absolute bottom-1 right-0 z-10 flex h-24 w-44 flex-col justify-between rounded-md bg-white/60 p-3.5 font-mono shadow-[0_12px_32px_rgba(0,0,0,0.08)] backdrop-blur-md transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-7 dark:bg-white/[0.09] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                    Syscall Gate
                  </span>
                  <Icon
                    icon="material-symbols:shield-lock-outline-rounded"
                    className="h-4 w-4 text-purple-700 dark:text-purple-300"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-gray-900 dark:text-white">seccomp-bpf</span>
                  <span className="rounded-full bg-white/85 px-2 py-0.5 text-[9px] font-bold text-purple-900 dark:bg-white/10 dark:text-white">
                    Enforcing
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="m-0 p-0 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              SELinux &amp; Seccomp Filters
            </h3>
            <p className="mb-0 mt-2 !text-sm leading-relaxed text-gray-700 dark:text-gray-100">
              Automatic Multi-Category Security labels isolate container volumes while seccomp-bpf and{' '}
              <span className="font-mono text-xs font-semibold">--cap-drop=ALL</span> block dangerous kernel syscalls.
            </p>
          </div>
        </article>

        {/* CARD 2: Ephemeral Secrets & pasta Networking */}
        <article className={`${CARD_BASE_CLASS} p-5 sm:p-6`}>
          <div className={`${STAGE_BASE_CLASS} !items-end pt-6`}>
            <div style={dotGridStyle} className="pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

            <div className="relative z-10 flex w-full flex-col items-center">
              <div className="relative z-10 -mb-3 w-[80%] translate-y-3 rounded-t-md bg-purple-500 px-3.5 pb-4 pt-2 opacity-80 blur-[1.8px] transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-0 dark:bg-purple-500/80">
                <div className="flex items-center justify-between font-mono text-[10px] font-semibold text-white">
                  <span>pasta netns</span>
                  <span className="text-purple-100">0 host caps</span>
                </div>
              </div>

              <div className="relative z-10 -mb-2 w-[90%] translate-y-1.5 rounded-t-md bg-purple-700 px-3.5 pb-4 pt-2.5 opacity-95 shadow-sm blur-[1px] transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-0 dark:bg-purple-700">
                <div className="flex items-center justify-between font-mono text-[11px] font-bold text-white">
                  <span>--read-only</span>
                  <span className="text-[10px] font-semibold text-purple-100">immutable rootfs</span>
                </div>
              </div>

              <div className="relative z-20 -mb-2 w-full rounded-t-md bg-white/85 px-4 pb-5 pt-3.5 shadow-[0_-6px_24px_rgba(0,0,0,0.08)] backdrop-blur-md transition-transform duration-500 ease-out group-hover:-translate-y-1 dark:bg-[#27272a]/90 dark:shadow-none">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-gray-900 dark:text-white">podman secret</span>
                  <span className="rounded bg-purple-700 px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                    TMPFS 0400
                  </span>
                </div>
                <div className="font-mono text-[10px] font-semibold text-gray-500 dark:text-gray-300">
                  /run/secrets/tls_key · never in image layers
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="m-0 p-0 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Ephemeral Secrets &amp; Netns
            </h3>
            <p className="mb-0 mt-2 !text-sm leading-relaxed text-gray-700 dark:text-gray-100">
              Inject credentials via RAM-backed secret mounts rather than environment variables, paired with
              zero-capability <span className="font-mono text-xs font-semibold">pasta</span> rootless networking.
            </p>
          </div>
        </article>

        {/* CARD 3: Cryptographic Supply Chain Trust */}
        <article className={`${CARD_BASE_CLASS} p-5 sm:p-6`}>
          <div className={STAGE_BASE_CLASS}>
            <div style={dotGridStyle} className="pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(255,255,255,0.95),transparent_65%)] dark:bg-[radial-gradient(circle_at_25%_25%,rgba(255,255,255,0.06),transparent_65%)]"
              aria-hidden="true"
            />

            <div className="relative h-36 w-[262px] max-w-full font-mono">
              <div className="absolute left-0 top-1 w-48 rounded-md bg-purple-700 px-3.5 py-2.5 text-[10px] text-white shadow-lg transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-8 group-hover:translate-y-7 dark:bg-purple-700">
                <div className="flex items-center justify-between border-b border-white/20 pb-1.5 text-purple-100">
                  <span className="font-bold text-white">policy.json</span>
                  <span>trust</span>
                </div>
                <div className="mt-1.5 truncate font-semibold text-white">sigstoreSigned</div>
              </div>

              <div className="absolute bottom-1 right-0 z-10 w-52 rounded-md bg-white/65 p-3 shadow-[0_12px_32px_rgba(0,0,0,0.08)] backdrop-blur-md transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-6 group-hover:-translate-y-7 dark:bg-white/[0.09] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-bold text-gray-900 dark:text-white">sha256:9f86d0…</div>
                    <div className="mt-0.5 text-[9px] text-gray-500 dark:text-gray-300">Cosign · GPG · SHA-512</div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[9px] font-bold text-gray-900 dark:bg-white/10 dark:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-700 dark:bg-purple-300" aria-hidden="true" />
                    Signed
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="m-0 p-0 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Signed Supply Chain Trust
            </h3>
            <p className="mb-0 mt-2 !text-sm leading-relaxed text-gray-700 dark:text-gray-100">
              Enforce Sigstore keyless attestations, GPG signatures, and immutable content digests via{' '}
              <span className="font-mono text-xs font-semibold">policy.json</span> before unpacking layers.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. COORDINATED VULNERABILITY DISCLOSURE                                    */
/* -------------------------------------------------------------------------- */
function VulnerabilityDisclosureSection(): JSX.Element {
  const { preferred, fallback } = DISCLOSURE_SECTION;

  return (
    <section id="reporting" className="mx-auto my-20 max-w-6xl scroll-mt-24 px-4 lg:my-24">
      <header className="mb-10 text-center">
        <h2 className="m-0 p-0 font-bold text-gray-900 dark:text-gray-50">{DISCLOSURE_SECTION.title}</h2>
        <p className="mx-auto mb-0 mt-3 max-w-2xl !text-base leading-relaxed text-gray-700 dark:text-gray-100">
          {DISCLOSURE_SECTION.subtitle}
        </p>
      </header>

      <div className={`${CARD_BASE_CLASS} grid grid-cols-1 lg:grid-cols-12`}>
        {/* Left (7 cols): Interactive Full-Row Repository Directory */}
        <div className="border-b border-black/[0.07] p-6 dark:border-white/[0.08] sm:p-8 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-purple-700 dark:text-purple-300">
                {preferred.eyebrow}
              </div>
              <h3 className="m-0 mt-1 p-0 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                {preferred.title}
              </h3>
              <p className="m-0 mt-1 !text-sm text-gray-700 dark:text-gray-100">{preferred.subtitle}</p>
            </div>
            <Icon icon="simple-icons:github" className="mt-1 h-5 w-5 shrink-0 text-gray-900 dark:text-white" />
          </div>

          <div className="divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.07] dark:border-white/[0.07]">
            {ADVISORY_REPOS.map(repo => (
              <div key={repo.id} className="py-1 first:pt-1.5 last:pb-0">
                <a
                  href={repo.reportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'none' }}
                  className="group/row -mx-3 flex items-center justify-between gap-4 rounded-md px-3 py-2.5 !no-underline transition-colors duration-150 hover:bg-purple-100/45 hover:!opacity-100 dark:hover:bg-white/[0.04]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-display text-sm font-bold text-gray-900 transition-colors group-hover/row:text-purple-700 dark:text-white dark:group-hover/row:text-purple-300">
                        {repo.name}
                      </span>
                      <span className="hidden truncate font-mono text-[11px] text-gray-500 dark:text-gray-300 md:inline">
                        {repo.repo}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-300">{repo.scope}</div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold text-gray-500 transition-colors duration-150 group-hover/row:text-purple-700 dark:text-gray-300 dark:group-hover/row:text-purple-300">
                    <span>Report</span>
                    <Icon
                      icon="material-symbols:arrow-outward-rounded"
                      className="h-4 w-4 transition-transform duration-150 group-hover/row:-translate-y-0.5 group-hover/row:translate-x-0.5"
                    />
                  </span>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Right (5 cols): Subtle Whisper-Light Cool Gray Surface */}
        <div className="flex flex-col gap-6 bg-[#fafbfc] p-6 dark:bg-[#201f25] sm:p-8 lg:col-span-5">
          <div>
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-purple-700 dark:text-purple-300">
              {fallback.eyebrow}
            </div>
            <h3 className="m-0 mt-1 p-0 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              {fallback.title}
            </h3>
            <p className="m-0 mt-1 !text-sm text-gray-700 dark:text-gray-100">{fallback.subtitle}</p>

            {/* Clean Borderless, Backgroundless Email Row */}
            <div className="mt-5 flex items-center justify-between gap-2.5 py-1">
              <a
                href={`mailto:${fallback.email}`}
                style={{ textDecoration: 'none' }}
                className="group/mail flex min-w-0 items-center gap-2.5 !no-underline hover:!opacity-100">
                <LayeredGlassIcon icon="material-symbols:mail-lock-outline-rounded" size="sm" />
                <span className="truncate font-mono !text-xs font-bold !text-purple-700 transition-colors group-hover/mail:!text-purple-900 dark:!text-purple-300 dark:group-hover/mail:!text-white sm:!text-sm">
                  {fallback.email}
                </span>
              </a>

              <div className="flex shrink-0 items-center gap-1.5">
                <CopyIconAction text={fallback.email} />
                <a
                  href={`mailto:${fallback.email}`}
                  aria-label="Compose email to security list"
                  title="Compose email"
                  style={{ textDecoration: 'none' }}
                  className="inline-flex items-center justify-center p-1 !text-purple-700 !no-underline transition duration-150 hover:!text-purple-900 hover:!opacity-100 dark:!text-purple-300 dark:hover:!text-white">
                  <Icon icon="material-symbols:arrow-outward-rounded" className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="divide-y divide-black/[0.06] border-t border-black/[0.06] text-xs dark:divide-white/[0.07] dark:border-white/[0.07]">
            {fallback.facts.map(fact => (
              <div key={fact.label} className="flex items-center justify-between gap-3 py-3 last:pb-0">
                <span className="font-semibold text-gray-500 dark:text-gray-300">{fact.label}</span>
                {fact.href ? (
                  fact.internal ? (
                    <Link
                      to={fact.href}
                      style={{ textDecoration: 'none' }}
                      className="inline-flex items-center gap-1 !text-xs font-semibold !text-purple-700 !no-underline hover:underline dark:!text-purple-300">
                      <span>{fact.value}</span>
                      <Icon icon="material-symbols:arrow-outward-rounded" className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <a
                      href={fact.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: 'none' }}
                      className="inline-flex items-center gap-1 !text-xs font-semibold !text-purple-700 !no-underline hover:underline dark:!text-purple-300">
                      <span>{fact.value}</span>
                      <Icon icon="material-symbols:arrow-outward-rounded" className="h-3.5 w-3.5" />
                    </a>
                  )
                ) : (
                  <span className="font-medium text-gray-900 dark:text-white">{fact.value}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. ADVISORIES, POLICIES & GOVERNANCE                                       */
/* -------------------------------------------------------------------------- */
function PoliciesSection(): JSX.Element {
  return (
    <section id="advisories" className="mx-auto mb-24 mt-16 max-w-6xl scroll-mt-24 px-4 lg:mt-20">
      <header className="mb-10 text-center">
        <h2 className="m-0 p-0 font-bold text-gray-900 dark:text-gray-50">Policies &amp; advisories</h2>
        <p className="mx-auto mb-0 mt-3 max-w-2xl !text-base leading-relaxed text-gray-700 dark:text-gray-100">
          Official CVE disclosures, embargo rules, and governance policies across Podman Container Tools.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {POLICY_RESOURCES.map(item => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none' }}
            className={`${CARD_BASE_CLASS} p-6 !no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.14] hover:!opacity-100 hover:shadow-[0_8px_22px_rgba(0,0,0,0.07)] dark:hover:border-white/[0.15] dark:hover:shadow-[0_8px_26px_rgba(0,0,0,0.45)]`}>
            <div>
              <div className="mb-3.5 flex items-center gap-3.5">
                <LayeredGlassIcon icon={item.icon} />
                <h3 className="m-0 p-0 text-lg font-bold leading-snug tracking-tight text-gray-900 transition-colors duration-150 group-hover:text-purple-700 dark:text-white dark:group-hover:text-purple-300">
                  {item.title}
                </h3>
              </div>

              <p className="m-0 !text-sm leading-relaxed text-gray-700 dark:text-gray-100">{item.description}</p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
              <span className="font-display text-xs font-bold text-purple-700 dark:text-purple-300">{item.cta}</span>
              <Icon
                icon="material-symbols:arrow-outward-rounded"
                className="h-4 w-4 text-purple-700 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-purple-300"
              />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function SecurityPage(): JSX.Element {
  return (
    <Layout
      title="Podman Security"
      description="Podman security architecture, rootless and daemonless container isolation, verified supply chain, and private vulnerability disclosure.">
      <main className="min-h-screen bg-white dark:bg-gray-900">
        <SecurityPageHeader />
        <IsolationArchitectureComparison />
        <SecurityCapabilitiesCards />
        <VulnerabilityDisclosureSection />
        <PoliciesSection />
      </main>
    </Layout>
  );
}

export default SecurityPage;
