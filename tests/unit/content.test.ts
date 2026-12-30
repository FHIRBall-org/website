import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync, statSync } from 'fs';
import { execFileSync } from 'child_process';
import { join } from 'path';

const membersDir = join(process.cwd(), 'src/content/members');

/**
 * Every file under public/ that git tracks, as repo-relative paths.
 *
 * Checking the filesystem is not enough for an image. A file can sit on one
 * person's disk, build fine locally, and still be absent from the deploy,
 * because Netlify builds from the repository and not from that disk.
 */
let trackedPublicCache: Set<string> | null = null;
function trackedPublicFiles(): Set<string> {
  if (trackedPublicCache) return trackedPublicCache;
  trackedPublicCache = new Set(
    execFileSync('git', ['ls-files', '-z', 'public/'], {
      cwd: process.cwd(),
      encoding: 'utf-8',
    })
      .split('\0')
      .filter(Boolean)
  );
  return trackedPublicCache;
}

describe('Member Content', () => {
  const memberFiles = readdirSync(membersDir).filter(f => f.endsWith('.md'));

  it('should have at least one member', () => {
    expect(memberFiles.length).toBeGreaterThan(0);
  });

  memberFiles.forEach((file) => {
    describe(`Member: ${file}`, () => {
      const content = readFileSync(join(membersDir, file), 'utf-8');
      const frontmatter = content.split('---')[1];

      it('should have required name field', () => {
        expect(frontmatter).toMatch(/name:\s*.+/);
      });

      it('should have required description field', () => {
        expect(frontmatter).toMatch(/description:\s*.+/);
      });

      it('should have required website field', () => {
        expect(frontmatter).toMatch(/website:\s*.+/);
      });
    });
  });
});

const articlesDir = join(process.cwd(), 'src/content/articles');

describe('Article Content', () => {
  const articleFiles = readdirSync(articlesDir).filter(f => f.endsWith('.md'));

  it('should have at least one article', () => {
    expect(articleFiles.length).toBeGreaterThan(0);
  });

  articleFiles.forEach((file) => {
    describe(`Article: ${file}`, () => {
      const content = readFileSync(join(articlesDir, file), 'utf-8');
      const frontmatter = content.split('---')[1];

      it('should have required title field', () => {
        expect(frontmatter).toMatch(/title:\s*.+/);
      });

      it('should have required description field', () => {
        expect(frontmatter).toMatch(/description:\s*.+/);
      });

      it('should have required pubDate field', () => {
        expect(frontmatter).toMatch(/pubDate:\s*.+/);
      });
    });
  });
});

