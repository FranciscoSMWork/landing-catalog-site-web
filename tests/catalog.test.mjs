import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import path from "node:path";
import Module, { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Exercise the real TypeScript components without adding a test dependency.
// Hooks/navigation below are simulated; these are not browser or hydration tests.
const require = createRequire(import.meta.url);
const root = process.cwd();
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;
let query = new URLSearchParams();
let state = [];
let cursor = 0;
let filter = "todos";
Module._resolveFilename = function (request, ...args) {
  return originalResolve.call(this, request.startsWith("@/") ? path.join(root, "src", request.slice(2)) : request, ...args);
};
for (const extension of [".ts", ".tsx"]) {
  require.extensions[extension] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, filename);
}
require.extensions[".css"] = (module) => { module.exports = { default: new Proxy({}, { get: (_, key) => String(key) }) }; };
Module._load = function (request, parent, ...args) {
  if (parent?.filename.endsWith("ContactForm.tsx")) {
    if (request === "next/navigation") return { useSearchParams: () => query };
    if (request === "react") return { ...React, useState: (initial) => {
      const index = cursor++;
      if (!(index in state)) state[index] = initial;
      return [state[index], (value) => { state[index] = typeof value === "function" ? value(state[index]) : value; }];
    } };
  }
  if (parent?.filename.endsWith("TemplateFilters.tsx") && request === "react") {
    return { ...React, useState: () => [filter, (value) => { filter = value; }] };
  }
  return originalLoad.call(this, request, parent, ...args);
};
const { templates } = require("../src/data/templates.ts");
const lib = require("../src/lib/templates.ts");
const route = require("../src/app/modelos/[slug]/page.tsx");
const { ContactForm } = require("../src/components/contact/ContactForm.tsx");
const { TemplateFilters } = require("../src/components/templates/TemplateFilters.tsx");
const models = lib.getActiveTemplates(templates).map(({ slug, name }) => ({ slug, name }));
// Independent source of truth for the current commercial catalog: a wrong
// registration must fail here instead of being echoed back by the data itself.
const expected = [
  { id: "bemviver", slug: "essencial", name: "Modelo 01 — Essencial", category: "minimalista", label: "Elegante e minimalista", demo: "https://landing-wellness-demo.web.app" },
  { id: "flowdesk", slug: "moderno", name: "Modelo 02 — Moderno", category: "moderno", label: "Dinâmico e sofisticado", demo: "https://landing-saas-demo.web.app" },
  { id: "impacto", slug: "impacto", name: "Modelo 03 — Impacto", category: "dark", label: "Dark Premium", demo: "https://landing-impacto-demo.web.app" },
  { id: "pessoal", slug: "pessoal", name: "Modelo 04 — Pessoal", category: "pessoal", label: "Página pessoal", demo: "https://landing-catalog.web.app/demos/pessoal/" },
  { id: "institucional", slug: "institucional", name: "Modelo 05 — Institucional", category: "institucional", label: "Institucional para empresas", demo: "https://landing-catalog.web.app/demos/institucional/" },
];
function nodes(element, result = []) {
  if (element && typeof element === "object" && element.props) {
    result.push(element);
    for (const child of React.Children.toArray(element.props.children)) nodes(child, result);
  }
  return result;
}
function form(parameter) {
  query = new URLSearchParams(parameter);
  state = [];
  const element = ContactForm({ models });
  return { element, render: () => { cursor = 0; return nodes(element.type(element.props)); } };
}

test("five available models in numeric registration order, unique records and original demo URLs", () => {
  assert.deepEqual(templates.map((t) => t.name), expected.map((m) => m.name));
  assert.deepEqual(templates.map((t) => t.id), expected.map((m) => m.id), "historical IDs preserved");
  assert.deepEqual(lib.getTemplateSlugs(templates), expected.map((m) => m.slug));
  assert.equal(new Set(templates.map((t) => t.id)).size, templates.length);
  assert.equal(new Set(templates.map((t) => t.slug)).size, templates.length);
  assert.equal(lib.getActiveTemplates(templates).length, 5);
  assert.deepEqual(templates.map((t) => t.demoUrl), expected.map((m) => m.demo));
  assert.deepEqual(templates.map((t) => t.category), expected.map((m) => m.category));
  assert.deepEqual(lib.templateCategoryLabels, Object.fromEntries(expected.map((m) => [m.category, m.label])));
  for (const t of templates) {
    assert.ok(!/saúde|bem-estar|saas|software|gestão de projetos/i.test([t.name, t.description, ...t.details, ...t.features].join(" ")));
    for (const asset of [t.thumbnail, ...t.images]) assert.ok(fs.statSync(path.join(root, "public", asset)).size > 0);
  }
});

