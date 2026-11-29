/**
 * Build-time Podman CLI Documentation Fetcher & Docusaurus Markdown Installer
 *
 * Connects `podman.io` to `podman-container-tools/podman`:
 * 1. Primary path (upstream `podman#30366` exporter or pre-exported bundle):
 *    Runs `hack/markdown-preprocess` + `hack/docusaurus-markdown-export --strict`
 *    directly from the sparse-checked-out `podman` tree (or consumes a pre-exported
 *    `<dir>/commands/*.md` + `<dir>/manifest.json` bundle via `PODMAN_DOCS_ARTIFACT_DIR`
 *    / `PODMAN_DOCS_DIR`), then maps outputs into `docs/commands/` and
 *    `static/data/cli-docs/manifest.json` while wrapping `## SYNOPSIS` cards and
 *    guarding against broken links to unknown slugs.
 * 2. Fallback path (older `podman` revisions prior to `hack/docusaurus-markdown-export`):
 *    Preprocesses `docs/source/markdown` and builds the `Commands.rst`-driven command
 *    hierarchy directly in Node.js so pinned fallback revisions remain buildable.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const GENERATOR_VERSION = crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex').slice(0, 12);

const REPO_URL = process.env.PODMAN_DOCS_REPO || 'https://github.com/podman-container-tools/podman.git';
const MARKDOWN_SUBPATH = 'docs/source/markdown';
const COMMANDS_RST_SUBPATH = 'docs/source/Commands.rst';
const PREPROCESS_SCRIPT_SUBPATH = 'hack/markdown-preprocess';
const EXPORT_SCRIPT_SUBPATH = 'hack/docusaurus-markdown-export';
const ROOT_DIR = path.resolve(__dirname, '..');
const REVISION_FILE = path.join(ROOT_DIR, '.podman-docs-revision');
const OUTPUT_DIR = path.join(ROOT_DIR, 'static', 'data', 'cli-docs');
const DOCS_COMMANDS_DIR = path.join(ROOT_DIR, 'docs', 'commands');
const MANIFEST_PATH = path.join(OUTPUT_DIR, 'manifest.json');

const ALLOWED_HTML_TAGS = new Set([
  'a',
  'sup',
  'sub',
  'br',
  'hr',
  'kbd',
  'code',
  'pre',
  'em',
  'strong',
  'b',
  'i',
  'u',
  's',
  'span',
  'div',
  'p',
  'ul',
  'ol',
  'li',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'details',
  'summary',
]);

const COMMANDS_RST_RE = /:doc:`([^<]+?)\s*<markdown\/([^>.]+)\.(1|5|7)>`/g;
const COMMANDS_SECTION_RE = /^#{1,2}\s+COMMANDS\s*\r?\n([\s\S]*?)(?=^#{1,2}\s+|\Z)/im;
const MAN_LINK_ROW_RE =
  /\[([^\]]+)\]\(((?!https?:\/\/)[^)]*?)(podman(?:sh|-[a-zA-Z0-9_.-]+)?)\.(1|5|7)(?:\.md|\.md\.in)?(?:#([a-zA-Z0-9_-]+))?\)/;

function formatCommandLabel(slug, parentSlug = '') {
  const rawSlug = String(slug || '');
  if (rawSlug.toLowerCase() === 'podman') {
    return 'Podman';
  }
  const rawParent = String(parentSlug || '');
  if (rawParent && rawSlug.toLowerCase().startsWith(`${rawParent.toLowerCase()}-`)) {
    return rawSlug.slice(rawParent.length + 1).replace(/-/g, ' ');
  }
  return rawSlug.replace(/^podman-/i, '').replace(/-/g, ' ');
}

function parseCommandsRst(commandsRstPath) {
  if (!commandsRstPath || !fs.existsSync(commandsRstPath)) {
    return [];
  }
  const text = fs.readFileSync(commandsRstPath, 'utf8');
  const seen = new Set();
  const entries = [];
  let match;
  COMMANDS_RST_RE.lastIndex = 0;
  while ((match = COMMANDS_RST_RE.exec(text)) !== null) {
    const rawLabel = match[1].trim();
    const key = match[2].toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      entries.push([key, rawLabel]);
    }
  }
  return entries;
}

function extractCommandRows(markdown, knownSlugsLower) {
  const sectionMatch = COMMANDS_SECTION_RE.exec(markdown);
  if (!sectionMatch) {
    return [];
  }

  const children = [];
  const seen = new Set();
  const lines = sectionMatch[1].split(/\r?\n/);

  for (const line of lines) {
    if (!line.trimStart().startsWith('|')) continue;
    const cells = line
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map(c => c.trim());
    if (cells.length < 2) continue;

    const targetMatch = MAN_LINK_ROW_RE.exec(cells.join(' | '));
    if (!targetMatch) continue;

    const target = targetMatch[3].replace(/\\-/g, '-');
    const targetKey = target.toLowerCase();
    if (!knownSlugsLower.has(targetKey) || seen.has(targetKey)) continue;

    const linkLabelMatch = /^\[([^\]]+)\]\([^)]+\)/.exec(cells[0]);
    let label = linkLabelMatch ? linkLabelMatch[1] : cells[0];
    label = label
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\s*\([^)]*\)\s*$/, '')
      .replace(/\\-/g, '-')
      .trim();
    if (label.toLowerCase().startsWith('podman-')) {
      label = label.slice(7);
    }
    label = label.replace(/-/g, ' ');
    if (label) {
      seen.add(targetKey);
      children.push({ slug: target, label });
    }
  }

  return children;
}

function buildCommandHierarchy(items, commandsRstPath) {
  const bySlug = new Map();
  for (const item of items) {
    bySlug.set(item.slug.toLowerCase(), item);
  }

  let topEntries = [];
  if (commandsRstPath) {
    topEntries = parseCommandsRst(commandsRstPath).filter(([slug]) => bySlug.has(slug));
  }
  if (topEntries.length === 0 && bySlug.has('podman')) {
    topEntries.push(['podman', 'Podman']);
    for (const row of bySlug.get('podman').commandChildren || []) {
      const childKey = row.slug.toLowerCase();
      if (bySlug.has(childKey) && childKey !== 'podman') {
        topEntries.push([childKey, row.label]);
      }
    }
  }

  const reached = new Set(topEntries.map(([slug]) => slug));

  function buildNode(slug, label, ancestors, expandChildren = true) {
    const item = bySlug.get(slug);
    const subcommands = [];
    if (expandChildren) {
      const nextAncestors = new Set(ancestors);
      nextAncestors.add(slug);
      for (const row of item.commandChildren || []) {
        const childKey = row.slug.toLowerCase();
        if (!bySlug.has(childKey) || nextAncestors.has(childKey)) continue;
        reached.add(childKey);
        subcommands.push(
          buildNode(childKey, row.label || formatCommandLabel(bySlug.get(childKey).slug, slug), nextAncestors, true),
        );
      }
    }
    return {
      slug: item.slug,
      title: item.title,
      label,
      section: item.section,
      description: item.description,
      filename: item.filename,
      subcommands,
    };
  }

  const result = topEntries.map(([slug, label]) => buildNode(slug, label, new Set(), slug !== 'podman'));

  const quadletNode = result.find(n => n.slug.toLowerCase() === 'podman-quadlet');
  if (quadletNode) {
    const existingQuadletChildren = new Set(quadletNode.subcommands.map(c => c.slug.toLowerCase()));
    for (const item of items) {
      const slug = item.slug.toLowerCase();
      if (slug === 'podman-quadlet') continue;
      if (slug.endsWith('.unit') || slug.startsWith('podman-quadlet-')) {
        const label =
          slug === 'podman-quadlet-basic-usage'
            ? 'basic usage'
            : slug.endsWith('.unit')
              ? formatCommandLabel(item.slug)
              : formatCommandLabel(item.slug, 'podman-quadlet');
        if (!existingQuadletChildren.has(slug)) {
          quadletNode.subcommands.push(buildNode(slug, label, new Set(['podman-quadlet']), false));
          existingQuadletChildren.add(slug);
        }
        reached.add(slug);
      }
    }
    quadletNode.subcommands.sort((a, b) => a.label.localeCompare(b.label));
  }

  for (const item of items) {
    const slug = item.slug.toLowerCase();
    if (!reached.has(slug)) {
      reached.add(slug);
      result.push(buildNode(slug, formatCommandLabel(item.slug), new Set(), true));
    }
  }

  return result;
}

function assertSafeGitRef(ref) {
  if (!ref || ref.startsWith('-') || ref.includes('..') || !/^[A-Za-z0-9._/-]+$/.test(ref)) {
    throw new Error(`Invalid or unsafe git revision: "${ref}"`);
  }
  return ref;
}

function resolveTargetRevision() {
  if (process.env.PODMAN_DOCS_REF && process.env.PODMAN_DOCS_REF.trim()) {
    return assertSafeGitRef(process.env.PODMAN_DOCS_REF.trim());
  }
  if (fs.existsSync(REVISION_FILE)) {
    const rev = fs.readFileSync(REVISION_FILE, 'utf8').trim();
    if (rev) return assertSafeGitRef(rev);
  }
  try {
    const out = execFileSync('git', ['ls-remote', REPO_URL, 'refs/heads/main'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const sha = out.split(/\s+/)[0];
    if (sha) return assertSafeGitRef(sha);
  } catch {
    // Fallback to branch name
  }
  return 'main';
}

function findPythonExecutable() {
  for (const candidate of ['python3', 'python']) {
    try {
      execFileSync(candidate, ['--version'], { stdio: 'ignore' });
      return candidate;
    } catch {
      // Try next candidate
    }
  }
  return null;
}

function synthesizeSection7Docs(repoRootDir, markdownDir) {
  const pairs = [
    { src: 'troubleshooting.md', dest: 'podman-troubleshooting.7.md', header: '% podman-troubleshooting 7' },
    { src: 'rootless.md', dest: 'podman-rootless.7.md', header: '% podman-rootless.7' },
  ];

  for (const { src, dest, header } of pairs) {
    const srcPath = path.join(repoRootDir, src);
    const destPath = path.join(markdownDir, dest);
    if (fs.existsSync(srcPath) && !fs.existsSync(destPath)) {
      const filtered = fs
        .readFileSync(srcPath, 'utf8')
        .split(/\r?\n/)
        .filter(line => !/logo.*\.png/i.test(line))
        .join('\n');
      const normalizedHeader = dest === 'podman-rootless.7.md' ? '% podman-rootless 7' : header;
      fs.writeFileSync(destPath, `${normalizedHeader}\n\n${filtered}\n`, 'utf8');
    }
  }
}

function deriveSlug(filename) {
  return filename
    .replace(/\.(1|5|7)\.md\.in$/, '')
    .replace(/\.(1|5|7)\.md$/, '')
    .replace(/\.md\.in$/, '')
    .replace(/\.md$/, '');
}

function resolveSubcommandName(filename) {
  let base = deriveSlug(filename);
  base = base.replace(/^podman-/, '');
  const parts = base.split('-');
  return parts[parts.length - 1] || base;
}

function evaluateCondition(expr, isQuadlet) {
  const clean = expr.trim();
  if (clean === 'is_quadlet') return isQuadlet;
  if (clean === 'not is_quadlet' || clean === '!is_quadlet') return !isQuadlet;
  return !isQuadlet;
}

function processConditionals(text, isQuadlet) {
  let prev = '';
  let current = text;
  const blockRegex = /<<\s*if\s+([^>]+?)>>([\s\S]*?)(?:<<\s*else\s*>>([\s\S]*?))?<<\s*endif\s*>>/g;

  while (current !== prev) {
    prev = current;
    current = current.replace(blockRegex, (_, conditionExpr, ifBody, elseBody) => {
      const cond = evaluateCondition(conditionExpr, isQuadlet);
      return cond ? ifBody : elseBody !== undefined ? elseBody : '';
    });
  }

  const inlineTernaryRegex = /<<\s*(['"])([\s\S]*?)\1\s+if\s+([^>]+?)\s+else\s+(['"])([\s\S]*?)\4\s*>>/g;
  current = current.replace(inlineTernaryRegex, (_, _q1, trueVal, condExpr, _q2, falseVal) => {
    return evaluateCondition(condExpr, isQuadlet) ? trueVal : falseVal;
  });

  return current;
}

function sanitizeForDocusaurusMDX(markdown) {
  const lines = markdown.split(/\r?\n/);
  let inFence = false;

  return lines
    .map(line => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence || /^(\t| {4})/.test(line)) {
        return line;
      }

      return line
        .split(/(`+[^`]*`+)/g)
        .map(part => {
          if (part.startsWith('`')) return part;
          return part.replace(/\\?<(\/?[a-zA-Z][^>\n]*)\\?>/g, (match, inner) => {
            const tagName = inner
              .replace(/^\//, '')
              .split(/[\s/>]/)[0]
              .toLowerCase();
            if (!match.startsWith('\\') && ALLOWED_HTML_TAGS.has(tagName) && !inner.includes('|')) {
              return match;
            }
            const cleanInner = inner.replace(/\\$/, '');
            return `\`<${cleanInner}>\``;
          });
        })
        .join('');
    })
    .join('\n');
}

function cleanSynopsisLine(raw) {
  return raw
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\\\[/g, '[')
    .replace(/\\\]/g, ']')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapSynopsisCard(markdown, metadata) {
  return markdown.replace(/(##\s+SYNOPSIS\r?\n+)([\s\S]*?)(\r?\n+##\s+)/, (match, _heading, body, nextHeading) => {
    const trimmed = body.trim();
    if (!trimmed || trimmed.includes('### ') || trimmed.includes('doc-synopsis-table')) {
      return match;
    }

    const lines = trimmed
      .split(/\r?\n+/)
      .map(s => cleanSynopsisLine(s))
      .filter(Boolean);

    if (lines.length === 0) {
      return match;
    }

    const primarySynopsis = lines[0];
    const aliasItems = lines.slice(1);
    const descriptionText = (metadata && metadata.description) || '';

    const rows = [];
    if (descriptionText) {
      rows.push(
        `    <tr>\n      <th className="doc-synopsis-label">Description</th>\n      <td className="doc-synopsis-value">${descriptionText}</td>\n    </tr>`,
      );
    }

    rows.push(
      `    <tr>\n      <th className="doc-synopsis-label">Synopsis</th>\n      <td className="doc-synopsis-value"><code className="doc-synopsis-pill">${primarySynopsis}</code></td>\n    </tr>`,
    );

    if (aliasItems.length > 0) {
      const aliasPills = aliasItems.map(a => `<code className="doc-synopsis-pill">${a}</code>`).join(' ');
      rows.push(
        `    <tr>\n      <th className="doc-synopsis-label">Aliases</th>\n      <td className="doc-synopsis-value"><div className="doc-synopsis-aliases">${aliasPills}</div></td>\n    </tr>`,
      );
    }

    return `<table className="doc-synopsis-table">\n  <tbody>\n${rows.join('\n')}\n  </tbody>\n</table>\n${nextHeading}`;
  });
}

/**
 * Strip internal preprocessor comment markers (`[comment]: # (...)` and `####> ...`),
 * rewrite repo-relative `.md` links (e.g. from `troubleshooting.md`) to upstream GitHub URLs,
 * and ensure `/docs/commands/<slug>` links only point to slugs that exist in `docs/commands/`
 * so Docusaurus's `onBrokenLinks: 'throw'` never fails the build.
 */
