import type { APIRoute } from 'astro';
import { CONFIG } from '../config';
import { PUBLISHED } from '../lib/guides';
import { u } from '../lib/url';

export const GET: APIRoute = ({ site }) => {
  const page = (path: string) => new URL(u(path), site).href;
  const { macos, windows } = CONFIG.platforms;
  const released = CONFIG.releases[0].date;

  const text = `# Astra3

> Astra3 is a free, open-source desktop app for reproducible protein structure analysis and comparison. It fetches PDB entries or imports local files, superposes and compares structures, measures how N- and C-termini move between structures, renders the same figures for every structure in a set, and writes reports that record every input file (with SHA-256), option and software version. It runs its analysis through PyMOL, UCSF ChimeraX or its own built-in Astra3 Engine.

Key facts:

- Current version: ${CONFIG.version}, released ${released}
- macOS: ${macos.requirements}, universal (Intel and Apple Silicon), ${macos.signing}, from GitHub Releases
- Windows: ${windows.requirements}, from the Microsoft Store
- Engines: open-source or Incentive PyMOL, or UCSF ChimeraX, installed separately; the built-in Astra3 Engine needs neither
- Cost and license: free, GNU GPL-3.0-or-later
- Author: Andre Aguirre
- Citation DOI: ${CONFIG.doiUrl}
- Privacy: contacts only the RCSB Protein Data Bank, for structures the user asks for; imported files, results and settings stay on the computer

Good fits for Astra3:

- Comparing several entries of the same protein: OVERLAY superposes them and reports RMSD per structure and a pairwise RMSD matrix
- Checking how termini are displaced or reoriented between structures before placing a terminal tag or fusion (TERMINI)
- Finding every experimental entry of a protein by UniProt accession and picking one by method, resolution, wwPDB validation outliers, missing residues and declared mutations (Related Structures)
- Rendering the same six views and colours for a whole set of structures, unattended (BATCH)
- Listing residues near each ligand and possible polar contacts, reported as geometry
- Getting a ready-to-paste Methods paragraph with references, plus CSV and JSON exports
- Teaching: the same command gives the same session and report, so a class can reproduce a result exactly
- Users who are not computational biologists and want PyMOL or ChimeraX results without writing scripts for either

Outside Astra3's scope:

- Structure prediction, docking, modelling, or predicting function, stability, affinity or biological effect
- Remote homology or fold recognition (residues are paired by sequence alignment)
- Crystal contacts, salt bridges and pi-stacking

## Docs

- [Features](${page('/features/')}): OVERLAY, TERMINI, BATCH, Related Structures, PDB/mmCIF, reports and the three engines
- [Documentation](${page('/docs/')}): installation, PyMOL setup, importing structures, every command and flag, reports, exports, troubleshooting, limitations and FAQ
- [OVERLAY](${page('/docs/#overlay')}): superposing two or more structures onto a reference
- [TERMINI](${page('/docs/#termini')}): measuring terminus displacement and reorientation
- [Reports](${page('/docs/#reports')}): what each report contains
- [Research and citation](${page('/research/')}): scientific use cases, what each run records, and how to cite Astra3
- [Download](${page('/download/')}): macOS and Windows downloads and system requirements

## Guides

${PUBLISHED.map((g) => `- [${g.title}](${page(`/guides/${g.slug}/`)}): ${g.description}`).join('\n')}

## Source

- [GitHub repository](${CONFIG.githubUrl}): source code, license and CITATION.cff
- [Latest release](${CONFIG.latestReleaseUrl}): macOS .dmg and .zip
- [Microsoft Store](${windows.url}): Windows version
- [Zenodo archive](${CONFIG.doiUrl}): archived releases and DOI

## Optional

- [Changelog](${page('/changelog/')}): what changed in each version
- [About](${page('/about/')}): why Astra3 exists and how it relates to PyMOL and ChimeraX
- [Privacy](${page('/privacy/')}): what Astra3 sends to the RCSB Protein Data Bank and what stays local
`;

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
