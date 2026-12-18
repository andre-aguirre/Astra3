import type { APIRoute } from 'astro';
import { FILES } from '../../lib/citation';

/** Citation files as plain static files: /cite/astra3.ris, /cite/astra3.bib and /cite/CITATION.cff. */
export const getStaticPaths = () => Object.keys(FILES).map((file) => ({ params: { file } }));

export const GET: APIRoute = ({ params }) => {
  const file = params.file!;
  const text = `${FILES[file]}\n`;
  // RIS is specified with CRLF line ends, and some importers insist on them.
  return new Response(file.endsWith('.ris') ? text.replaceAll('\n', '\r\n') : text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
