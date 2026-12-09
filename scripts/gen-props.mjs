// Lee las props de cada componente en React y genera src/demo/props.json para el sitio de documentación.
// Uso: node scripts/gen-props.mjs
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "src/demo/catalog.json"), "utf8"));
const out = {};

const jsdoc = (node) => ts.getJSDocCommentsAndTags(node).map((d) => (typeof d.comment === "string" ? d.comment : "")).join(" ").trim();

for (const c of catalog.components) {
  const file = path.join(root, "src/components", c.slug, `${c.name}.tsx`);
  if (!fs.existsSync(file)) continue;
  const src = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const props = [];
  const defaults = {};
  let extendsText = [];
  let summary = "";
  ts.forEachChild(src, (n) => {
    if (ts.isInterfaceDeclaration(n) && n.name.text === `${c.name}Props`) {
      for (const h of n.heritageClauses ?? []) for (const t of h.types) extendsText.push(t.getText(src));
      for (const m of n.members) {
        if (!ts.isPropertySignature(m) && !ts.isMethodSignature(m)) continue;
        const type = m.type ? m.type.getText(src).replace(/\s+/g, " ") : ts.isMethodSignature(m) ? "función" : "";
        props.push({ name: m.name.getText(src), type, optional: !!m.questionToken, doc: jsdoc(m) });
      }
    }
    if (ts.isFunctionDeclaration(n) && n.name?.text === c.name) {
      summary = jsdoc(n);
      const p = n.parameters[0];
      if (p && ts.isObjectBindingPattern(p.name))
        for (const el of p.name.elements) if (el.initializer && !el.dotDotDotToken) defaults[el.name.getText(src)] = el.initializer.getText(src).replace(/\s+/g, " ");
    }
  });
  const base = [
    { name: "accent", type: "string", optional: true, doc: "Color de marca. Se derivan un tono claro y uno oscuro automáticamente." },
    { name: "skin", type: '"dia" | "noche"', optional: true, doc: "Versión de día o de noche." },
    { name: "className", type: "string", optional: true, doc: "Clases extra para el contenedor." },
    { name: "style", type: "CSSProperties", optional: true, doc: "Estilos en línea para el contenedor." },
  ];
  const all = [...props, ...(extendsText.some((t) => t.includes("ChispaBaseProps")) ? base.filter((b) => !props.some((p) => p.name === b.name)) : [])];
  for (const p of all) if (defaults[p.name] !== undefined) p.default = defaults[p.name];
  const html = extendsText.map((t) => /HTMLAttributes<(\w+)/.exec(t)?.[1]).filter(Boolean);
  out[c.slug] = { summary, props: all, passesHtml: html.length ? html[0].replace(/^HTML|Element$/g, "").toLowerCase() : null };
}
fs.writeFileSync(path.join(root, "src/demo/props.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`props.json: ${Object.keys(out).length} componentes`);
