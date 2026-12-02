import React, { useState, useEffect, useRef } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { Icon } from '@iconify/react';
import WaveBorder from '@site/src/components/shapes/WaveBorder';
import { LATEST_VERSION, LATEST_DESKTOP_VERSION } from '@site/static/data/global';

/* ------------------------------------------------------------------ */
/*  Data                                                                */
/* ------------------------------------------------------------------ */
interface LinuxDistro {
  id: string;
  name: string;
  icon: string;
  pkgMgr: string;
  command: string;
  note: string;
}

const linuxDistros: LinuxDistro[] = [
  {
    id: 'fedora',
    name: 'Fedora / RHEL',
    icon: 'simple-icons:fedora',
    pkgMgr: 'dnf',
    command: 'sudo dnf install -y podman',
    note: 'Fedora 38+, RHEL 8/9, CentOS Stream, AlmaLinux, Rocky Linux.',
  },
  {
    id: 'ubuntu',
    name: 'Ubuntu / Debian',
    icon: 'simple-icons:ubuntu',
    pkgMgr: 'apt',
    command: 'sudo apt update && sudo apt install -y podman',
    note: 'Ubuntu 22.04 LTS+, Debian 11/12 (Bullseye/Bookworm).',
  },
  {
    id: 'arch',
    name: 'Arch Linux',
    icon: 'simple-icons:archlinux',
    pkgMgr: 'pacman',
    command: 'sudo pacman -S --noconfirm podman',
    note: 'Always rolling latest stable release from official extra repo.',
  },
  {
    id: 'opensuse',
    name: 'openSUSE',
    icon: 'simple-icons:opensuse',
    pkgMgr: 'zypper',
    command: 'sudo zypper install -y podman',
    note: 'openSUSE Tumbleweed and Leap 15.5+.',
  },
];

interface DownloadResource {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly description: string;
  readonly cta: string;
  readonly href: string;
  readonly internal?: boolean;
}

const DOWNLOAD_RESOURCES: readonly DownloadResource[] = [
  {
    id: 'releases',
    icon: 'simple-icons:github',
    title: 'GitHub Releases',
    description: 'Access historical releases, changelogs, checksums, and binary archives directly on GitHub.',
    cta: 'Browse all releases',
    href: 'https://github.com/containers/podman/releases',
  },
  {
    id: 'troubleshooting',
    icon: 'material-symbols:help-outline-rounded',
    title: 'Troubleshooting Guide',
    description: 'Solutions for common setup questions, rootless user namespaces, WSL 2, and socket configuration.',
    cta: 'Read troubleshooting guide',
    href: 'https://github.com/containers/podman/blob/main/troubleshooting.md',
  },
  {
    id: 'advanced-install',
    icon: 'material-symbols:build-circle-outline-rounded',
    title: 'Additional Install Options',
    description: 'Instructions for development builds, building from source, and distribution-specific packages.',
    cta: 'View installation docs',
    href: '/docs/installation',
    internal: true,
  },
];

const SURFACE_CARD_CLASS =
  'overflow-hidden rounded-md border border-black/[0.08] bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.05)] dark:border-white/[0.08] dark:bg-[#242328] dark:shadow-[0_2px_10px_rgba(0,0,0,0.22)]';

const CARD_BASE_CLASS = `group flex flex-col justify-between ${SURFACE_CARD_CLASS}`;

/* ------------------------------------------------------------------ */
/*  Layered Glass Icon & Clean Windows / Resources Primitives          */
/* ------------------------------------------------------------------ */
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

function CopyIconAction({ text, label = 'Copy command' }: { text: string; label?: string }): JSX.Element {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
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
      aria-label={copied ? 'Copied to clipboard' : label}
      title={copied ? 'Copied!' : label}
      style={{ border: 'none', outline: 'none' }}
      className="inline-flex shrink-0 cursor-pointer items-center justify-center bg-transparent p-1 text-gray-500 transition duration-150 hover:text-gray-900 active:scale-90 dark:text-gray-300 dark:hover:text-white">
      <Icon
        icon={copied ? 'material-symbols:check-rounded' : 'material-symbols:content-copy-rounded'}
        className="h-4 w-4"
      />
    </button>
  );
}

