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
const state = el(title, "small", "Připravené odpovědi");
const close = el(head, "button", "✕"); close.ariaLabel = "Zavřít chat";
const log = el(box, "div", "", "aq-log"); log.setAttribute("aria-live", "polite");
const bar = el(box, "div", "", "aq-bar"), form = el(box, "form"), input = el(form, "input"), send = el(form, "button", "Poslat");
input.maxLength = 500; input.ariaLabel = "Zpráva"; input.placeholder = "Napište zprávu…";
el(box, "p", "Do chatu nepište citlivé údaje. Poptávka se po potvrzení uloží a potvrdí e-mailem. Demo: nepoužívejte údaje cizích lidí.");
const say = (t, me) => { el(log, "div", t, me ? "me" : ""); log.scrollTop = 1e6; };
const buttons = list => { bar.replaceChildren(); list.forEach(([t, f]) => el(bar, "button", t).onclick = f); };
const call = async body => (await fetch(C.api, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) })).json();
const E = window.AQ_ENGINE, ctx = E.ctx, norm = E.norm;
const STEPS = [["jmeno", "Jak se jmenujete?"], ["email", "Na jaký e-mail se vám máme ozvat?"], ["firma", "Název firmy? (Nepovinné, napište „-“.)"], ["sluzba", "Jakou službu potřebujete?"], ["popis", "Co přesně chcete vytvořit?"], ["dalsi", "Ještě něco důležitého? (Jinak „-“.)"]];
let lead = null, step = 0, busy = false, typing = false, sendNow = null, known = {};
const menu = () => [["Služby", () => say(window.AQ_KB.services())], ["Chci poptat", start], ["Kontaktní formulář", toForm]];
const home = () => { lead = null; sendNow = null; buttons(menu()); };
function toForm() {
  const msg = [ctx.topic && "Služba: " + ctx.topic.n, known.popis, ...ctx.notes].filter(Boolean).join("\n");
  [["jmeno", known.jmeno], ["email", known.email], ["firma", known.firma], ["zprava", msg]].forEach(([n, v]) => {
    const f = document.querySelector(`#form [name=${n}]`);
    if (f && !f.value && v) f.value = v;
  });
  box.hidden = true; location.hash = ""; location.hash = C.contact;
}
function ask() {
  while (step < STEPS.length && lead[STEPS[step][0]] !== undefined) step++;
  step < STEPS.length ? say(STEPS[step][1]) : summary();
}
function start() {
  lead = {}; known = lead; step = 0; sendNow = null;
  if (ctx.topic) lead.sluzba = ctx.topic.n;
  buttons([["Zrušit", () => { say("Poptávka zrušena."); home(); }], ["Do formuláře", toForm]]); ask();
}
function summary() {
  say(`Shrnutí:\nJméno: ${lead.jmeno}\nE-mail: ${lead.email}\nFirma: ${lead.firma || "neuvedena"}\nSlužba: ${lead.sluzba}\nZadání: ${lead.popis}\nDalší: ${lead.dalsi || "nic"}\n\nMám poptávku odeslat?`);
  const data = lead, requestId = Date.now().toString(36) + Math.random().toString(36).slice(2);
  sendNow = async () => {
    if (busy) return; busy = true; buttons([]); say("Odesílám…");
    try {
      const r = await call({ action: "submit", jmeno: data.jmeno, email: data.email, firma: data.firma, zprava: [`Služba: ${data.sluzba}`, `Zadání: ${data.popis}`, `Další: ${data.dalsi}`, ...ctx.notes].join("\n").slice(0, 2000), elapsed: Date.now() - opened, requestId, web: "" });
      if (!r.ok) throw new Error(r.error);
      say(`Poptávka je uložená, číslo ${r.ref}.` + (r.confirmation ? " Potvrzení jsme odeslali e-mailem (zkontrolujte i spam)." : " Potvrzovací e-mail se neodeslal."));
    } catch (err) { console.error(err); say("Uložení se nepodařilo potvrdit. Použijte prosím kontaktní formulář."); }
    busy = false; home();
  };
  buttons([["Ano, odeslat", sendNow], ["Neodesílat", () => { say("Nic jsem neodeslal."); home(); }], ["Do formuláře", toForm]]);
}
function restart() {
  if (busy) return say("Ještě odesílám, chvilku strpení.");
  E.reset(); known = {}; log.replaceChildren(); say(C.greeting); home();
}
function handle(t) {
  const n = norm(t).trim();
  if (busy) return say("Ještě odesílám, chvilku strpení.");
  if (!lead) {
    const r = (window.AQ_ADVISOR || E).reply(t);
    if (r.action === "lead") return start();
    if (r.action === "reset") return restart();
    return say(r.text);
  }
  if (/^(zrus|stop|konec)/.test(n)) { say("Poptávka zrušena."); return home(); }
  if (/^(restart|nova konverzace)/.test(n)) return restart();
  if (step >= STEPS.length) {
    if (/^(ano|jo|odeslat|ok)\b/.test(n)) return sendNow();
    if (/^ne\b/.test(n)) { say("Nic jsem neodeslal."); return home(); }
    return say("Napište „ano“ pro odeslání, nebo „ne“ pro zrušení.");
  }
  if (t.endsWith("?")) return say((E.reply(t).text || "Na to odpovím po poptávce.") + "\n\nZpět k poptávce: " + STEPS[step][1]);
  const k = STEPS[step][0];
  if (k === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return say("To nevypadá jako e-mail. Zkuste to znovu, nebo napište „zrušit“.");
  lead[k] = t === "-" ? "" : t.slice(0, k === "popis" ? 500 : 120);
  ask();
}
form.onsubmit = e => {
  e.preventDefault();
  const t = input.value.trim(); if (!t || typing) return;
  input.value = ""; say(t, true);
  typing = true; send.disabled = true;
  const dots = el(log, "div", "Píše se…", "wait"); log.scrollTop = 1e6;
  setTimeout(() => {
    const alive = dots.isConnected; dots.remove(); typing = false; send.disabled = false;
    if (!alive) return;
    try { handle(t); } catch (err) { console.error(err); say("Omlouvám se, něco se pokazilo. Použijte prosím kontaktní formulář."); home(); }
  }, 450);
};
const again = el(head, "button", "↻ Nová"); again.ariaLabel = "Nová konverzace"; again.onclick = restart; head.insertBefore(again, close);
title.style.marginRight = "auto";
el(document.head, "style", `.aq-log div{overflow-wrap:anywhere;flex-shrink:0;animation:pop .25s}.aq-log .wait{opacity:.7}.aq-log{overscroll-behavior:contain;min-height:0}
.aq input{flex:1}.aq button:not(.aq-open){min-height:44px}footer{padding-bottom:96px}
@media(max-width:600px),(max-height:500px){.aq{inset:0 0 auto 0;width:100%;height:100dvh;border:0;border-radius:0}.aq header{padding-top:max(10px,env(safe-area-inset-top))}.aq form{padding-bottom:4px}.aq p{padding-bottom:max(6px,env(safe-area-inset-bottom));font-size:.68rem;line-height:1.3}.aq-bar{flex-wrap:nowrap;overflow-x:auto}.aq-bar button{flex-shrink:0}body:has(.aq:not([hidden])) .aq-open{display:none}}`);
// Při otevřené klávesnici drží chat ve viditelné části displeje
const vv = window.visualViewport;
const fit = () => {
  const small = matchMedia("(max-width:600px),(max-height:500px)").matches;
  box.style.height = small && vv ? vv.height + "px" : "";
  box.style.top = small && vv ? vv.offsetTop + "px" : "";
  log.scrollTop = 1e6;
};
vv?.addEventListener("resize", fit); vv?.addEventListener("scroll", fit);
open.onclick = () => { box.hidden = !box.hidden; if (!box.hidden) { fit(); if (matchMedia("(pointer:fine)").matches) input.focus(); } };
close.onclick = () => { box.hidden = true; open.focus(); };
box.onkeydown = e => { if (e.key === "Escape") close.onclick(); };
say(C.greeting); home();
})();
