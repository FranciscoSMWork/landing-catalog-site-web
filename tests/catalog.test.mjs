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

test("two available models in numeric registration order, unique records and original demo URLs", () => {
  assert.deepEqual(templates.map((t) => t.name), ["Modelo 01 — Essencial", "Modelo 02 — Moderno"]);
  assert.deepEqual(lib.getTemplateSlugs(templates), ["essencial", "moderno"]);
  assert.equal(new Set(templates.map((t) => t.id)).size, 2);
  assert.equal(lib.getActiveTemplates(templates).length, 2);
  assert.deepEqual(templates.map((t) => t.demoUrl), ["https://landing-wellness-demo.web.app", "https://landing-saas-demo.web.app"]);
  for (const t of templates) {
    assert.ok(!/saúde|bem-estar|saas|software|gestão de projetos/i.test([t.name, t.description, ...t.details, ...t.features].join(" ")));
    for (const asset of [t.thumbnail, ...t.images]) assert.ok(fs.statSync(path.join(root, "public", asset)).size > 0);
  }
});

test("aliases resolve to a single active model; unknown, inherited and inactive identifiers fail", () => {
  for (const [old, slug] of Object.entries(lib.templateSlugAliases)) {
    assert.equal(lib.getTemplateBySlug(templates, old), lib.getTemplateBySlug(templates, slug));
  }
  for (const slug of ["unknown", "constructor", "__proto__", "toString", "__empty__"]) assert.equal(lib.getTemplateBySlug(templates, slug), undefined);
  const inactive = templates.map((t) => ({ ...t, active: false }));
  assert.deepEqual(lib.getTemplateSlugs(inactive), []);
  assert.deepEqual(lib.getTemplateAliases(inactive), []);
  assert.equal(lib.getTemplateBySlug(inactive, "bemviver"), undefined);
});

test("public catalog renders both models without mounted or hidden category filters", () => {
  const Catalog = require("../src/app/modelos/page.tsx").default;
  const html = renderToStaticMarkup(React.createElement(Catalog));
  assert.ok(html.indexOf(templates[0].name) < html.indexOf(templates[1].name));
  assert.ok(!html.includes("Filtrar modelos") && !html.includes("aria-pressed"));
  assert.equal((html.match(/<h3[ >]/g) || []).length, 2);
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
  assert.equal(render().filter((n) => n.type === "li").length, 2);
  render().find((n) => n.props.children === lib.templateCategoryLabels.minimalista).props.onClick();
  assert.equal(filter, "minimalista");
  assert.equal(render().filter((n) => n.type === "li").length, 1);
  const empty = render(items.filter((i) => i.category === "moderno"));
  empty.find((n) => n.props.children === "Visualizar todos os modelos").props.onClick();
  assert.equal(filter, "todos");
  assert.equal(render().filter((n) => n.type === "li").length, 2);
  assert.deepEqual(lib.filterTemplatesByCategory(items, "moderno").map((i) => i.id), [templates[1].id]);
});

test("contact resolves new/old query parameters without assigning a service from style", () => {
  for (const [slug, name] of [["essencial", models[0].name], ["bemviver", models[0].name], ["moderno", models[1].name], ["flowdesk", models[1].name]]) {
    const { element, render } = form(`modelo=${slug}`);
    assert.equal(element.props.model.name, name);
    assert.equal(element.props.initialService, "");
    const fields = render();
    assert.equal(fields.find((n) => n.props.id === "contact-model").props.value, element.props.model.slug);
    assert.ok(fields.some((n) => n.props.type === "submit" && n.props.disabled));
    assert.equal(fields.find((n) => n.props.name === "projectType").props.defaultValue, "");
  }
  for (const parameter of ["", "modelo=invalid", "modelo=constructor"]) {
    const { element } = form(parameter);
    assert.equal(element.props.model, undefined);
    assert.equal(element.props.initialService, "");
  }
  const { element } = form("modelo=flowdesk&servico=campanhas");
  assert.equal(element.props.initialService, "campanhas");
});

test("model can be changed and cleared manually; service is independent and submit prevented", () => {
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
  fields.find((n) => n.props.id === "contact-model").props.onChange({ currentTarget: { value: "" } });
  assert.equal(render().find((n) => n.props.id === "contact-model").props.value, "");
  let prevented = false;
  fields.find((n) => n.type === "form").props.onSubmit({ preventDefault: () => { prevented = true; } });
  assert.ok(prevented);
});

test("static routes, canonical, OG and compatibility pages work without duplicated commercial content", async () => {
  assert.deepEqual(route.generateStaticParams().map((p) => p.slug), ["essencial", "moderno", "bemviver", "flowdesk"]);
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
  for (const method of [route.default, route.generateMetadata]) {
    await assert.rejects(() => method({ params: Promise.resolve({ slug: "unknown" }) }), (error) => error.digest === "NEXT_HTTP_ERROR_FALLBACK;404");
  }
});