function CommandRow({
  command,
  label,
  subtle = false,
}: {
  command: string;
  label?: string;
  subtle?: boolean;
}): JSX.Element {
  return (
    <div
      className={`rounded-md border border-black/[0.08] px-4 py-3 dark:border-white/[0.08] dark:bg-[#19181d] ${
        subtle ? 'bg-[#fafbfc]' : 'bg-white'
      }`}>
      {label && (
        <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-300">
          {label}
        </div>
      )}
      <div className="flex items-center justify-between gap-2.5">
        <div className="no-scrollbar overflow-x-auto whitespace-nowrap font-mono text-xs font-semibold text-gray-900 dark:text-white">
          <span className="mr-2 select-none font-bold text-purple-700 dark:text-purple-300">$</span>
          <span>{command}</span>
        </div>
        <CopyIconAction text={command} />
      </div>
    </div>
  );
}

function InstallerRow({
  href,
  title,
  sub,
  primary = false,
}: {
  href: string;
  title: string;
  sub: string;
  primary?: boolean;
}): JSX.Element {
  if (primary) {
    return (
      <a
        href={href}
        style={{ textDecoration: 'none', backgroundColor: '#892CA0', color: '#ffffff' }}
        className="group/dl flex w-full items-center justify-between gap-4 rounded-md bg-purple-700 px-5 py-4 !text-white !no-underline shadow-sm transition duration-150 hover:bg-purple-900 hover:!text-white hover:!opacity-100">
        <div className="flex items-center gap-3.5">
          <Icon icon="material-symbols:download-rounded" className="h-5 w-5 shrink-0 text-white" />
          <div className="text-left">
            <div className="font-display text-sm font-bold leading-snug !text-white sm:text-base">{title}</div>
            <div className="mt-0.5 font-mono text-xs text-purple-100">{sub}</div>
          </div>
        </div>
        <Icon
          icon="material-symbols:arrow-outward-rounded"
          className="h-4 w-4 shrink-0 text-white transition-transform duration-150 group-hover/dl:-translate-y-0.5 group-hover/dl:translate-x-0.5"
        />
      </a>
    );
  }

  return (
    <a
      href={href}
      style={{ textDecoration: 'none' }}
      className="group/dl flex w-full items-center justify-between gap-4 rounded-md border border-black/[0.1] bg-white px-5 py-4 !no-underline shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition duration-150 hover:border-black/[0.18] hover:bg-[#fafbfc] hover:!opacity-100 dark:border-white/[0.12] dark:bg-[#1d1c22] dark:hover:border-white/20 dark:hover:bg-white/[0.04]">
      <div className="flex items-center gap-3.5">
        <Icon
          icon="material-symbols:download-rounded"
          className="h-5 w-5 shrink-0 text-purple-700 dark:text-purple-300"
        />
        <div className="text-left">
          <div className="font-display text-sm font-bold leading-snug text-gray-900 group-hover/dl:text-purple-700 dark:text-white dark:group-hover/dl:text-purple-300 sm:text-base">
            {title}
          </div>
          <div className="mt-0.5 font-mono text-xs text-gray-500 dark:text-gray-300">{sub}</div>
        </div>
      </div>
      <Icon
        icon="material-symbols:arrow-outward-rounded"
        className="h-4 w-4 shrink-0 text-gray-500 transition-transform duration-150 group-hover/dl:-translate-y-0.5 group-hover/dl:translate-x-0.5 group-hover/dl:text-purple-700 dark:text-gray-300 dark:group-hover/dl:text-purple-300"
      />
    </a>
  );
}

