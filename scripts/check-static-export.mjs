import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const output = "out";
const requiredHTML = [
  "index.html",
  "404.html",
  "servicos/index.html",
  "modelos/index.html",
  "como-funciona/index.html",
  "contato/index.html",
  "modelos/essencial/index.html",
  "modelos/moderno/index.html",
  "modelos/impacto/index.html",
  "modelos/pessoal/index.html",
  "modelos/institucional/index.html",
  "demos/pessoal/index.html",
  "demos/institucional/index.html",
  "modelos/bemviver/index.html",
  "modelos/flowdesk/index.html",
];
// Páginas comerciais (canonical próprio, indexáveis) e aliases históricos (noindex).
const commercialSlugs = ["essencial", "moderno", "impacto", "pessoal", "institucional"];
const aliasTargets = { bemviver: "essencial", flowdesk: "moderno" };
const requiredAssets = commercialSlugs.flatMap((slug) => [
  `images/templates/${slug}/cover.webp`,
  `images/templates/${slug}/abstract.svg`,
]);

function assert(condition, message) {
  if (!condition) throw new Error(`Exportação estática inválida: ${message}`);
}

function nonEmptyFile(file) {
  return existsSync(file) && statSync(file).isFile() && statSync(file).size > 0;
}

function filesIn(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(file) : [file];
  });
}

for (const relative of requiredHTML) {
  const file = join(output, relative);
  assert(nonEmptyFile(file), `${file} ausente ou vazio`);
  const html = readFileSync(file, "utf8");
  assert(/<html[\s>]/i.test(html), `${file} não contém HTML`);
  for (const match of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"?#]+)[^"\s]*"/g)) {
    const asset = join(output, decodeURIComponent(match[1]));
    assert(nonEmptyFile(asset), `asset referenciado por ${file} ausente: ${asset}`);
  }
  console.log(`OK ${file} (${statSync(file).size} bytes)`);
}

for (const relative of requiredAssets) {
  const file = join(output, relative);
  assert(nonEmptyFile(file), `${file} ausente ou vazio`);
  assert(readFileSync(file).equals(readFileSync(join("public", relative))), `${file} difere de public/${relative}`);
}
console.log(`OK ${requiredAssets.length} recursos gráficos dos modelos.`);

const canonicalOf = (html) => html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1];
const hasNoindex = (html) => /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html);
for (const slug of commercialSlugs) {
  const html = readFileSync(join(output, "modelos", slug, "index.html"), "utf8");
  assert(canonicalOf(html) === `https://landing-catalog.web.app/modelos/${slug}/`, `canonical incorreto em modelos/${slug}`);
  assert(!hasNoindex(html), `modelos/${slug} não deve ter noindex`);
}
for (const [alias, slug] of Object.entries(aliasTargets)) {
  const html = readFileSync(join(output, "modelos", alias, "index.html"), "utf8");
  assert(canonicalOf(html) === `https://landing-catalog.web.app/modelos/${slug}/`, `canonical incorreto em modelos/${alias}`);
  assert(hasNoindex(html), `modelos/${alias} deve ter noindex`);
}
console.log("OK canonical e noindex das páginas de modelos e aliases.");

const assets = filesIn(join(output, "_next", "static"));
const cssFiles = assets.filter((file) => file.endsWith(".css") && nonEmptyFile(file));
const jsFiles = assets.filter((file) => file.endsWith(".js") && nonEmptyFile(file));
assert(cssFiles.length > 0, "nenhum CSS compilado");
assert(jsFiles.length > 0, "nenhum JavaScript compilado");
const css = cssFiles.map((file) => readFileSync(file, "utf8")).join("\n");
assert(!/@theme\b/.test(css), "@theme não foi processado pelo Tailwind");
assert(css.includes(".text-heading-1") && css.includes(".bg-surface"), "utilitários do design system ausentes");
if (process.env.INCLUDE_DESIGN_SYSTEM !== "true") {
  assert(!existsSync(join(output, "design-system")) && !existsSync(join(output, "design-system.html")), "demonstração do Design System presente no build comercial");
}
console.log(`OK ${cssFiles.length} CSS e ${jsFiles.length} JavaScript; assets e design system verificados.`);