test("Impacto is registered as Modelo 03 with dark style, own assets, demo and lookups", () => {
  const impacto = lib.getTemplateBySlug(templates, "impacto");
  assert.ok(impacto);
  assert.equal(impacto.id, "impacto");
  assert.equal(impacto.slug, "impacto");
  assert.equal(impacto.name, "Modelo 03 — Impacto");
  assert.equal(impacto.category, "dark");
  assert.equal(lib.templateCategoryLabels[impacto.category], "Dark Premium");
  assert.equal(impacto.demoUrl, "https://landing-impacto-demo.web.app");
  assert.equal(impacto.active, true);
  assert.equal(impacto.thumbnail, "/images/templates/impacto/cover.webp");
  assert.deepEqual(impacto.images, ["/images/templates/impacto/abstract.svg"]);
  assert.ok(impacto.seoDescription.includes("Modelo 03 — Impacto"));
  assert.deepEqual(lib.filterTemplatesByCategory(templates, "dark").map((t) => t.slug), ["impacto"]);
  assert.deepEqual(lib.filterTemplatesByCategory(templates, "minimalista").map((t) => t.slug), ["essencial"]);
  assert.deepEqual(lib.filterTemplatesByCategory(templates, "moderno").map((t) => t.slug), ["moderno"]);
  assert.equal(lib.filterTemplatesByCategory(templates, "todos").length, 5);
  assert.equal(lib.resolveTemplateSlug("impacto"), "impacto");
  assert.ok(!Object.values(lib.templateSlugAliases).includes("impacto"), "new model needs no alias");
  assert.deepEqual(lib.templateSlugAliases, { bemviver: "essencial", flowdesk: "moderno" });
});

test("Pessoal and Institucional are registered as Modelos 04 and 05 with own category, assets and demos", () => {
  for (const [slug, name, category, label] of [
    ["pessoal", "Modelo 04 — Pessoal", "pessoal", "Página pessoal"],
    ["institucional", "Modelo 05 — Institucional", "institucional", "Institucional para empresas"],
  ]) {
    const model = lib.getTemplateBySlug(templates, slug);
    assert.ok(model);
    assert.equal(model.name, name);
    assert.equal(model.category, category);
    assert.equal(lib.templateCategoryLabels[model.category], label);
    assert.equal(model.thumbnail, `/images/templates/${slug}/cover.webp`);
    assert.deepEqual(model.images, [`/images/templates/${slug}/abstract.svg`]);
    assert.equal(model.demoUrl, `https://landing-catalog.web.app/demos/${slug}/`);
    assert.ok(model.seoDescription.includes(name));
    assert.ok(fs.statSync(path.join(root, "public", "demos", slug, "index.html")).size > 0, "demo page is shipped with the site");
    assert.deepEqual(lib.filterTemplatesByCategory(templates, category).map((t) => t.slug), [slug]);
    assert.ok(!Object.values(lib.templateSlugAliases).includes(slug), "new model needs no alias");
  }
});

test("empty catalog yields no models, slugs, aliases or lookups", () => {
  assert.deepEqual(lib.getActiveTemplates([]), []);
  assert.deepEqual(lib.getTemplateSlugs([]), []);
  assert.deepEqual(lib.getTemplateAliases([]), []);
  for (const slug of ["essencial", "moderno", "impacto", "bemviver", "flowdesk"]) assert.equal(lib.getTemplateBySlug([], slug), undefined);
  assert.deepEqual(lib.filterTemplatesByCategory([], "dark"), []);
});

