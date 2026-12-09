# Rimosso da /simonecarducci/admin (2026-12-09)

Copie complete dei file prima della modifica: struttura.js, admin.js, index.html, admin.css.

## Voce di struttura.js

```js
  { id: "landing", title: "Landing Bohème", page: "boheme-landing-page.html", noPage: true, landingPost: true,
    note: "Testi e post Instagram della landing. Salvando cambia solo la pagina di anteprima, non la home." },
```

## Blocco di admin.js (pannelli landing)

```js
  // content/landing.json = {"post": {"tipo": "feed|carosello|foto|video", "quanti": 1-24}}: which Instagram posts the landing
  // shows (tools/build_pages.py reads it; with no post of that type it falls back to "feed").
  const LANDING_FILE = "content/landing.json";
  const POST_TIPI = [["feed", "Ultimi dal feed", "Tutti i post, dal più recente"], ["carosello", "Caroselli", "Solo i post con più foto"],
    ["foto", "Foto", "Solo i post con una foto"], ["video", "Video", "Solo i video (si vede la copertina)"]];

  async function landingPostPanel() {
    let all = {};
    try { all = JSON.parse(await readText(LANDING_FILE, true) || "{}") || {}; } catch (e) { all = {}; }
    const cur = all.post && typeof all.post === "object" ? all.post : {};
    const state = { tipo: POST_TIPI.some((t) => t[0] === cur.tipo) ? cur.tipo : "feed", quanti: Number.isInteger(cur.quanti) && cur.quanti >= 1 && cur.quanti <= 24 ? cur.quanti : 10 };
    draft.landingPost = state;
    const radios = POST_TIPI.map(([v, label, hint]) => {
      const r = h("input", { type: "radio", name: "lp-tipo", value: v });
      r.checked = state.tipo === v;
      r.addEventListener("change", () => { state.tipo = v; markDirty(); });
      return h("label", { class: "lp-opt" }, r, h("span", {}, h("strong", {}, label), h("small", { class: "hint" }, hint)));
    });
    const n = h("input", { type: "number", id: "lp-n", min: "1", max: "24", value: String(state.quanti) });
    n.addEventListener("input", () => { const v = parseInt(n.value, 10); if (v >= 1 && v <= 24) { state.quanti = v; markDirty(); } });
    return h("section", { class: "panel" }, h("h2", {}, "Post di Instagram nella landing"),
      h("p", { class: "hint" }, "Scegli che tipo di post mostrare. Se non ce n’è nessuno di quel tipo, la landing mostra gli ultimi dal feed."),
      h("div", { class: "lp-opts", role: "radiogroup", "aria-label": "Tipo di post" }, radios),
      h("label", { class: "field", for: "lp-n" }, h("span", {}, "Quanti post (da 1 a 24)"), n));
  }

  async function landingPostChanges(out) {
    const all = JSON.parse(await readText(LANDING_FILE, true) || "{}") || {};
    all.post = { tipo: draft.landingPost.tipo, quanti: draft.landingPost.quanti };
    const json = JSON.stringify(all, null, 2) + "\n";
    if (json !== (texts[LANDING_FILE] || "")) out[LANDING_FILE] = await blobFrom({ text: json });
  }

  // Testi della landing: si leggono dalla pagina e si cambiano lì, uno per uno (admin/landing.js).
  const LANDING_PAGE = "boheme-landing-page.html";

  async function landingTextsPanel() {
    const rows = LandingAdmin.readTexts(await readText(LANDING_PAGE, true)).map((t) => ({ key: t.key, before: t.text, after: t.text }));
    draft.landingTexts = rows;
    return h("section", { class: "panel" }, h("h2", {}, "Testi della landing"),
      h("p", { class: "hint" }, "Cambia solo i testi che tocchi: il resto della pagina resta com’è. Se nel frattempo un testo è cambiato, non viene sovrascritto."),
      rows.map((r) => {
        const area = h("textarea", { id: "lt-" + r.key, rows: r.before.length > 90 ? 5 : 2 });
        area.value = r.before;
        area.addEventListener("input", () => { r.after = area.value.replace(/\s+/g, " ").trim(); markDirty(); });
        return h("label", { class: "field", for: "lt-" + r.key }, h("span", {}, r.key.replace(/-/g, " ")), area);
      }));
  }

  async function landingTextsChanges(out) {
    const changed = draft.landingTexts.filter((r) => r.after && r.after !== r.before);
    if (!changed.length) return;
    const text = LandingAdmin.applyTexts(await readText(LANDING_PAGE, true), changed);
    out[LANDING_PAGE] = await blobFrom({ text });
  }

  // «Aggiorna layout»: apre una richiesta (issue) sul repository, che un agente raccoglie. Non pubblica niente da sé.
  const LAYOUT_LABEL = "aggiorna-layout";

  function layoutPanel() {
    const msg = h("p", { class: "hint", "aria-live": "polite" });
    const ask = async () => {
      btn.disabled = true;
      try {
        const open = await gh("GET", `/repos/${REPO}/issues?state=open&labels=${LAYOUT_LABEL}`);
        if (open.length) msg.textContent = `C’è già una richiesta aperta (n. ${open[0].number}): non ne creo un’altra.`;
        else if (confirm("Chiedo di aggiornare il layout della landing dal disegno Figma?")) {
          const issue = await gh("POST", `/repos/${REPO}/issues`, { title: "Aggiorna layout della landing", labels: [LAYOUT_LABEL],
            body: "Richiesta dal pannello admin: riportare nella landing (pagina di anteprima) il layout del disegno Figma, senza toccare i testi modificati e senza pubblicare la home." });
          msg.textContent = `Richiesta inviata (n. ${issue.number}).`;
        }
      } catch (e) {
        msg.textContent = e.status === 403 || e.status === 404 ? "Al token manca il permesso «Issues: Read and write»." : "Non riuscito: " + e.message;
      }
      btn.disabled = false;
    };
    const btn = h("button", { type: "button", class: "btn", onclick: ask }, "Aggiorna layout");
    return h("section", { class: "panel" }, h("h2", {}, "Layout"),
      h("p", { class: "hint" }, "Manda la richiesta di riportare sulla landing il disegno Figma. Il cambio non è immediato."), btn, msg);
  }

```

Restano nell'admin: admin/landing.js (cifratura del codice di accesso, usata dal login) e il test tools/test_landing_admin.js.
