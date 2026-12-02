export interface DocMetadata {
  slug: string;
  title: string;
  section: string;
  description: string;
  filename: string;
}

export interface TOCHeading {
  id: string;
  text: string;
  level: number;
}

export interface DocCommandNode {
  slug: string;
  title: string;
  label: string;
  section: string;
  description: string;
  filename: string;
  subcommands: DocCommandNode[];
}

export interface DocManifest {
  revision: string;
  /** Upstream ref the docs were built from (e.g. `v6.2.1`, a commit SHA, or `main`). */
  ref?: string;
  /** Release tag label (e.g. `v6.2.1`) when built from a stable release; null for unreleased refs. */
  version?: string | null;
  generatorVersion?: string;
  generatedAt: string;
  commands: DocCommandNode[];
  totalCount: number;
}
