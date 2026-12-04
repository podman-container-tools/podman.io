export interface SandboxPill {
  readonly label: string;
  readonly tag: string;
  readonly icon: string;
}

export interface AdvisoryRepo {
  readonly id: string;
  readonly name: string;
  readonly repo: string;
  readonly scope: string;
  readonly reportUrl: string;
}

export interface DisclosureFact {
  readonly label: string;
  readonly value: string;
  readonly href?: string;
  readonly internal?: boolean;
}

export interface PolicyResource {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly description: string;
  readonly cta: string;
  readonly href: string;
}

export const SECURITY_HEADER = {
  badge: 'Security & Trust',
  title: 'Podman Security',
  subtitle:
    'Daemonless, rootless, and isolated at the Linux kernel boundary—backed by open CNCF governance and private coordinated vulnerability disclosure.',
  heroImage: {
    src: 'images/raw/Podman%20security.png',
    alt: 'Podman seal holding a security shield alongside verified container terminals',
  },
  primaryCta: {
    label: 'Report a Vulnerability',
    href: '#reporting',
  },
  secondaryCta: {
    label: 'Security Advisories',
    href: 'https://github.com/podman-container-tools/podman/security/advisories',
  },
} as const;

export const ISOLATION_PIPELINE = {
  title: 'How Podman isolates your host',
  subtitle:
    'By removing the central root daemon, Podman eliminates privileged socket exposure and confines every container to an unprivileged user slice.',
  sandboxPills: [
    { label: 'uid 0 → 100000', tag: 'userns', icon: 'material-symbols:person-shield-outline-rounded' },
    { label: 'crun · fork/exec', tag: 'no daemon', icon: 'material-symbols:deployed-code-outline' },
    { label: 'cap-drop=ALL', tag: 'isolated', icon: 'material-symbols:shield-lock-outline-rounded' },
  ] as readonly SandboxPill[],
  cardTitle: 'Rootless & Daemonless End-to-End',
  cardDescription:
    'Containers fork directly from your unprivileged user session into isolated /etc/subuid slices with crun—eliminating persistent root sockets, preserving Linux audit loginuid attribution, and keeping host root unreachable.',
} as const;

export const CAPABILITIES_HEADER = {
  title: 'Kernel confinement & supply chain trust',
  subtitle:
    'Beyond rootless execution, Podman layers mandatory access controls, in-memory secret mounts, and cryptographic image verification.',
} as const;

export const ADVISORY_REPOS: readonly AdvisoryRepo[] = [
  {
    id: 'podman',
    name: 'Podman Engine',
    repo: 'podman-container-tools/podman',
    scope: 'CLI, libpod, REST API, Quadlet & machine',
    reportUrl: 'https://github.com/podman-container-tools/podman/security/advisories/new',
  },
  {
    id: 'buildah',
    name: 'Buildah',
    repo: 'containers/buildah',
    scope: 'OCI container image builds',
    reportUrl: 'https://github.com/containers/buildah/security/advisories/new',
  },
  {
    id: 'skopeo',
    name: 'Skopeo',
    repo: 'containers/skopeo',
    scope: 'Image inspection, signing & transfer',
    reportUrl: 'https://github.com/containers/skopeo/security/advisories/new',
  },
  {
    id: 'desktop',
    name: 'Podman Desktop',
    repo: 'podman-desktop/podman-desktop',
    scope: 'Desktop GUI & extensions',
    reportUrl: 'https://github.com/podman-desktop/podman-desktop/security/advisories/new',
  },
  {
    id: 'community',
    name: 'Community Packaging',
    repo: 'podman-container-tools/community',
    scope: 'Release pipelines, .deb/.rpm & podman.io',
    reportUrl: 'https://github.com/podman-container-tools/community/security',
  },
];

export const DISCLOSURE_SECTION = {
  title: 'Report a vulnerability privately',
  subtitle: 'Never disclose potential security issues in public GitHub issues, pull requests, or chat channels.',
  preferred: {
    eyebrow: 'Preferred Channel',
    title: 'GitHub Security Advisories',
    subtitle: 'Select a repository to open an encrypted advisory with its security team.',
  },
  fallback: {
    eyebrow: 'Fallback Channel',
    title: 'Private Security List',
    subtitle: 'Prefer email, or awaiting a response past 3 days?',
    email: 'security@lists.podman.io',
    facts: [
      { label: 'Response Target', value: 'Within 7 days' },
      { label: 'Include', value: 'Reproducer, version & commit SHA' },
      { label: 'Severity Scoring', value: 'Assigned by maintainers (CVSS)' },
      {
        label: 'AI Reports',
        value: 'Human-verified only',
        href: 'https://github.com/podman-container-tools/community/blob/main/LLM_POLICY.md',
      },
      {
        label: 'Public Q&A',
        value: 'Community channels',
        href: '/community',
        internal: true,
      },
    ] as readonly DisclosureFact[],
  },
} as const;

export const POLICY_RESOURCES: readonly PolicyResource[] = [
  {
    id: 'advisories',
    icon: 'material-symbols:shield-outline-rounded',
    title: 'Published Security Advisories',
    description: 'Browse disclosed CVEs, patched versions, severity assessments, and mitigation guidance.',
    cta: 'Browse Advisories',
    href: 'https://github.com/podman-container-tools/podman/security/advisories',
  },
  {
    id: 'security-md',
    icon: 'material-symbols:description-outline-rounded',
    title: 'Security & Embargo Policy',
    description: 'Read the canonical SECURITY.md governing upstream repositories and community package builds.',
    cta: 'Read SECURITY.md',
    href: 'https://github.com/podman-container-tools/podman/blob/main/SECURITY.md',
  },
  {
    id: 'governance',
    icon: 'material-symbols:verified-user-outline-rounded',
    title: 'CNCF Charter & LLM Policy',
    description: 'Review open project governance and mandatory human-verification rules for security reports.',
    cta: 'View LLM Policy',
    href: 'https://github.com/podman-container-tools/community/blob/main/LLM_POLICY.md',
  },
];