test("aliases resolve to a single active model; unknown, inherited and inactive identifiers fail", () => {
  for (const [old, slug] of Object.entries(lib.templateSlugAliases)) {
    assert.equal(lib.getTemplateBySlug(templates, old), lib.getTemplateBySlug(templates, slug));
  }
  assert.equal(lib.getTemplateBySlug(templates, "bemviver").name, "Modelo 01 — Essencial");
  assert.equal(lib.getTemplateBySlug(templates, "flowdesk").name, "Modelo 02 — Moderno");
  assert.deepEqual(lib.getTemplateAliases(templates), ["bemviver", "flowdesk"]);
  // Deactivating only Impacto removes it everywhere without affecting the others.
  const withoutImpacto = templates.map((t) => (t.slug === "impacto" ? { ...t, active: false } : t));
  assert.deepEqual(lib.getTemplateSlugs(withoutImpacto), ["essencial", "moderno", "pessoal", "institucional"]);
  assert.equal(lib.getTemplateBySlug(withoutImpacto, "impacto"), undefined);
  assert.deepEqual(lib.getTemplateAliases(withoutImpacto), ["bemviver", "flowdesk"]);
  assert.deepEqual(lib.filterTemplatesByCategory(lib.getActiveTemplates(withoutImpacto), "dark"), []);
  for (const slug of ["unknown", "constructor", "__proto__", "toString", "__empty__"]) assert.equal(lib.getTemplateBySlug(templates, slug), undefined);
  const inactive = templates.map((t) => ({ ...t, active: false }));
  assert.deepEqual(lib.getTemplateSlugs(inactive), []);
  assert.deepEqual(lib.getTemplateAliases(inactive), []);
  assert.equal(lib.getTemplateBySlug(inactive, "bemviver"), undefined);
});