describe('Member orgLogos Validation', () => {
  const memberFiles = readdirSync(membersDir).filter(f => f.endsWith('.md'));

  memberFiles.forEach((file) => {
    const content = readFileSync(join(membersDir, file), 'utf-8');
    const frontmatter = content.split('---')[1];

    if (!frontmatter.includes('orgLogos:')) return;

    describe(`${file}: orgLogos`, () => {
      it('should have at least one entry', () => {
        expect(frontmatter).toMatch(/orgLogos:\s*\n\s+- /);
      });

      it('should have a name field in each entry', () => {
        expect(frontmatter).toMatch(/- name:\s*.+/);
      });

      it('should have logo path under /images/org-logos/', () => {
        expect(frontmatter).toMatch(/logo:\s*["']?\/images\/org-logos\//);
      });

      it('should have a https url', () => {
        expect(frontmatter).toMatch(/url:\s*["']?https:\/\//);
      });

      it('should have cardBadge as true or false', () => {
        expect(frontmatter).toMatch(/cardBadge:\s*(true|false)/);
      });
    });
  });
});

describe('CSS Classes', () => {
  const cssPath = join(process.cwd(), 'src/styles/global.css');
  const cssContent = readFileSync(cssPath, 'utf-8');

  it('should define hero-bg class', () => {
    expect(cssContent).toContain('.hero-bg');
  });

  it('should define responsive breakpoints', () => {
    expect(cssContent).toContain('@media');
  });

  it('should define contact form classes', () => {
    expect(cssContent).toContain('.contact-form-input');
    expect(cssContent).toContain('.contact-heading');
  });

  it('should define FHIR section classes', () => {
    expect(cssContent).toContain('.fhir-section-heading');
    expect(cssContent).toContain('.fhir-section-bg');
  });
});

/**
 * Collects the `name:` of each orgLogos entry for one member's frontmatter.
 *
 * Scoped to the orgLogos block rather than matching `- name:` across the whole
 * frontmatter: health-samurai.md also uses `- name:` for its services table, so
 * an unscoped match reports its products as badges.
 */
function orgLogoNames(frontmatter: string): string[] {
  const lines = frontmatter.split('\n');
  const start = lines.findIndex((l) => /^orgLogos:\s*$/.test(l));
  if (start === -1) return [];

  const names: string[] = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\S/.test(lines[i])) break; // next top-level key closes the block
    const match = lines[i].match(/^\s+- name:\s*["']?(.+?)["']?\s*$/);
    if (match) names.push(match[1]);
  }
  return names;
}

describe('Member org badges', () => {
  const memberFiles = readdirSync(membersDir).filter((f) => f.endsWith('.md')).sort();

  const badgesByFile = new Map(
    memberFiles.map((file) => {
      const content = readFileSync(join(membersDir, file), 'utf-8');
      return [file, orgLogoNames(content.split('---')[1])] as const;
    })
  );

  const carrying = (badge: string) =>
    memberFiles.filter((file) => badgesByFile.get(file)!.includes(badge));

  it('lists HL7 International on exactly these members', () => {
    expect(carrying('HL7 International')).toEqual([
      '1uphealth.md',
      'aegis.md',
      'csiro.md',
      'firely.md',
      'health-samurai.md',
      'healthlx.md',
      'hike-health.md',
      'onyx.md',
      'smile-digital-health.md',
      'trisotech.md',
    ]);
  });

  it('lists HL7 FAST Accelerator on exactly these members', () => {
    expect(carrying('HL7 FAST Accelerator')).toEqual(['aegis.md', 'smile-digital-health.md']);
  });

  it('lists HL7 Da Vinci Accelerator on exactly these members', () => {
    expect(carrying('HL7 Da Vinci Accelerator')).toEqual(['hike-health.md']);
  });

  it('lists HL7 Codex Accelerator on exactly these members', () => {
    expect(carrying('HL7 Codex Accelerator')).toEqual(['hike-health.md']);
  });

  it('stops at the next top-level key instead of reading the block below', () => {
    // health-samurai.md declares `- name:` entries under services as well, and
    // today orgLogos happens to be its last key. Ordering is not a guarantee,
    // so exercise the case directly: a services block following orgLogos.
    const frontmatter = [
      'name: "Example"',
      'orgLogos:',
      '  - name: "HL7 International"',
      '    logo: "/images/org-logos/HL7-IntNoeffects300px.png"',
      '    url: "https://www.hl7.org"',
      '    cardBadge: true',
      'services:',
      '    - name: "Aidbox"',
      '      description: "Not a badge"',
    ].join('\n');

    expect(orgLogoNames(frontmatter)).toEqual(['HL7 International']);
  });

  /** Every badge logo path declared under orgLogos, as `file -> path`. */
  function badgeLogoPaths(): { file: string; logo: string }[] {
    const found: { file: string; logo: string }[] = [];
    for (const file of memberFiles) {
      const frontmatter = readFileSync(join(membersDir, file), 'utf-8').split('---')[1];
      const lines = frontmatter.split('\n');
      const start = lines.findIndex((l) => /^orgLogos:\s*$/.test(l));
      if (start === -1) continue;
      for (let i = start + 1; i < lines.length; i++) {
        if (/^\S/.test(lines[i])) break;
        const match = lines[i].match(/^\s+logo:\s*["']?(.+?)["']?\s*$/);
        if (match) found.push({ file, logo: match[1] });
      }
    }
    return found;
  }

  it('points every badge at a logo file that exists', () => {
    const missing = badgeLogoPaths()
      .filter(({ logo }) => !existsSync(join(process.cwd(), 'public', logo)))
      .map(({ file, logo }) => `${file} -> ${logo}`);

    expect(missing).toEqual([]);
  });

  it('points every badge at a logo file git actually ships', () => {
    // existsSync passes for a file sitting untracked on one machine, which
    // then 404s on the deploy. Netlify builds from the repo, so ask git.
    const notShipped = badgeLogoPaths()
      .filter(({ logo }) => !trackedPublicFiles().has(join('public', logo)))
      .map(({ file, logo }) => `${file} -> ${logo}`);

    expect(notShipped).toEqual([]);
  });
});

describe('Member logo assets', () => {
  const memberFiles = readdirSync(membersDir).filter((f) => f.endsWith('.md')).sort();

  /** The top-level `logo:` of a member's frontmatter, if it has one. */
  function memberLogoPath(frontmatter: string): string | null {
    const line = frontmatter.split('\n').find((l) => /^logo:\s*/.test(l));
    if (!line) return null;
    const match = line.match(/^logo:\s*["']?(.+?)["']?\s*$/);
    return match ? match[1] : null;
  }

  const logosByFile = memberFiles
    .map((file) => {
      const frontmatter = readFileSync(join(membersDir, file), 'utf-8').split('---')[1];
      return { file, logo: memberLogoPath(frontmatter) };
    })
    .filter((entry): entry is { file: string; logo: string } => entry.logo !== null);

  it('finds a logo path in every member file', () => {
    expect(logosByFile.map((e) => e.file)).toEqual(memberFiles);
  });

  it('points every member logo at a file git actually ships', () => {
    const notShipped = logosByFile
      .filter(({ logo }) => !trackedPublicFiles().has(join('public', logo)))
      .map(({ file, logo }) => `${file} -> ${logo}`);

    expect(notShipped).toEqual([]);
  });

  it('keeps every member logo small enough for a 64px card', () => {
    const oversized: string[] = [];
    for (const { file, logo } of logosByFile) {
      const abs = join(process.cwd(), 'public', logo);
      if (!existsSync(abs)) continue;
      const bytes = statSync(abs).size;
      if (bytes > 100_000) oversized.push(`${file} -> ${logo} (${bytes} bytes)`);
    }
    expect(oversized).toEqual([]);
  });
});

/*
  The compact badge strips on the homepage tiles and on the members list
  must hide the same badges. Both are tile strips for the same member, so a
  badge marked cardBadge: false belongs on neither.

  This reads the source rather than the rendered page on purpose. Every
  badge in the content sets cardBadge to true, so both strips look identical
  whether or not they filter, and a rendered comparison would pass today no
  matter which way the code went. Checking the call sites fails the moment
  one of them stops filtering, which is the drift worth catching. The
  behaviour itself was confirmed by hand: with one badge set to false, both
  strips dropped it and the member's own page still showed it.
*/
describe('Compact badge strips', () => {
  const tileSurfaces = [
    'src/components/MemberCard.astro',
    'src/pages/index.astro',
  ];

  it('filters on cardBadge everywhere a tile strip is rendered', () => {
    const notFiltering: string[] = [];
    for (const file of tileSurfaces) {
      const src = readFileSync(join(process.cwd(), file), 'utf-8');
      const call = src.slice(src.indexOf('<OrgBadges'));
      if (!/cardBadgeOnly=\{true\}/.test(call)) notFiltering.push(file);
    }
    expect(notFiltering).toEqual([]);
  });

  it('shows every badge on the member detail page', () => {
    const src = readFileSync(join(process.cwd(), 'src/pages/members/[slug].astro'), 'utf-8');
    const call = src.slice(src.indexOf('<OrgBadges'));
    expect(call).not.toMatch(/cardBadgeOnly/);
  });
});
