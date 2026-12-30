import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import path from "node:path";

const output = path.resolve("out");
const read = (relative) => fs.readFileSync(path.join(output, relative), "utf8");
const files = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? files(path.join(directory, entry.name)) : [path.join(directory, entry.name)]);
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1], match[2].replaceAll("&amp;", "&")]));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map((match) => attributes(match[0]));
const metadata = (html, key) => tags(html, "meta").find((tag) => tag.name === key || tag.property === key)?.content;
const canonical = (html) => tags(html, "link").find((tag) => tag.rel === "canonical")?.href;
const models = [
  { slug: "essencial", old: "bemviver", name: "Modelo 01 — Essencial", demo: "https://landing-wellness-demo.web.app", size: 28784,
    description: "Conheça o Modelo 01 — Essencial, uma landing page elegante, objetiva e responsiva, personalizável para diferentes marcas, produtos e serviços." },
  { slug: "moderno", old: "flowdesk", name: "Modelo 02 — Moderno", demo: "https://landing-saas-demo.web.app", size: 34914,
    description: "Conheça o Modelo 02 — Moderno, uma landing page sofisticada e responsiva, com apresentação de diferenciais e opções comerciais personalizáveis." },
  { slug: "impacto", name: "Modelo 03 — Impacto", demo: "https://landing-impacto-demo.web.app", size: 18740,
    description: "Conheça o Modelo 03 — Impacto, uma landing page responsiva e personalizável, com identidade Dark Premium e presença visual marcante." },
  { slug: "pessoal", name: "Modelo 04 — Pessoal", demo: "https://landing-pessoal-demo.web.app", size: 26014,
    description: "Conheça o Modelo 04 — Pessoal, uma landing page responsiva para apresentar um profissional, sua trajetória, serviços, portfólio e contatos." },
  { slug: "institucional", name: "Modelo 05 — Institucional", demo: "https://landing-institucional-demo.web.app", size: 31442,
    description: "Conheça o Modelo 05 — Institucional, uma landing page responsiva para apresentar uma empresa, seus serviços, diferenciais, equipe e contatos." },
];
const aliases = models.filter((model) => model.old);