function guardCommandLinks(markdown, knownSlugsLower) {
  let cleaned = markdown.replace(/^\[comment\]:\s*#\s*\([^\r\n]*\)\r?\n?/gm, '').replace(/^####>[^\r\n]*\r?\n?/gm, '');

  cleaned = cleaned.replace(
    /\[([^\]]+)\]\(((?!https?:\/\/|\/|#|mailto:)[^)\s]+?\.md(?:#[a-zA-Z0-9_-]+)?)\)/g,
    (_, text, relTarget) => {
      const normalized = relTarget.replace(/^\.\//, '');
      return `[${text}](https://github.com/podman-container-tools/podman/blob/main/${normalized})`;
    },
  );

  return cleaned.replace(
    /\[([^\]]+)\]\(\/docs\/commands\/([a-zA-Z0-9_.-]+)(#[a-zA-Z0-9_-]+)?\)/g,
    (fullMatch, text, targetSlug, hashPart = '') => {
      const lower = targetSlug.toLowerCase();
      if (knownSlugsLower.has(lower)) {
        return fullMatch;
      }
      if (lower === 'podman-image-pull' && knownSlugsLower.has('podman-pull')) {
        return `[${text}](/docs/commands/podman-pull${hashPart})`;
      }
      return text;
    },
  );
}

/**
 * Install an already-exported bundle produced by `podman`'s `hack/docusaurus-markdown-export`
 * (`<bundleDir>/commands/*.md` + `<bundleDir>/manifest.json`) into `docs/commands/` and
 * `static/data/cli-docs/manifest.json`, applying `podman.io`'s synopsis card and link guards.
 */
function installExportedBundle(bundleDir, fallbackRevision) {
  const exportedCommandsDir = path.join(bundleDir, 'commands');
  const exportedManifestPath = path.join(bundleDir, 'manifest.json');

  if (!fs.existsSync(exportedCommandsDir) || !fs.existsSync(exportedManifestPath)) {
    throw new Error(`Exported bundle missing commands/ or manifest.json in ${bundleDir}`);
  }

  const mdFiles = fs
    .readdirSync(exportedCommandsDir)
    .filter(f => f.endsWith('.md'))
    .sort();
  if (mdFiles.length === 0) {
    throw new Error(`No exported .md files found in ${exportedCommandsDir}`);
  }

  const rawManifest = JSON.parse(fs.readFileSync(exportedManifestPath, 'utf8'));
  const knownSlugsLower = new Set(mdFiles.map(f => f.replace(/\.md$/i, '').toLowerCase()));

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.rmSync(DOCS_COMMANDS_DIR, { recursive: true, force: true });
  fs.mkdirSync(DOCS_COMMANDS_DIR, { recursive: true });

  for (const file of mdFiles) {
    const rawPage = fs.readFileSync(path.join(exportedCommandsDir, file), 'utf8');
    const fmMatch = /^(---\r?\n[\s\S]*?\r?\n---\r?\n*)([\s\S]*)$/.exec(rawPage);
    if (!fmMatch) {
      fs.writeFileSync(path.join(DOCS_COMMANDS_DIR, file), guardCommandLinks(rawPage, knownSlugsLower), 'utf8');
      continue;
    }

    const frontmatterBlock = fmMatch[1];
    let body = fmMatch[2];
    let description = '';
    const descMatch = /^description:\s*(.+)$/m.exec(frontmatterBlock);
    if (descMatch) {
      try {
        description = JSON.parse(descMatch[1].trim());
      } catch {
        description = descMatch[1].trim().replace(/^['"]|['"]$/g, '');
      }
    }

    body = wrapSynopsisCard(body, { description });
    body = guardCommandLinks(body, knownSlugsLower);
    fs.writeFileSync(path.join(DOCS_COMMANDS_DIR, file), `${frontmatterBlock}${body.trim()}\n`, 'utf8');
  }

  const manifest = {
    ...rawManifest,
    revision:
      rawManifest.revision && rawManifest.revision !== 'unknown' ? rawManifest.revision : fallbackRevision || 'unknown',
    generatorVersion: GENERATOR_VERSION,
    totalCount: mdFiles.length,
  };

  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(
    `[fetch-podman-docs] Installed ${mdFiles.length} exported Docusaurus .md files into docs/commands/ and manifest into static/data/cli-docs/ (revision ${manifest.revision}).`,
  );
}

function buildDocusaurusMarkdownFile(docContent, knownSlugsLower) {
  const { metadata, markdown } = docContent;
  let sanitizedBody = wrapSynopsisCard(sanitizeForDocusaurusMDX(markdown), metadata);
  sanitizedBody = guardCommandLinks(sanitizedBody, knownSlugsLower);
  const frontmatter = [
    '---',
    `id: ${JSON.stringify(metadata.slug)}`,
    `title: ${JSON.stringify(metadata.title)}`,
    `description: ${JSON.stringify(metadata.description)}`,
    `slug: ${JSON.stringify(`/commands/${metadata.slug}`)}`,
    'displayed_sidebar: "docsSidebar"',
    'custom_edit_url: null',
    '---',
    '',
  ].join('\n');

  return `${frontmatter}${sanitizedBody}\n`;
}

function preprocessMarkdown(filename, rawContent, optionsMap, revision, knownSlugsLower) {
  const isPod = filename.includes('-pod-') || filename.includes('-kube-');
  const isQuadlet = filename.endsWith('.unit.5.md.in') || filename.endsWith('.unit.5.md');

  let content = rawContent;
  let title = filename.replace(/\.(1|5|7)(\.md|\.md\.in)?$/, '');
  let section = '1';
  const secMatch = filename.match(/\.(1|5|7)(?:\.md|\.md\.in)?$/);
  if (secMatch) section = secMatch[1];

  const headerMatch = content.match(/^%\s+([^\s]+)\s+(\d+)/m);
  if (headerMatch) {
    title = headerMatch[1].replace(/\\-/g, '-');
    section = headerMatch[2];
    content = content.replace(/^%[^\n]*\n+/m, '');
  }

  let description = '';
  const nameMatch = content.match(/(?:^#{1,2}\s*NAME|(?:\r?\n|^)NAME\r?\n[=-]+)\s*\r?\n+([^\r\n]+)/im);
  if (nameMatch) {
    const rawNameLine = nameMatch[1].replace(/\\-/g, '-').trim();
    const parts = rawNameLine.split(/\s+-\s+/);
    description = parts.length > 1 ? parts.slice(1).join(' - ').trim() : rawNameLine;
    content = content.replace(/(?:^#{1,2}\s*NAME|(?:\r?\n|^)NAME\r?\n[=-]+)\s*\r?\n+[^\r\n]+\r?\n*/im, '');
  }

  content = content.replace(/^([A-Z0-9_ -]+)\r?\n([=-]{3,})\s*$/gm, (_, headingText) => {
    return `\n## ${headingText.trim()}\n\n`;
  });

  content = content.replace(/^@@option\s+([^\s\r\n]+)\s*$/gm, (_, optKey) => {
    const cleanKey = optKey.trim();
    const candidates = [
      cleanKey,
      isPod ? `${cleanKey}.pod` : `${cleanKey}.container`,
      `${cleanKey}.container`,
      `${cleanKey}.pod`,
      cleanKey.replace(/\.(container|pod)$/, ''),
    ];

    for (const key of candidates) {
      if (optionsMap.has(key)) {
        return optionsMap.get(key);
      }
    }

    const baseName = cleanKey.split('.')[0];
    return `#### **--${baseName}**\n\n*(Option details inherited from common Podman options)*\n`;
  });

  const subcommandName = resolveSubcommandName(filename);
  content = content.replace(/<<\s*subcommand\s*>>/gi, subcommandName);

  content = processConditionals(content, isQuadlet);

  content = content.replace(/<<\s*([^|>]*?)\s*\|\s*([^>]*?)\s*>>/g, (_, left, right) => {
    const lLower = left.toLowerCase();
    const rLower = right.toLowerCase();
    const leftHasPod = lLower.includes('pod');
    const rightHasPod = rLower.includes('pod');

    if (leftHasPod && !rightHasPod) {
      return isPod ? left : right;
    }
    if (rightHasPod && !leftHasPod) {
      return isPod ? right : left;
    }
    return isPod ? right : left;
  });

  content = content.replace(/\\-/g, '-');
  content = content.replace(/(^[^|\r\n][^\r\n]*)\r?\n(\|[^\r\n]+\|)/gm, '$1\n\n$2');
  content = content.replace(/(\|[^\r\n]+\|)\r?\n([^|\r\n])/gm, '$1\n\n$2');

  const commandChildren = extractCommandRows(content, knownSlugsLower);

  content = content.replace(
    /\[([^\]]+)\]\(((?!https?:\/\/)[^)]*?)(podman(?:sh|-[a-zA-Z0-9_.-]+)?)\.(1|5|7)(?:\.md|\.md\.in)?(?:#([a-zA-Z0-9_-]+))?\)/g,
    (_, text, _prefix, targetSlug, _sec, hash) => {
      let resolvedSlug = targetSlug;
      const lower = resolvedSlug.toLowerCase();
      if (knownSlugsLower && !knownSlugsLower.has(lower)) {
        if (lower === 'podman-image-pull' && knownSlugsLower.has('podman-pull')) {
          resolvedSlug = 'podman-pull';
        } else {
          return text;
        }
      }
      const hashPart = hash ? `#${hash}` : '';
      return `[${text}](/docs/commands/${resolvedSlug}${hashPart})`;
    },
  );
  content = content.replace(
    /\[([^\]]+)\]\(((?!https?:\/\/)[^)]*?)containers\.conf\.5(?:\.md|\.md\.in)?\)/g,
    '[$1](https://github.com/containers/container-libs/blob/main/common/docs/containers.conf.5.md)',
  );

  const slug = deriveSlug(filename);

  return {
    metadata: {
      slug,
      title,
      section,
      description: description || `Podman CLI reference documentation for ${title}`,
      filename,
      commandChildren,
    },
    markdown: content,
    revision,
    fetchedAt: new Date().toISOString(),
  };
}

function processMarkdownDirectory(markdownDir, resolvedRevision, commandsRstPath) {
  const optionsDir = path.join(markdownDir, 'options');
  const optionsMap = new Map();
  if (fs.existsSync(optionsDir)) {
    const optFiles = fs.readdirSync(optionsDir).filter(f => f.endsWith('.md') || f.endsWith('.md.in'));
    for (const optFile of optFiles) {
      const key = optFile.replace(/\.md(\.in)?$/, '');
      optionsMap.set(key, fs.readFileSync(path.join(optionsDir, optFile), 'utf8'));
    }
  }

  const allFiles = fs
    .readdirSync(markdownDir)
    .filter(f => (f.endsWith('.md') || f.endsWith('.md.in')) && fs.statSync(path.join(markdownDir, f)).isFile());

  const fileBySlug = new Map();
  for (const file of allFiles) {
    const slug = deriveSlug(file);
    const existing = fileBySlug.get(slug);
    if (!existing || (existing.endsWith('.md.in') && file.endsWith('.md'))) {
      fileBySlug.set(slug, file);
    }
  }

  const docFiles = Array.from(fileBySlug.values()).sort();
  if (docFiles.length === 0) {
    throw new Error(`No markdown files found in ${markdownDir}`);
  }

  const knownSlugsLower = new Set(docFiles.map(f => deriveSlug(f).toLowerCase()));

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.rmSync(DOCS_COMMANDS_DIR, { recursive: true, force: true });
  fs.mkdirSync(DOCS_COMMANDS_DIR, { recursive: true });

  const allMetadata = [];

  for (const file of docFiles) {
    const rawContent = fs.readFileSync(path.join(markdownDir, file), 'utf8');
    const docContent = preprocessMarkdown(file, rawContent, optionsMap, resolvedRevision, knownSlugsLower);
    const safeSlug = docContent.metadata.slug.toLowerCase().replace(/[^a-z0-9._-]/g, '-');

    const mdFileContent = buildDocusaurusMarkdownFile(docContent, knownSlugsLower);
    fs.writeFileSync(path.join(DOCS_COMMANDS_DIR, `${safeSlug}.md`), mdFileContent, 'utf8');

    allMetadata.push(docContent.metadata);
  }

  const defaultRstPath = commandsRstPath || path.join(path.dirname(markdownDir), 'Commands.rst');
  const commandsHierarchy = buildCommandHierarchy(allMetadata, fs.existsSync(defaultRstPath) ? defaultRstPath : null);

  const manifest = {
    revision: resolvedRevision,
    generatorVersion: GENERATOR_VERSION,
    generatedAt: new Date().toISOString(),
    commands: commandsHierarchy,
    totalCount: docFiles.length,
  };

  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(
    `[fetch-podman-docs] Generated ${docFiles.length} Docusaurus .md files in docs/commands/ and manifest in static/data/cli-docs/ (revision ${resolvedRevision}).`,
  );
}

function runUpstreamExporterIfPresent(repoDir, markdownDir, resolvedRevision) {
  const exportScript = path.join(repoDir, EXPORT_SCRIPT_SUBPATH);
  if (!fs.existsSync(exportScript)) {
    return false;
  }

  const pythonBin = findPythonExecutable();
  if (!pythonBin) {
    console.warn('[fetch-podman-docs] Python not found; falling back to built-in Node markdown exporter.');
    return false;
  }

  const preprocessScript = path.join(repoDir, PREPROCESS_SCRIPT_SUBPATH);
  if (fs.existsSync(preprocessScript)) {
    console.log('[fetch-podman-docs] Running upstream hack/markdown-preprocess...');
    execFileSync(pythonBin, [preprocessScript], { cwd: repoDir, stdio: 'inherit' });
  }

  const exportOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'podman-docusaurus-export-'));
  try {
    const args = [
      exportScript,
      '--strict',
      '--markdown-dir',
      markdownDir,
      '--output-dir',
      exportOutDir,
      '--revision',
      resolvedRevision,
    ];
    const commandsRst = path.join(repoDir, COMMANDS_RST_SUBPATH);
    if (fs.existsSync(commandsRst)) {
      args.push('--commands-rst', commandsRst);
    }

    console.log('[fetch-podman-docs] Running upstream hack/docusaurus-markdown-export --strict...');
    execFileSync(pythonBin, args, { cwd: repoDir, stdio: 'inherit' });
    installExportedBundle(exportOutDir, resolvedRevision);
    return true;
  } finally {
    try {
      fs.rmSync(exportOutDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
  }
}

function main() {
  const isStrict = process.argv.includes('--strict') || Boolean(process.env.CI);
  const isForce = process.argv.includes('--force');
  const revision = resolveTargetRevision();
  const customDocsDir = process.env.PODMAN_DOCS_DIR || process.env.PODMAN_DOCS_ARTIFACT_DIR;

  if (!isForce && !customDocsDir && fs.existsSync(MANIFEST_PATH) && fs.existsSync(DOCS_COMMANDS_DIR)) {
    try {
      const existing = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
      const mdCount = fs.readdirSync(DOCS_COMMANDS_DIR).filter(f => f.endsWith('.md')).length;
      if (
        existing &&
        existing.revision === revision &&
        existing.generatorVersion === GENERATOR_VERSION &&
        existing.totalCount > 50 &&
        mdCount >= existing.totalCount &&
        Array.isArray(existing.commands) &&
        existing.commands.length > 0
      ) {
        console.log(`[fetch-podman-docs] CLI docs already up to date for revision ${revision} (${mdCount} .md pages).`);
        return;
      }
    } catch {
      // Proceed to fetch
    }
  }

  if (customDocsDir) {
    const resolvedDir = path.resolve(customDocsDir);
    if (!fs.existsSync(resolvedDir)) {
      throw new Error(`PODMAN_DOCS_DIR does not exist: ${resolvedDir}`);
    }
    if (fs.existsSync(path.join(resolvedDir, 'manifest.json')) && fs.existsSync(path.join(resolvedDir, 'commands'))) {
      console.log(`[fetch-podman-docs] Installing pre-exported Docusaurus docs bundle from: ${resolvedDir}...`);
      installExportedBundle(resolvedDir, revision);
      return;
    }
    console.log(`[fetch-podman-docs] Generating Docusaurus docs from local markdown directory: ${resolvedDir}...`);
    processMarkdownDirectory(resolvedDir, revision);
    return;
  }

  console.log(`[fetch-podman-docs] Fetching upstream Podman markdown at revision: ${revision}...`);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'podman-docs-'));

  try {
    execFileSync('git', ['init'], { cwd: tmpDir, stdio: 'ignore' });
    execFileSync('git', ['remote', 'add', 'origin', REPO_URL], { cwd: tmpDir, stdio: 'ignore' });
    execFileSync('git', ['config', 'core.sparseCheckout', 'true'], { cwd: tmpDir, stdio: 'ignore' });
    const sparsePaths = ['docs/', PREPROCESS_SCRIPT_SUBPATH, EXPORT_SCRIPT_SUBPATH, '/*.md'];
    fs.writeFileSync(path.join(tmpDir, '.git', 'info', 'sparse-checkout'), `${sparsePaths.join('\n')}\n`, 'utf8');

    execFileSync('git', ['fetch', '--depth', '1', '--filter=blob:none', 'origin', revision], {
      cwd: tmpDir,
      stdio: 'inherit',
    });
    execFileSync('git', ['checkout', 'FETCH_HEAD'], { cwd: tmpDir, stdio: 'ignore' });

    const resolvedRevision = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: tmpDir,
      encoding: 'utf8',
    }).trim();

    const markdownDir = path.join(tmpDir, MARKDOWN_SUBPATH);
    synthesizeSection7Docs(tmpDir, markdownDir);

    if (!runUpstreamExporterIfPresent(tmpDir, markdownDir, resolvedRevision)) {
      processMarkdownDirectory(markdownDir, resolvedRevision, path.join(tmpDir, COMMANDS_RST_SUBPATH));
    }
  } catch (err) {
    if (!isStrict && fs.existsSync(MANIFEST_PATH) && fs.existsSync(DOCS_COMMANDS_DIR)) {
      console.warn(`[fetch-podman-docs] Fetch failed (${err.message}), using existing generated docs.`);
      return;
    }
    if (isStrict) {
      console.error('[fetch-podman-docs] Error fetching Podman CLI docs in strict/CI mode:', err.message);
      process.exit(1);
    }
    console.warn(`[fetch-podman-docs] Warning: Could not fetch upstream docs (${err.message}).`);
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
  }
}

main();