test("public catalog renders the five models in order without mounted or hidden category filters", () => {
  const Catalog = require("../src/app/modelos/page.tsx").default;
  const html = renderToStaticMarkup(React.createElement(Catalog));
  const positions = expected.map((m) => html.indexOf(m.name));
  assert.ok(positions.every((position) => position >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.ok(!html.includes("Filtrar modelos") && !html.includes("aria-pressed"));
  assert.equal((html.match(/<h3[ >]/g) || []).length, 5);
  assert.equal((html.match(/Ver demonstração/g) || []).length, 5);
  assert.ok(!html.includes("Conhecer modelo"));
  for (const template of templates) {
    assert.ok(!new RegExp(`href="/modelos/${template.slug}/?"`).test(html));
    assert.ok(html.includes(template.demoUrl));
  }
  assert.ok(!/<a\b[^>]*>(?:(?!<\/a>).)*<a\b/s.test(html), "no nested anchors");
});

test("cards have exactly one full-width primary demo CTA, with no implicit detail links", () => {
  const { TemplateCard } = require("../src/components/templates/TemplateCard.tsx");
  // A future registration must inherit the same generic behavior.
  const future = { ...templates[0], id: "test-only", slug: "test-only", name: "Modelo de teste", demoUrl: "https://example.com/demo" };
  for (const template of [...templates, future]) {
    const html = renderToStaticMarkup(React.createElement(TemplateCard, { template }));
    const anchors = [...html.matchAll(/<a\b[^>]*>/g)];
    assert.equal(anchors.length, 1);
    assert.ok(anchors[0][0].includes(`href="${template.demoUrl}"`));
    assert.ok(anchors[0][0].includes('target="_blank"'));
    assert.ok(anchors[0][0].includes('rel="noopener noreferrer"'));
    for (const style of ["w-full", "min-h-12", "bg-primary", "text-primary-foreground", "hover:bg-primary-hover", "focus-visible:outline-2"]) assert.ok(anchors[0][0].includes(style));
    assert.ok(html.includes("Ver demonstração") && !html.includes("Conhecer modelo"));
    assert.ok(!html.includes('href="/modelos/'));
    assert.ok(html.includes("abre em nova aba"));
    assert.ok(html.includes('aria-hidden="true"'));
    assert.ok(html.includes("flex-1") && html.includes("h-full"));
  }
  const withoutDemo = renderToStaticMarkup(React.createElement(TemplateCard, { template: { ...templates[0], demoUrl: undefined } }));
  assert.ok(!withoutDemo.includes("<a "), "do not invent a fallback destination without a demo");
});

test("reusable style filters still support all, selected category, empty state and reset", () => {
  const items = templates.map((t) => ({ id: t.id, category: t.category, content: t.name }));
  const render = (source = items) => nodes(TemplateFilters({ items: source, emptyState: "empty" }));
  filter = "todos";
  assert.equal(render().filter((n) => n.type === "li").length, 5);
  render().find((n) => n.props.children === lib.templateCategoryLabels.minimalista).props.onClick();
  assert.equal(filter, "minimalista");
  assert.equal(render().filter((n) => n.type === "li").length, 1);
  render().find((n) => n.props.children === "Dark Premium").props.onClick();
  assert.equal(filter, "dark");
  const dark = render();
  assert.deepEqual(dark.filter((n) => n.type === "li").map((n) => n.props.children), ["Modelo 03 — Impacto"]);
  assert.ok(dark.some((n) => n.props.role === "status" && n.props.children.includes("Dark Premium")));
  const empty = render(items.filter((i) => i.category === "moderno"));
  empty.find((n) => n.props.children === "Visualizar todos os modelos").props.onClick();
  assert.equal(filter, "todos");
  assert.equal(render().filter((n) => n.type === "li").length, 5);
  assert.deepEqual(lib.filterTemplatesByCategory(items, "moderno").map((i) => i.id), [templates[1].id]);
  assert.deepEqual(lib.filterTemplatesByCategory(items, "dark").map((i) => i.id), ["impacto"]);
});

test("contact resolves new/old query parameters without assigning a service from style", () => {
  for (const [slug, name, resolved] of [
    ["essencial", "Modelo 01 — Essencial", "essencial"], ["bemviver", "Modelo 01 — Essencial", "essencial"],
    ["moderno", "Modelo 02 — Moderno", "moderno"], ["flowdesk", "Modelo 02 — Moderno", "moderno"],
    ["impacto", "Modelo 03 — Impacto", "impacto"],
    ["pessoal", "Modelo 04 — Pessoal", "pessoal"],
    ["institucional", "Modelo 05 — Institucional", "institucional"],
  ]) {
    const { element, render } = form(`modelo=${slug}`);
    assert.equal(element.props.model.name, name);
    assert.equal(element.props.model.slug, resolved);
    assert.equal(element.props.initialService, "");
    const fields = render();
    assert.equal(fields.find((n) => n.props.id === "contact-model").props.value, resolved);
    // Options are generated from the active models passed by props, in catalog order.
    const options = fields.filter((n) => n.type === "option" && n.props.value !== "" && expected.some((m) => m.slug === n.props.value));
    assert.deepEqual(options.map((n) => [n.props.value, n.props.children]), expected.map((m) => [m.slug, m.name]));
    assert.ok(fields.some((n) => n.type === "p" && React.Children.toArray(n.props.children).some((c) => c?.props?.children === name)), "chosen model summary");
    assert.deepEqual(fields.filter((n) => n.props.type === "submit").map((n) => [n.props.value, Boolean(n.props.disabled)]), [["whatsapp", false], ["email", false]]);
    assert.equal(fields.find((n) => n.props.name === "projectType").props.defaultValue, "");
  }
  for (const parameter of ["", "modelo=invalid", "modelo=constructor", "modelo=Impacto", "modelo=impacto-dark"]) {
    const { element } = form(parameter);
    assert.equal(element.props.model, undefined);
    assert.equal(element.props.initialService, "");
  }
  const { element } = form("modelo=flowdesk&servico=campanhas");
  assert.equal(element.props.initialService, "campanhas");
  const impacto = form("modelo=impacto&servico=empresas").element;
  assert.equal(impacto.props.model.slug, "impacto");
  assert.equal(impacto.props.initialService, "empresas");
  // Distinct keys remount the fields when the query changes (form reset).
  assert.notEqual(form("modelo=impacto").element.key, form("modelo=moderno").element.key);
});

test("model can be changed and cleared manually; service is independent and submit sends a prefilled WhatsApp or e-mail message", () => {
  const { render } = form("modelo=essencial&servico=empresas");
  let fields = render();
  fields.find((n) => n.props.id === "contact-model").props.onChange({ currentTarget: { value: "moderno" } });
  fields = render();
  assert.equal(fields.find((n) => n.props.id === "contact-model").props.value, "moderno");
  assert.ok(fields.some((n) => n.props.children === models[1].name));
  const service = fields.find((n) => n.props.name === "projectType");
  assert.equal(service.props.defaultValue, "empresas");
  assert.ok(!service.props.disabled && service.props.value === undefined && service.props.onChange);
  service.props.onChange({ currentTarget: { name: "projectType", value: "campanhas" } });
  fields.find((n) => n.props.id === "contact-model").props.onChange({ currentTarget: { value: "impacto" } });
  assert.equal(render().find((n) => n.props.id === "contact-model").props.value, "impacto");
  fields.find((n) => n.props.id === "contact-model").props.onChange({ currentTarget: { value: "" } });
  assert.equal(render().find((n) => n.props.id === "contact-model").props.value, "");
  let prevented = false;
  const opened = [];
  globalThis.window = { open: (...args) => opened.push(args), location: { href: "" } };
  const field = (name, value, valid = true) => ({ name, value, required: name !== "whatsapp", validity: { typeMismatch: false }, checkValidity: () => valid, focus() { this.focused = true; } });
  const submit = (values, channel, invalid = []) => {
    const elements = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, field(name, value, !invalid.includes(name))]));
    render().find((n) => n.type === "form").props.onSubmit({
      preventDefault: () => { prevented = true; },
      currentTarget: { elements: { namedItem: (name) => elements[name] ?? null } },
      nativeEvent: { submitter: { value: channel } },
    });
    return elements;
  };
  const values = { name: "Ana", email: "ana@exemplo.com", whatsapp: "", projectType: "empresas", description: "Site para minha clínica" };
  const invalid = submit({ ...values, name: "" }, "whatsapp", ["name"]);
  assert.ok(prevented);
  assert.equal(opened.length, 0, "invalid form does not send");
  assert.ok(invalid.name.focused, "first invalid field receives focus");
  submit(values, "whatsapp");
  assert.equal(opened.length, 1);
  const url = new URL(opened[0][0]);
  assert.equal(url.origin + url.pathname, "https://wa.me/5551997465222");
  const text = url.searchParams.get("text");
  assert.ok(text.includes("Nome: Ana") && text.includes("Tipo de projeto: Site empresarial") && text.includes("Site para minha clínica"));
  assert.ok(!text.includes("WhatsApp:"), "empty optional field is omitted");
  submit(values, "email");
  assert.ok(globalThis.window.location.href.startsWith("mailto:franciscosmwork@outlook.com?subject="));
  assert.ok(decodeURIComponent(globalThis.window.location.href).includes("E-mail: ana@exemplo.com"));
  delete globalThis.window;
});

