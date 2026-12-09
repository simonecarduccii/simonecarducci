// node tools/test_admin_struttura.js
// The portfolio admin must not expose any Bohème landing section (it lives on bohememag.it/admin).
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const dir = path.join(__dirname, "..", "admin");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(dir, "struttura.js"), "utf8"), ctx);
const S = ctx.window.STRUTTURA;
const ids = S.map((n) => n.id);
for (const id of ["header-footer", "home", "pagine", "about", "libreria", "impostazioni"]) assert.ok(ids.includes(id), `missing section ${id}`);
assert.ok(!ids.includes("landing"), "landing section still in navigation");
const walk = (nodes, f) => nodes.forEach((n) => { f(n); walk(n.children || [], f); });
walk(S, (n) => { assert.ok(!n.landingPost, `${n.id} has landingPost`); assert.notStrictEqual(n.page, "boheme-landing-page.html"); });

const js = fs.readFileSync(path.join(dir, "admin.js"), "utf8");
for (const w of ["landingPost", "landingTexts", "LANDING_FILE", "LANDING_PAGE", "layoutPanel", "aggiorna-layout"]) assert.ok(!js.includes(w), `admin.js still mentions ${w}`);
assert.ok(js.includes("LandingAdmin.unseal") && js.includes("LandingAdmin.seal"), "access-code login must stay");
console.log("ok");
