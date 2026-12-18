import { CONFIG } from '../config';

/**
 * The citation in each format the site offers, and the file it downloads as.
 * RIS is what reference managers (EndNote, Zotero, Mendeley) share, so it is
 * also the download for the APA text. The CFF matches CITATION.cff in the repository.
 */
export interface Citation { text: string; file: string }

const title = `Astra3: ${CONFIG.fullName}`;
const v = CONFIG.version;
const released = CONFIG.releases[0].date;

const ris = [
  'TY  - COMP',
  'AU  - Aguirre, Andre',
  `TI  - ${title}`,
  'PY  - 2026',
  `DA  - ${released.replaceAll('-', '/')}`,
  `ET  - ${v}`,
  `DO  - ${CONFIG.doi}`,
  `UR  - ${CONFIG.doiUrl}`,
  'ER  - ',
].join('\n');

export const CITATIONS: Record<string, Citation> = {
  APA: { file: 'astra3.ris', text: `Aguirre, A. (2026). ${title} (Version ${v}) [Computer software]. ${CONFIG.doiUrl}` },
  BibTeX: {
    file: 'astra3.bib',
    text: `@software{aguirre_astra3_2026,\n  author  = {Aguirre, Andre},\n  title   = {${title}},\n  year    = {2026},\n  version = {${v}},\n  doi     = {${CONFIG.doi}},\n  license = {GPL-3.0-or-later},\n  url     = {${CONFIG.githubUrl}}\n}`,
  },
  RIS: { file: 'astra3.ris', text: ris },
  CFF: {
    file: 'CITATION.cff',
    text: `cff-version: 1.2.0\ntitle: "${title}"\nmessage: "If you use Astra3 in a publication, please cite this software."\ntype: software\nauthors:\n  - family-names: "Aguirre"\n    given-names: "Andre"\nversion: "${v}"\ndate-released: "${released}"\nrepository-code: "${CONFIG.githubUrl}"\ndoi: "${CONFIG.doi}"\nlicense: "GPL-3.0-or-later"`,
  },
};

/** Downloadable files by name, each format once. */
export const FILES = Object.fromEntries(
  Object.entries(CITATIONS).filter(([k]) => k !== 'APA').map(([, c]) => [c.file, c.text]),
);