test("static routes, canonical, OG and compatibility pages work without duplicated commercial content", async () => {
  assert.deepEqual(route.generateStaticParams().map((p) => p.slug), ["essencial", "moderno", "impacto", "pessoal", "institucional", "bemviver", "flowdesk"]);
  for (const slug of route.generateStaticParams().map((p) => p.slug)) {
    const template = lib.getTemplateBySlug(templates, slug);
    const props = { params: Promise.resolve({ slug }) };
    const metadata = await route.generateMetadata(props);
    assert.equal(metadata.alternates.canonical, `https://landing-catalog.web.app/modelos/${template.slug}/`);
    assert.ok(metadata.title.startsWith(template.name));
    assert.equal(metadata.openGraph.images[0].url, `https://landing-catalog.web.app${template.thumbnail}`);
    const html = renderToStaticMarkup(await route.default(props));
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
    if (slug !== template.slug) {
      assert.equal(metadata.robots.index, false);
      assert.ok(new RegExp(`href="/modelos/${template.slug}/?"`).test(html));
      assert.ok(!html.includes("Características</h2>"));
    } else {
      assert.equal(metadata.robots, undefined);
      assert.ok(html.includes(`/contato?modelo=${slug}`));
      assert.ok(html.includes('target="_blank" rel="noopener noreferrer"'));
      assert.ok(html.includes("não são capturas reais"));
    }
  }
  const impacto = await route.generateMetadata({ params: Promise.resolve({ slug: "impacto" }) });
  const description = "Conheça o Modelo 03 — Impacto, uma landing page responsiva e personalizável, com identidade Dark Premium e presença visual marcante.";
  assert.equal(impacto.title, "Modelo 03 — Impacto | Landing Page Personalizável | Estúdio Web");
  assert.equal(impacto.description, description);
  assert.equal(impacto.alternates.canonical, "https://landing-catalog.web.app/modelos/impacto/");
  assert.equal(impacto.openGraph.title, impacto.title);
  assert.equal(impacto.openGraph.description, description);
  assert.equal(impacto.openGraph.url, "https://landing-catalog.web.app/modelos/impacto/");
  assert.equal(impacto.openGraph.images[0].url, "https://landing-catalog.web.app/images/templates/impacto/cover.webp");
  assert.equal(impacto.robots, undefined);
  const impactoHtml = renderToStaticMarkup(await route.default({ params: Promise.resolve({ slug: "impacto" }) }));
  assert.ok(impactoHtml.includes('href="/contato?modelo=impacto"'));
  assert.ok(impactoHtml.includes('href="https://landing-impacto-demo.web.app"'));
  assert.ok(impactoHtml.includes("/images/templates/impacto/abstract.svg"));
  assert.ok(impactoHtml.includes("Dark Premium"));
  for (const method of [route.default, route.generateMetadata]) {
    await assert.rejects(() => method({ params: Promise.resolve({ slug: "unknown" }) }), (error) => error.digest === "NEXT_HTTP_ERROR_FALLBACK;404");
  }
});