test("all commercial and compatibility HTML files exist and catalog has exactly five cards in numeric order", () => {
  for (const route of ["", "servicos", "como-funciona", "contato", "modelos", ...models.map((m) => `modelos/${m.slug}`), ...aliases.map((m) => `modelos/${m.old}`)]) {
    assert.ok(read(path.join(route, "index.html")).includes("<html"));
  }
  assert.ok(read("404.html").includes("<html"));
  const routeDirectories = fs.readdirSync(path.join(output, "modelos"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(output, "modelos", entry.name, "index.html")))
    .map((entry) => entry.name).sort();
  assert.deepEqual(routeDirectories, ["bemviver", "essencial", "flowdesk", "impacto", "institucional", "moderno", "pessoal"], "no unexpected model routes");
  const catalog = read("modelos/index.html");
  const positions = models.map((model) => catalog.indexOf(model.name));
  assert.ok(positions.every((position) => position >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal(tags(catalog, "h3").length, 5);
  const visibleCatalog = catalog.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  assert.equal((visibleCatalog.match(/Ver demonstração/g) || []).length, 5);
  assert.ok(!catalog.includes("Filtrar modelos por categoria") && !catalog.includes("aria-pressed"));
  assert.ok(!catalog.includes("Conhecer modelo"));
  for (const model of models) {
    assert.ok(!tags(catalog, "a").some((link) => link.href.replace(/\/$/, "") === `/modelos/${model.slug}`));
    const demos = tags(catalog, "a").filter((link) => link.href === model.demo);
    assert.equal(demos.length, 1);
    assert.equal(demos[0].target, "_blank");
    assert.equal(demos[0].rel, "noopener noreferrer");
    assert.ok(demos[0].class.includes("w-full") && demos[0].class.includes("bg-primary"));
  }
  assert.ok(tags(catalog, "a").some((link) => link.href.replace(/\/$/, "") === "/contato"), "institutional contact navigation preserved");
  assert.equal(canonical(catalog), "https://maierweb.com.br/modelos/");
  assert.ok(catalog.includes("Modelos de Landing Pages Personalizáveis | Maier Web"));
  assert.ok(!fs.existsSync(path.join(output, "design-system")));
});

test("individual model exports carry SEO, accessible images, secure demo links and correct budget links", () => {
  for (const model of models) {
    const html = read(`modelos/${model.slug}/index.html`);
    assert.equal(tags(html, "h1").length, 1);
    const url = `https://maierweb.com.br/modelos/${model.slug}/`;
    assert.equal(canonical(html), url);
    assert.equal(metadata(html, "og:url"), url);
    assert.equal(metadata(html, "og:title"), `${model.name} | Landing Page Personalizável | Maier Web`);
    assert.equal(metadata(html, "og:image"), `https://maierweb.com.br/images/templates/${model.slug}/cover.webp`);
    assert.ok(html.includes(`<title>${model.name} | Landing Page Personalizável | Maier Web</title>`));
    assert.equal(metadata(html, "description"), model.description);
    assert.equal(metadata(html, "og:description"), model.description);
    assert.ok(!metadata(html, "robots")?.includes("noindex"));
    assert.ok(tags(html, "a").some((link) => link.href === model.demo && link.target === "_blank" && link.rel === "noopener noreferrer"));
    assert.ok(tags(html, "a").some((link) => {
      const target = new URL(link.href, "https://maierweb.com.br");
      return target.pathname.replace(/\/$/, "") === "/contato" && target.searchParams.get("modelo") === model.slug;
    }));
    for (const image of tags(html, "img")) assert.ok(image.alt);
    assert.ok(html.includes("não são capturas reais"));
    assert.equal(fs.statSync(path.join(output, `images/templates/${model.slug}/cover.webp`)).size, model.size);
    for (const asset of ["cover.webp", "abstract.svg"]) {
      const relative = `images/templates/${model.slug}/${asset}`;
      assert.ok(fs.statSync(path.join(output, relative)).size > 0);
      assert.deepEqual(fs.readFileSync(path.join(output, relative)), fs.readFileSync(path.join("public", relative)));
      assert.ok(tags(html, "img").some((image) => image.src === `/${relative}`), `${model.slug} page uses ${relative}`);
    }
  }
});

test("contact export is the static shell with Suspense fallback; interactivity is covered only by simulated tests", () => {
  const html = read("contato/index.html");
  assert.ok(html.includes("Carregando formulário"));
  assert.ok(!html.includes("estará disponível em breve"));
  assert.ok(html.includes('href="mailto:franciscosmwork@outlook.com"'), "direct e-mail link");
  assert.ok(html.includes('href="https://wa.me/5551997465222"'), "direct WhatsApp link");
  assert.ok(html.includes('href="tel:+5551997465222"'), "direct phone link");
  // The active models reach the client form through serialized props.
  for (const model of models) assert.ok(html.includes(model.name), model.name);
});

test("old URLs are static link pages with canonical and noindex, not duplicate models or HTTP redirects", () => {
  assert.deepEqual(aliases.map((model) => model.old), ["bemviver", "flowdesk"]);
  for (const model of aliases) {
    const html = read(`modelos/${model.old}/index.html`);
    assert.equal(canonical(html), `https://maierweb.com.br/modelos/${model.slug}/`);
    assert.ok(metadata(html, "robots").includes("noindex"));
    assert.ok(tags(html, "a").some((link) => link.href.replace(/\/$/, "") === `/modelos/${model.slug}`));
    assert.ok(html.includes("Este modelo tem um novo endereço"));
    assert.ok(!html.includes("Características</h2>"));
  }
});

test("every exported HTML local asset and internal link resolves; old visual identities are absent", () => {
  const htmlFiles = files(output).filter((filename) => filename.endsWith(".html"));
  for (const filename of htmlFiles) {
    const html = fs.readFileSync(filename, "utf8");
    for (const match of html.matchAll(/(?:src|href)="(\/[^"#]*)"/g)) {
      const url = new URL(match[1].replaceAll("&amp;", "&"), "https://maierweb.com.br");
      const target = path.join(output, decodeURIComponent(url.pathname));
      assert.ok((fs.existsSync(target) && fs.statSync(target).isFile()) || fs.existsSync(path.join(target, "index.html")), `${filename}: ${match[1]}`);
    }
    const publicText = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, " ");
    assert.ok(!/BemViver|FlowDesk|Saúde e Bem-estar|SaaS e Tecnologia|gestão de projetos|produtividade de equipes/i.test(publicText), filename);
    assert.ok(!/images\/templates\/(?:flowdesk|bemviver)\//.test(html));
  }
  for (const old of ["flowdesk", "bemviver"]) assert.ok(!fs.existsSync(path.join(output, "images/templates", old)));
  const home = read("index.html");
  for (const model of models) assert.ok(!home.includes(model.name), "institutional Home remains separate");
  assert.ok(files(path.join(output, "_next/static")).some((filename) => filename.endsWith(".css")));
  assert.ok(files(path.join(output, "_next/static")).some((filename) => filename.endsWith(".js")));
});

test("header and footer link to the external Sobre mim landing page in a new tab", () => {
  for (const page of ["index.html", "contato/index.html"]) {
    const links = tags(read(page), "a").filter((link) => link.href === "https://franciscomaier-dev.web.app/");
    assert.equal(links.length, 2, page);
    for (const link of links) {
      assert.equal(link.target, "_blank");
      assert.equal(link.rel, "noopener noreferrer");
    }
  }
});

test("home hero exports both versions of the illustration with alternative text", () => {
  const html = read("index.html");
  const desktop = tags(html, "source").find((source) => source.srcSet === "/images/home/hero-desk.webp");
  const mobile = tags(html, "img").find((image) => image.src === "/images/home/hero-desk-mobile.webp");
  assert.ok(desktop?.media && mobile?.alt);
  for (const asset of [desktop.srcSet, mobile.src]) assert.ok(fs.statSync(path.join(output, asset)).size > 0);
});

const systemRoute = "/servicos/escritorio-contabil";
const systemDemo = "https://escritorio-contabil-demo.web.app/";
const visible = (html) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
const linksTo = (html, route) => tags(visible(html), "a").filter((link) => link.href.replace(/\/$/, "") === route);

test("carrossel da Home tem os dois slides, um único h1 e leva à página do sistema", () => {
  const html = read("index.html");
  assert.equal((html.match(/aria-roledescription="slide"/g) || []).length, 2);
  assert.equal(tags(html, "h1").length, 1);
  assert.equal(linksTo(html, systemRoute).length, 2, "botão e imagem");
  assert.equal(linksTo(html, systemDemo.slice(0, -1)).length, 0, "a demonstração só abre pela página do sistema");
});

test("Serviços apresenta o sistema e os modelos; Modelos sai do menu e do rodapé", () => {
  const services = read("servicos/index.html");
  assert.equal(linksTo(services, systemRoute).length, 1);
  assert.equal(linksTo(services, "/modelos").length, 1);
  assert.equal((visible(services).match(/<section\b/g) ?? []).length, 2, "só a apresentação e as soluções");
  for (const page of ["index.html", "contato/index.html", "como-funciona/index.html", "modelos/index.html"]) {
    assert.equal(linksTo(read(page), "/modelos").length, 0, page);
  }
  assert.ok(!read("modelos/index.html").includes(systemDemo));
});

test("página do sistema contábil tem SEO, imagem, demonstração em nova aba e orçamento já selecionado", () => {
  const html = read("servicos/escritorio-contabil/index.html");
  assert.equal(canonical(html), "https://maierweb.com.br/servicos/escritorio-contabil/");
  assert.equal(tags(html, "h1").length, 1);
  const demos = linksTo(html, systemDemo.slice(0, -1));
  assert.equal(demos.length, 2);
  for (const demo of demos) {
    assert.equal(demo.target, "_blank");
    assert.equal(demo.rel, "noopener noreferrer");
  }
  assert.ok(tags(visible(html), "a").some((link) => /^\/contato\/?\?servico=contabilidade$/.test(link.href)));
  assert.ok(tags(html, "img").find((item) => item.src === "/images/sistemas/escritorio-contabil.webp")?.alt);
  assert.ok(fs.statSync(path.join(output, new URL(metadata(html, "og:image")).pathname)).size > 0);
});
