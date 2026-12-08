// node tools/test_landing_admin.js
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const L = require("../admin/landing.js");

const html = fs.readFileSync(path.join(__dirname, "..", "boheme-landing-page.html"), "utf8");
const texts = L.readTexts(html);
assert.strictEqual(texts.length, 16);

const lead = texts.find((t) => t.key === "apertura");
const out = L.applyTexts(html, [{ key: "apertura", before: lead.text, after: "Nuovo <testo> & altro" }]);
assert.strictEqual(L.readTexts(out).find((t) => t.key === "apertura").text, "Nuovo <testo> & altro");
assert.ok(out.includes("Nuovo &lt;testo&gt; &amp; altro"));
assert.strictEqual(out.replace("Nuovo &lt;testo&gt; &amp; altro", lead.text), html); // nient'altro cambia

// modificato nel frattempo: non si sovrascrive
assert.throws(() => L.applyTexts(out, [{ key: "apertura", before: lead.text, after: "mio" }]), /cambiato nel frattempo/);
assert.throws(() => L.applyTexts(html, [{ key: "non-esiste", before: "a", after: "b" }]), /non trovo/);

(async () => {
  const sealed = await L.seal("github_pat_di_prova", "codice-di-prova");
  assert.ok(!sealed.includes("github_pat") && !sealed.includes("codice-di-prova"));
  assert.strictEqual(await L.unseal(sealed, "codice-di-prova"), "github_pat_di_prova");
  await assert.rejects(L.unseal(sealed, "sbagliato!"));
  console.log("ok");
})();
