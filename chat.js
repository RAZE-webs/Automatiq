(() => {
const C = window.AQ, opened = Date.now();
const el = (p, tag, text = "", cls = "") => { const e = document.createElement(tag); e.textContent = text; e.className = cls; p.append(e); return e; };
el(document.head, "style", `.aq-open{position:fixed;right:16px;bottom:16px;z-index:20;width:60px;height:60px;border:1px solid ${C.accent};border-radius:50%;background:${C.color};color:#fff;font:700 24px Sora,sans-serif;box-shadow:0 0 28px ${C.color};cursor:pointer}
.aq{position:fixed;right:16px;bottom:88px;z-index:21;width:min(370px,100% - 32px);height:min(560px,100dvh - 110px);display:flex;flex-direction:column;background:#06102a;border:1px solid #19315c;border-radius:20px;overflow:hidden;box-shadow:0 20px 60px #000a;animation:pop .3s}
.aq[hidden]{display:none}.aq header{position:static;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 16px}.aq small{display:block;color:${C.accent}}
.aq-log{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}.aq-log div{white-space:pre-wrap;padding:10px 14px;border-radius:16px;background:#0a1730;max-width:88%;font-size:.95rem}.aq-log .me{align-self:flex-end;background:${C.color}}
.aq button:not(.aq-open){background:none;border:1px solid ${C.accent};border-radius:99px;color:#eef4ff;padding:7px 14px;cursor:pointer;font:inherit;font-size:.9rem}
.aq-bar{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}.aq form{display:flex;gap:6px;padding:0 12px 6px}.aq input{min-width:0;font-size:16px}.aq p{padding:0 12px 8px;font-size:.75rem}`);
const open = el(document.body, "button", C.logo, "aq-open"); open.ariaLabel = "Otevřít chat";
const box = el(document.body, "section", "", "aq"); box.hidden = true; box.setAttribute("role", "dialog"); box.ariaLabel = C.name;
const head = el(box, "header"), title = el(head, "div"); el(title, "b", C.logo + " · " + C.name);
const state = el(title, "small", "Online asistent");
const close = el(head, "button", "✕"); close.ariaLabel = "Zavřít chat";
const log = el(box, "div", "", "aq-log"); log.setAttribute("aria-live", "polite");
const bar = el(box, "div", "", "aq-bar"), form = el(box, "form"), input = el(form, "input"), send = el(form, "button", "Poslat");
input.maxLength = 500; input.ariaLabel = "Zpráva"; input.placeholder = "Napište zprávu…";
el(box, "p", "Do chatu nepište citlivé údaje. Dotazy může zpracovat externí AI. Poptávka se po potvrzení uloží a potvrdí e-mailem. Demo: nepoužívejte údaje cizích lidí.");
const say = (t, me) => { el(log, "div", t, me ? "me" : ""); log.scrollTop = 1e6; };
const buttons = list => { bar.replaceChildren(); list.forEach(([t, f]) => el(bar, "button", t).onclick = f); };
const call = async body => (await fetch(C.api, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) })).json();
const STEPS = [["jmeno", "Jak se jmenujete?"], ["email", "Na jaký e-mail se vám máme ozvat?"], ["firma", "Název firmy? (Nepovinné, napište „-“.)"], ["sluzba", "Jakou službu potřebujete?"], ["popis", "Co přesně chcete vytvořit?"], ["dalsi", "Ještě něco důležitého? (Jinak „-“.)"]];
let lead = null, step = 0, history = [], busy = false;
const home = () => { lead = null; buttons([["Služby", () => say(C.services.map(s => `• ${s.name} (${s.state})`).join("\n"))], ["Chci poptat", start], ["Kontaktní formulář", toForm]]); };
function toForm() { box.hidden = true; location.hash = ""; location.hash = C.contact; }
function start() { lead = {}; step = 0; buttons([["Zrušit", () => { say("Poptávka zrušena."); home(); }]]); say(STEPS[0][1]); }
function summary() {
  say(`Shrnutí:\nJméno: ${lead.jmeno}\nE-mail: ${lead.email}\nFirma: ${lead.firma || "neuvedena"}\nSlužba: ${lead.sluzba}\nZadání: ${lead.popis}\nDalší: ${lead.dalsi || "nic"}\n\nMám poptávku odeslat?`);
  const requestId = Date.now().toString(36) + Math.random().toString(36).slice(2);
  buttons([["Ano, odeslat", async () => {
    if (busy) return; busy = true; buttons([]); say("Odesílám…");
    try {
      const r = await call({ action: "submit", jmeno: lead.jmeno, email: lead.email, firma: lead.firma, zprava: `Služba: ${lead.sluzba}\nZadání: ${lead.popis}\nDalší: ${lead.dalsi}`, elapsed: Date.now() - opened, requestId, web: "" });
      if (!r.ok) throw new Error(r.error);
      say(`Poptávka je uložená, číslo ${r.ref}.` + (r.confirmation ? " Potvrzení jsme odeslali e-mailem (zkontrolujte i spam)." : " Potvrzovací e-mail se neodeslal.")); home();
    } catch { say("Uložení se nepodařilo potvrdit. Použijte prosím kontaktní formulář."); home(); }
    busy = false;
  }], ["Neodesílat", () => { say("Nic jsem neodeslal."); home(); }]]);
}
form.onsubmit = async e => {
  e.preventDefault();
  const t = input.value.trim(); if (!t || busy || (lead && step >= STEPS.length)) return;
  input.value = ""; say(t, true);
  if (lead) {
    const k = STEPS[step][0];
    if (k === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return say("To nevypadá jako e-mail. Zkuste to znovu.");
    lead[k] = t === "-" ? "" : t.slice(0, k === "popis" ? 500 : 120);
    return ++step < STEPS.length ? say(STEPS[step][1]) : summary();
  }
  if (/popt|objedn|mám zájem|chci/i.test(t)) return start();
  busy = true;
  try {
    const r = await call({ action: "chat", message: t, history });
    if (r.ok) { say(r.reply); history = [...history, { role: "user", content: t }, { role: "assistant", content: r.reply }].slice(-6); }
    else throw r;
  } catch (r) {
    state.textContent = "Bez AI: jen základní informace";
    const s = C.services.find(x => new RegExp(x.key, "i").test(t));
    say((r.error || "AI je teď nedostupná.") + "\n\n" + (s ? `${s.name} (${s.state}): ${s.text} Výhoda: ${s.benefit}. Využití: ${s.use}.` : "Na tohle bez AI odpovědět neumím. Použijte kontaktní formulář."));
  }
  busy = false;
};
open.onclick = () => { box.hidden = !box.hidden; if (!box.hidden) input.focus(); };
close.onclick = () => { box.hidden = true; open.focus(); };
box.onkeydown = e => { if (e.key === "Escape") close.onclick(); };
say(C.greeting); home();
})();
