/** The guides, in the order the guides page lists them. `related` names the two or three worth reading next. */
export interface Guide { slug: string; title: string; description: string; blurb: string; related: string[] }

export const GUIDES: Guide[] = [
  {
    slug: 'rmsd-matrix',
    title: 'How to calculate an RMSD matrix for several PDB structures',
    description: 'Step-by-step pairwise RMSD matrix for several PDB structures in PyMOL, ChimeraX or Astra3, and why outlier rejection can turn 7 Å into 2 Å.',
    blurb: 'A worked example with four crystal structures of adenylate kinase, in PyMOL, ChimeraX and Astra3.',
    related: [],
  },
  {
    slug: 'residues-near-a-ligand',
    title: 'How to find the residues around a ligand in a PDB file',
    description: 'List every residue within 4 Å of a ligand and its possible hydrogen bonds in PyMOL, ChimeraX or Astra3, and how to avoid missing the ones that are not in the file.',
    blurb: 'Biotin bound to streptavidin, including the residue that is missing from the standard file.',
    related: [],
  },
  {
    slug: 'pdb-or-mmcif',
    title: 'PDB or mmCIF: which file format should I download?',
    description: 'The difference between PDB and mmCIF files, what the old format cannot hold, and what changes on 21 July 2027 when new entries stop getting PDB files.',
    blurb: 'What each format holds, and changes on 21 July 2027.',
    related: [],
  },
];

export const guide = (slug: string) => GUIDES.find((g) => g.slug === slug)!;

/** Only guides whose page exists are listed or linked, so an unwritten one never becomes a dead link. */
const pages = Object.keys(import.meta.glob('../pages/guides/*.astro'));
export const PUBLISHED = GUIDES.filter((g) => pages.includes(`../pages/guides/${g.slug}.astro`));