/* ------------------------------------------------------------------ */
/*  Linux Distro Workspace (Zero-Tab 2x2 Command Grid)                 */
/* ------------------------------------------------------------------ */
function LinuxDistroWorkspace({ distros }: { distros: LinuxDistro[] }): JSX.Element {
  return (
    <div className={`${SURFACE_CARD_CLASS} p-6 sm:p-8`}>
      {/* 1. Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-black/[0.07] pb-6 dark:border-white/[0.08] sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5 sm:items-center">
          <LayeredGlassIcon icon="fa-brands:linux" />
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-purple-700 dark:text-purple-300">
              Official Repositories
            </div>
            <h3 className="m-0 p-0 text-lg font-bold tracking-tight text-gray-900 dark:text-white sm:text-xl">
              Linux Package Managers
            </h3>
            <p className="m-0 mt-1 !text-sm font-normal leading-relaxed text-gray-500 dark:text-gray-300">
              Install Podman directly from your distribution&apos;s official package repository.
            </p>
          </div>
        </div>

        <Link
          to="/docs/installation#installing-on-linux"
          style={{ textDecoration: 'none' }}
          className="group/link inline-flex shrink-0 items-center gap-1.5 font-display text-xs font-bold text-purple-700 !no-underline transition-colors duration-150 hover:text-purple-900 hover:!opacity-100 dark:text-purple-300 dark:hover:text-white">
          <span>View all distributions</span>
          <Icon
            icon="material-symbols:arrow-outward-rounded"
            className="h-4 w-4 transition-transform duration-150 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
          />
        </Link>
      </div>

      {/* 2. 2x2 Distribution Command Grid (Hairline crosshair only, no subcontainers) */}
      <div className="grid grid-cols-1 md:grid-cols-2">
        {distros.map((d, index) => {
          const isLeftCol = index % 2 === 0;
          const borderClasses = [
            isLeftCol
              ? 'md:border-r md:border-black/[0.07] md:pr-7 dark:md:border-white/[0.08] lg:pr-8'
              : 'md:pl-7 lg:pl-8',
            index < 2 ? 'border-b border-black/[0.07] dark:border-white/[0.08]' : '',
            index === 2 ? 'border-b border-black/[0.07] dark:border-white/[0.08] md:border-b-0' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div key={d.id} className={`py-4 md:py-5 ${borderClasses}`}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon icon={d.icon} className="h-4 w-4 shrink-0 text-purple-700 dark:text-purple-300" />
                  <span className="font-display text-xs font-bold text-gray-900 dark:text-white">{d.name}</span>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-300">
                  {d.pkgMgr}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2.5">
                <div className="no-scrollbar overflow-x-auto whitespace-nowrap font-mono text-xs font-semibold text-gray-900 dark:text-white">
                  <span className="mr-2 select-none font-bold text-purple-700 dark:text-purple-300">$</span>
                  <span>{d.command}</span>
                </div>
                <CopyIconAction text={d.command} label={`Copy ${d.name} install command`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Verify & Getting Started Footer */}
      <div className="border-t border-black/[0.07] pt-4 dark:border-white/[0.08]">
        <div className="flex flex-col items-start justify-between gap-3 text-xs lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <Icon
              icon="material-symbols:check-circle-outline-rounded"
              className="h-4 w-4 shrink-0 text-purple-700 dark:text-purple-300"
            />
            <span className="font-semibold text-gray-900 dark:text-white">Verify installation:</span>
            <span className="font-mono text-xs font-semibold text-gray-900 dark:text-white">
              <span className="mr-1.5 select-none font-bold text-purple-700 dark:text-purple-300">$</span>
              podman --version &amp;&amp; podman run --rm hello-world
            </span>
            <CopyIconAction text="podman --version && podman run --rm hello-world" label="Copy verification command" />
          </div>

          <a
            href="https://docs.podman.io/en/latest/Introduction.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none' }}
            className="group/link inline-flex shrink-0 items-center gap-1 font-display text-xs font-bold text-purple-700 !no-underline transition-colors duration-150 hover:text-purple-900 hover:!opacity-100 dark:text-purple-300 dark:hover:text-white">
            <span>Read Getting Started</span>
            <Icon
              icon="material-symbols:arrow-outward-rounded"
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                                */
/* ------------------------------------------------------------------ */
type OS = 'windows' | 'mac' | 'linux';

const OS_OPTIONS: { id: OS; label: string; icon: string }[] = [
  { id: 'windows', label: 'Windows', icon: 'fa-brands:windows' },
  { id: 'mac', label: 'macOS', icon: 'fa-brands:apple' },
  { id: 'linux', label: 'Linux', icon: 'fa-brands:linux' },
];

const detectOperatingSystem = (): OS => {
  if (typeof window === 'undefined') return 'linux';
  const userAgent = window.navigator.userAgent.toLowerCase();
  if (userAgent.includes('win')) return 'windows';
  if (userAgent.includes('mac') || userAgent.includes('darwin')) return 'mac';
  if (userAgent.includes('linux') || userAgent.includes('x11')) return 'linux';
  return 'linux';
};

export default function DownloadsPage(): JSX.Element {
  const [os, setOs] = useState<OS>('linux');
  const switcherRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<OS, HTMLButtonElement | null>>({
    windows: null,
    mac: null,
    linux: null,
  });
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    const detected = detectOperatingSystem();
    setOs(detected);
  }, []);

  useEffect(() => {
    const updatePill = () => {
      const activeBtn = tabRefs.current[os];
      if (activeBtn) {
        setPillStyle({
          left: activeBtn.offsetLeft,
          width: activeBtn.offsetWidth,
          ready: true,
        });
      }
    };

    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [os]);

  return (
    <Layout
      title="Download Podman"
      description="Download Podman CLI for Windows, macOS, and Linux. Free, open-source, daemonless container engine.">
      <style>{`
        @keyframes downloadsOsFadeIn {
          from {
            opacity: 0;
            transform: translate3d(0, 6px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        .downloads-os-transition {
          animation: downloadsOsFadeIn 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .downloads-os-transition {
            animation: none;
          }
        }
      `}</style>

      {/* ============================================================
          SLIM TOP WAVE + LEFT-ALIGNED PAGE HEADER (OUTSIDE GRADIENT)
      ============================================================ */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-700 dark:from-blue-700 dark:to-purple-900 lg:pt-8">
        <WaveBorder className="-mb-1 block w-full" />
      </div>

      <section className="relative z-10 bg-white pt-2 dark:bg-gray-900 md:-mt-8 lg:-mt-12">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-black/[0.07] pb-10 text-left dark:border-white/[0.08] sm:pb-12">
            <h1 className="m-0 mb-4 p-0 text-left text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
              Download Podman
            </h1>
            <p className="m-0 max-w-2xl text-left !text-base font-normal leading-relaxed text-gray-700 dark:text-gray-100 sm:!text-lg">
              The daemonless, open-source container engine. Develop, manage, and run OCI containers and pods without a
              background daemon and without root privileges.
            </p>
          </div>
        </div>
      </section>

      {/* ============================================================
          INSTALL PANEL (OS Header + Sliding OS Switcher + OS Card)
      ============================================================ */}
      <section className="bg-white pb-12 pt-12 dark:bg-gray-900 sm:pb-14 sm:pt-16">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* OS Header + Sliding OS Switcher */}
          <div className="mb-9 flex flex-col items-start justify-between gap-6 sm:mb-11 lg:flex-row lg:items-end">
            <div key={`os-header-${os}`} className="downloads-os-transition text-left">
              <h2 className="m-0 p-0 text-left text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-[26px] sm:leading-snug">
                {os === 'windows' && 'Podman for Windows'}
                {os === 'mac' && 'Podman for macOS'}
                {os === 'linux' && 'Podman for Linux'}
              </h2>
              <p className="m-0 mt-2.5 max-w-xl text-left !text-sm font-normal leading-relaxed text-gray-500 dark:text-gray-300 sm:!text-[15px]">
                {os === 'windows' &&
                  'Official standalone MSI installers for 64-bit and ARM64, or silent install via package manager.'}
                {os === 'mac' &&
                  'ARM64 PKG installer for Apple Silicon (M1/M2/M3/M4), or one-command setup via Homebrew.'}
                {os === 'linux' &&
                  'Natively available, tested, and maintained across all major Linux distribution repositories.'}
              </p>
            </div>

            {/* OS Selector with Smooth Sliding Indicator */}
            <div
              ref={switcherRef}
              role="tablist"
              aria-label="Select operating system"
              className="relative inline-flex w-fit shrink-0 rounded-lg border border-black/[0.08] bg-white p-1 shadow-[0_1px_3px_0_rgba(0,0,0,0.05)] dark:border-white/[0.1] dark:bg-[#242328]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 top-1 rounded-md bg-purple-700 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  backgroundColor: '#892CA0',
                  left: `${pillStyle.left}px`,
                  width: `${pillStyle.width}px`,
                  opacity: pillStyle.ready ? 1 : 0,
                }}
              />
              {OS_OPTIONS.map(({ id, label, icon }) => {
                const isActive = os === id;
                const fallbackActive = isActive && !pillStyle.ready;
                return (
                  <button
                    key={id}
                    ref={el => {
                      tabRefs.current[id] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setOs(id)}
                    style={
                      fallbackActive
                        ? {
                            backgroundColor: '#892CA0',
                            color: '#ffffff',
                            border: 'none',
                            outline: 'none',
                            textDecoration: 'none',
                          }
                        : {
                            backgroundColor: 'transparent',
                            color: isActive ? '#ffffff' : undefined,
                            border: 'none',
                            outline: 'none',
                            textDecoration: 'none',
                          }
                    }
                    className={`relative z-10 flex cursor-pointer items-center gap-2.5 rounded-md px-4 py-2 text-sm font-bold !no-underline transition-colors duration-200 sm:px-5 sm:py-2.5 ${
                      isActive
                        ? '!text-white'
                        : 'text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
                    }`}>
                    <Icon
                      icon={icon}
                      className={`text-lg transition-colors duration-200 sm:text-xl ${
                        isActive ? 'text-white' : 'text-gray-500 dark:text-gray-300'
                      }`}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div key={`os-panel-${os}`} className="downloads-os-transition">
            {/* ==========================================================
              WINDOWS: Split Card
          ========================================================== */}
            {os === 'windows' && (
              <div className={`${SURFACE_CARD_CLASS} grid grid-cols-1 lg:grid-cols-12`}>
                {/* Left (7 cols): Standalone MSI Installers */}
                <div className="border-b border-black/[0.07] p-6 dark:border-white/[0.08] sm:p-8 lg:col-span-7 lg:border-b-0 lg:border-r">
                  <div className="mb-5 flex items-center gap-3.5">
                    <LayeredGlassIcon icon="fa-brands:windows" />
                    <div>
                      <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-purple-700 dark:text-purple-300">
                        Official Installers
                      </div>
                      <h3 className="m-0 p-0 text-lg font-bold tracking-tight text-gray-900 dark:text-white sm:text-xl">
                        Windows MSI Packages
                      </h3>
                    </div>
                  </div>

                  <p className="m-0 mb-5 !text-sm font-normal leading-relaxed text-gray-500 dark:text-gray-300">
                    Standalone graphical installers for Windows 10/11 with automated WSL 2 and Hyper-V machine support.
                  </p>

                  <div className="space-y-3">
                    <InstallerRow
                      href={`https://github.com/podman-container-tools/podman/releases/download/v${LATEST_VERSION}/podman-installer-windows-amd64.msi`}
                      primary
                      title="Windows x64 Installer"
                      sub={`v${LATEST_VERSION} · .msi · 64-bit Intel / AMD`}
                    />
                    <InstallerRow
                      href={`https://github.com/podman-container-tools/podman/releases/download/v${LATEST_VERSION}/podman-installer-windows-arm64.msi`}
                      title="Windows ARM64 Installer"
                      sub={`v${LATEST_VERSION} · .msi · ARM64 PCs`}
                    />
                  </div>
                </div>

                {/* Right (5 cols): CLI Package Managers */}
                <div className="flex flex-col justify-between gap-6 bg-[#fafbfc] p-6 dark:bg-[#201f25] sm:p-8 lg:col-span-5">
                  <div>
                    <div className="mb-5 flex items-center gap-3">
                      <LayeredGlassIcon icon="material-symbols:terminal-rounded" size="sm" />
                      <div>
                        <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-purple-700 dark:text-purple-300">
                          Command Line
                        </div>
                        <h3 className="m-0 p-0 text-lg font-bold tracking-tight text-gray-900 dark:text-white sm:text-xl">
                          Package Managers
                        </h3>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <CommandRow command="winget install podman" label="WinGet" />
                      <CommandRow command="choco install podman" label="Chocolatey" />
                    </div>
                  </div>

                  <div className="border-t border-black/[0.06] pt-5 dark:border-white/[0.07]">
                    <CommandRow
                      command="podman machine init && podman machine start"
                      label="Initialize VM after install"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ==========================================================
              MACOS: Original Stacked Layout with Enhanced Visuals
          ========================================================== */}
            {os === 'mac' && (
              <div className="mx-auto max-w-3xl">
                <div className={`${SURFACE_CARD_CLASS} p-6 sm:p-8`}>
                  {/* Top Header Row */}
                  <div className="flex flex-col justify-between gap-4 border-b border-black/[0.07] pb-6 dark:border-white/[0.08] sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3.5 sm:items-center">
                      <LayeredGlassIcon icon="fa-brands:apple" />
                      <div>
                        <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-purple-700 dark:text-purple-300">
                          Official macOS Package
                        </div>
                        <h3 className="m-0 p-0 text-lg font-bold tracking-tight text-gray-900 dark:text-white sm:text-xl">
                          ARM64 PKG Installer
                        </h3>
                        <p className="m-0 mt-1 !text-sm font-normal leading-relaxed text-gray-500 dark:text-gray-300">
                          Official graphical installer package (.pkg) for Apple Silicon (M1/M2/M3/M4) Macs.
                        </p>
                      </div>
                    </div>

                    <span className="w-fit shrink-0 rounded-full border border-purple-300/50 bg-purple-100/70 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-purple-900 dark:border-purple-500/30 dark:bg-purple-900/40 dark:text-purple-100">
                      Recommended Method
                    </span>
                  </div>

                  {/* Main Download Button */}
                  <div className="mt-6">
                    <InstallerRow
                      href={`https://github.com/podman-container-tools/podman/releases/download/v${LATEST_VERSION}/podman-installer-macos-arm64.pkg`}
                      primary
                      title="Download macOS ARM64 PKG Installer"
                      sub={`v${LATEST_VERSION} · ARM64 PKG (.pkg)`}
                    />
                  </div>

                  {/* Next Step Command */}
                  <div className="mt-4">
                    <CommandRow
                      command="podman machine init && podman machine start"
                      label="Next step after installation"
                      subtle
                    />
                  </div>

                  {/* Homebrew Note */}
                  <div className="mt-6 border-t border-black/[0.07] pt-4 dark:border-white/[0.08]">
                    <div className="flex flex-col items-start justify-between gap-2 text-xs sm:flex-row sm:items-center">
                      <div className="flex flex-wrap items-center gap-2">
                        <Icon
                          icon="material-symbols:info-outline-rounded"
                          className="h-4 w-4 shrink-0 text-gray-500 dark:text-gray-300"
                        />
                        <span className="text-gray-700 dark:text-gray-100">
                          <strong className="font-semibold text-gray-900 dark:text-white">
                            Alternative option (Not recommended):
                          </strong>{' '}
                          Homebrew formula
                        </span>
                        <span className="rounded border border-black/[0.08] bg-[#fafbfc] px-2 py-0.5 font-mono text-xs font-semibold text-gray-900 dark:border-white/[0.1] dark:bg-[#19181d] dark:text-white">
                          brew install podman
                        </span>
                      </div>
                      <CopyIconAction text="brew install podman" label="Copy Homebrew command" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==========================================================
              LINUX: Zero-Tab 2x2 Command Grid
          ========================================================== */}
            {os === 'linux' && <LinuxDistroWorkspace distros={linuxDistros} />}
          </div>
        </div>
      </section>

      {/* ============================================================
          PODMAN DESKTOP CALLOUT
      ============================================================ */}
      <section className="bg-white pb-12 pt-2 dark:bg-gray-900 sm:pb-16 sm:pt-4">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div
            className={`${SURFACE_CARD_CLASS} flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8`}>
            <div className="flex items-start gap-4 sm:items-center">
              <LayeredGlassIcon icon="material-symbols:desktop-windows-outline-rounded" />
              <div className="max-w-xl">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-purple-700 dark:text-purple-300">
                  Podman Desktop GUI &bull; v{LATEST_DESKTOP_VERSION}
                </div>
                <h3 className="m-0 mt-0.5 p-0 text-lg font-bold tracking-tight text-gray-900 dark:text-white sm:text-xl">
                  Looking for a Graphical Interface?
                </h3>
                <p className="m-0 mt-1 !text-sm font-normal leading-relaxed text-gray-500 dark:text-gray-300">
                  Manage containers, inspect logs, build images, and run Kubernetes effortlessly with the official
                  Podman Desktop app.
                </p>
              </div>
            </div>

            <a
              href="https://podman-desktop.io/downloads"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none', backgroundColor: '#892CA0', color: '#ffffff' }}
              className="group/cta inline-flex shrink-0 items-center gap-2 rounded-md bg-purple-700 px-5 py-3 font-display !text-sm font-bold !text-white !no-underline shadow-sm transition duration-150 hover:bg-purple-900 hover:!text-white hover:!opacity-100">
              <span className="!text-white">Get Podman Desktop</span>
              <Icon
                icon="material-symbols:arrow-outward-rounded"
                className="h-4 w-4 text-white transition-transform duration-150 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5"
              />
            </a>
          </div>
        </div>
      </section>

      {/* ============================================================
          RELEASES & DOCUMENTATION (Kept Enhanced 3-Card Section — Image 1)
      ============================================================ */}
      <section className="mx-auto mb-24 mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="mb-10 text-center">
          <h2 className="m-0 p-0 text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50 sm:text-[26px] sm:leading-snug">
            Releases &amp; documentation
          </h2>
          <p className="mx-auto mb-0 mt-2 max-w-2xl !text-sm font-normal leading-relaxed text-gray-500 dark:text-gray-300 sm:!text-[15px]">
            Official release archives, troubleshooting guides, and advanced installation instructions.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {DOWNLOAD_RESOURCES.map(item => {
            const cardClasses = `${CARD_BASE_CLASS} p-6 !no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.14] hover:!opacity-100 hover:shadow-[0_8px_22px_rgba(0,0,0,0.07)] dark:hover:border-white/[0.15] dark:hover:shadow-[0_8px_26px_rgba(0,0,0,0.45)]`;

            const content = (
              <>
                <div>
                  <div className="mb-3.5 flex items-center gap-3.5">
                    <LayeredGlassIcon icon={item.icon} />
                    <h3 className="m-0 p-0 text-lg font-bold leading-snug tracking-tight text-gray-900 transition-colors duration-150 group-hover:text-purple-700 dark:text-white dark:group-hover:text-purple-300">
                      {item.title}
                    </h3>
                  </div>

                  <p className="m-0 !text-sm font-normal leading-relaxed text-gray-500 dark:text-gray-300">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                  <span className="font-display text-xs font-bold text-purple-700 dark:text-purple-300">
                    {item.cta}
                  </span>
                  <Icon
                    icon="material-symbols:arrow-outward-rounded"
                    className="h-4 w-4 text-purple-700 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-purple-300"
                  />
                </div>
              </>
            );

            return item.internal ? (
              <Link key={item.id} to={item.href} style={{ textDecoration: 'none' }} className={cardClasses}>
                {content}
              </Link>
            ) : (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none' }}
                className={cardClasses}>
                {content}
              </a>
            );
          })}
        </div>
      </section>
    </Layout>
  );
}
