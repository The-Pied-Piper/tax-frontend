import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SITE_JSON_LD_ID, siteJsonLd } from '../siteJsonLd';

// The end of the home page's static <main>, inside #root.
const END_OF_MAIN = /<\/main>(?=\s*<\/div>\s*(?:<script|<\/body>))/;

// A footer an earlier call wrote right after the main, so a second call leaves exactly one.
const OLD_FOOTER = /(<\/main>)\s*<footer\b[\s\S]*?<\/footer>(?=\s*<\/div>)/;

// The structured data an earlier call wrote, so a second call leaves exactly one.
const OLD_JSON_LD = new RegExp(
  `\\s*<script type="application/ld\\+json" id="${SITE_JSON_LD_ID}">[\\s\\S]*?</script>`,
);

function unescapeHtml(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/** The page's own title and description, as the head states them. */
function pageText(html: string): { title: string; description: string } {
  const title = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1];
  const description = /<meta\s+name="description"\s+content="([^"]*)"/.exec(
    html,
  )?.[1];
  if (title === undefined || description === undefined)
    throw new Error('index.html has no title or description');
  return { title: unescapeHtml(title), description: unescapeHtml(description) };
}

/**
 * Gives dist/index.html plain links to the methodology page and the province
 * pages: the real site footer as static HTML after the static main, inside
 * #root. React replaces it with identical markup on load. With the site
 * address, it also gives the head the home page's structured data (see
 * `siteJsonLd`). Calling again replaces what was written before.
 */
export async function rewriteHome(
  outDir: string,
  renderFooter: () => string,
  siteUrl: string | null = null,
): Promise<void> {
  const file = join(outDir, 'index.html');
  const html = (await readFile(file, 'utf8'))
    .replace(OLD_FOOTER, (_m, main: string) => main)
    .replace(OLD_JSON_LD, '');
  if (!END_OF_MAIN.test(html))
    throw new Error('index.html has no main in #root');
  const withFooter = html.replace(
    END_OF_MAIN,
    () => `</main>${renderFooter()}`,
  );
  await writeFile(
    file,
    siteUrl === null
      ? withFooter
      : withFooter.replace(
          '</head>',
          () => `  ${siteJsonLd(siteUrl, pageText(html))}\n  </head>`,
        ),
  );
}
