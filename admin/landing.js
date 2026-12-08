// Landing Bohème nell'admin: testi modificabili, codice di accesso. Funzioni senza interfaccia (provate da tools/test_landing_admin.js).
(function (root) {
  "use strict";

  // I testi modificabili sono gli elementi con data-t="chiave" in boheme-landing-page.html, di solo testo.
  const RE = /<(h1|h2|h3|p)\b([^>]*\sdata-t="([\w-]+)"[^>]*)>([^<]*)<\/\1>/g;
  const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const encode = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const readTexts = (html) => [...html.matchAll(RE)].map((m) => ({ key: m[3], text: decode(m[4]) }));

  // changes: [{key, before, after}]. Cambia solo quei testi, nella versione più recente della pagina; se uno è stato
  // modificato nel frattempo (da Simone o da un agente) non sovrascrive niente.
  function applyTexts(html, changes) {
    const want = new Map(changes.map((c) => [c.key, c]));
    const done = new Set();
    const out = html.replace(RE, (all, tag, attrs, key, inner) => {
      const c = want.get(key);
      if (!c) return all;
      done.add(key);
      if (decode(inner) === c.after) return all;
      if (decode(inner) !== c.before) throw new Error(`il testo «${key}» della landing è cambiato nel frattempo: ricarica il pannello e riprova (non ho salvato niente)`);
      return `<${tag}${attrs}>${encode(c.after)}</${tag}>`;
    });
    const missing = [...want.keys()].filter((k) => !done.has(k));
    if (missing.length) throw new Error(`nella landing non trovo più «${missing.join("», «")}»: ricarica il pannello (non ho salvato niente)`);
    return out;
  }

  // Codice di accesso: il token GitHub resta in questo browser, cifrato con il codice. Niente codice né token nel repository.
  const ITERATIONS = 600000;
  const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const unb64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

  async function keyFrom(code, salt) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }

  async function seal(token, code) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFrom(code, salt), new TextEncoder().encode(token));
    return JSON.stringify({ salt: b64(salt), iv: b64(iv), data: b64(data) });
  }

  async function unseal(sealed, code) {
    const { salt, iv, data } = JSON.parse(sealed);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await keyFrom(code, unb64(salt)), unb64(data));
    return new TextDecoder().decode(plain);
  }

  const api = { readTexts, applyTexts, seal, unseal };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LandingAdmin = api;
})(this);
