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
// ===== ODPOVĚDI: k = začátky slov bez diakritiky, a = odpověď, q = doplňující otázka =====
const TOPICS = [
  { n: "Tvorba webových stránek", k: "web stran prezentac eshop", a: "Tvoříme přehledné weby, které fungují na mobilu i počítači.", q: "K čemu má web sloužit a máte už nějaký?" },
  { n: "AI chatboti", k: "chatbot chatbt asistent ai robot", a: "Chatbot na webu odpovídá na časté otázky a sbírá poptávky. Tento běží na připravených odpovědích, ne na generativní AI.", q: "Na jaké dotazy by měl chatbot odpovídat?" },
  { n: "Automatizace poptávek", k: "lead popt zakaznik zakazniku ziskav ziskat formular", a: "Pomůžeme, aby se poptávky neztrácely: uloží se na jedno místo a přijde vám upozornění. Počet zákazníků ale zaručit nemůžeme.", q: "Odkud vám dnes poptávky chodí?" },
  { n: "CRM systém", k: "crm evidenc databaz", a: "CRM je přehled zákazníků a stavů zakázek. Zatím ho máme jako koncept.", q: "Co potřebujete o zákaznících sledovat?" },
  { n: "Rezervační systém", k: "rezerv termin objednavk kalendar", a: "Online rezervace termínů zatím připravujeme.", q: "Na co by si lidé rezervovali termíny?" },
  { n: "Automatické e-maily", k: "mail email posta", a: "Jde o potvrzení a připomínky odesílané automaticky. Jako samostatná služba jsou zatím koncept.", q: "Které e-maily dnes píšete pořád dokola?" },
  { n: "Automatické reporty", k: "report prehled statistik souhrn", a: "Pravidelné souhrny z vašich dat zatím připravujeme.", q: "Jaké údaje chcete v přehledu vidět a jak často?" },
  { n: "Zpracování dokumentů", k: "dokumen faktur smlouv pdf sken", a: "Vytěžování údajů z dokumentů zatím připravujeme.", q: "Jaké dokumenty zpracováváte nejčastěji?" },
  { n: "Automatizace procesů", k: "automat proces prepisov administr", weak: true, a: "Automatizace předá opakované kroky programu: například z formuláře do tabulky a na e-mail.", q: "Která opakovaná práce vás nejvíc zdržuje?" }
];
const OTHER = [
  ["cen kolik stoji stat rozpocet", "Pevné ceny zatím nemáme. Záleží na rozsahu, proto je nejlepší nezávazně popsat, co potřebujete."],
  ["sluzb nabiz nabidk umite delate", "Nabízíme (některé zatím jako demo, koncept nebo v přípravě):\n" + C.services.map(s => `• ${s.name} (${s.state})`).join("\n")],
  ["dlouho trva kdy", "Termín zatím neumím slíbit, záleží na rozsahu projektu."],
  ["kontakt telefon zavolat spojit", "Ozvat se můžete přes kontaktní formulář, tlačítko je dole."],
  ["referenc zkusenost", "Jsme začínající projekt a zákaznické reference zatím nemáme."],
  ["kdo firma", C.company],
  ["ahoj cau dobry zdravim", "Dobrý den! S čím vám můžu pomoct: web, chatbot nebo automatizace?"],
  ["dik diky dekuj", "Rádo se stalo. Potřebujete ještě něco?"]
];
const UNKNOWN = "Tohle zatím nedokážu přesně zodpovědět. Můžete mi ale říct, co potřebujete vyřešit, a já vám pomohu najít vhodnou službu.";
const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
// true, když se slova liší nejvýš o jeden překlep
function close1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
const score = (words, keys) => keys.split(" ").filter(k => words.some(w =>
  k.length < 3 ? w === k : w.startsWith(k) || (k.length >= 5 && w.length >= 5 && (close1(w, k) || close1(w.slice(0, k.length), k))))).length;

const STEPS = [["jmeno", "Jak se jmenujete?"], ["email", "Na jaký e-mail se vám máme ozvat?"], ["firma", "Název firmy? (Nepovinné, napište „-“.)"], ["sluzba", "Jakou službu potřebujete?"], ["popis", "Co přesně chcete vytvořit?"], ["dalsi", "Ještě něco důležitého? (Jinak „-“.)"]];
let lead = null, step = 0, busy = false, topic = null, asked = false, sendNow = null, known = {};
const notes = [];
const menu = () => [["Služby", () => say(OTHER[1][1])], ["Chci poptat", start], ["Kontaktní formulář", toForm]];
const home = () => { lead = null; sendNow = null; buttons(menu()); };
function toForm() {
  const msg = [topic && "Služba: " + topic.n, known.popis, ...notes].filter(Boolean).join("\n");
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
  if (topic) lead.sluzba = topic.n;
  buttons([["Zrušit", () => { say("Poptávka zrušena."); home(); }], ["Do formuláře", toForm]]); ask();
}
function summary() {
  say(`Shrnutí:\nJméno: ${lead.jmeno}\nE-mail: ${lead.email}\nFirma: ${lead.firma || "neuvedena"}\nSlužba: ${lead.sluzba}\nZadání: ${lead.popis}\nDalší: ${lead.dalsi || "nic"}\n\nMám poptávku odeslat?`);
  const data = lead, requestId = Date.now().toString(36) + Math.random().toString(36).slice(2);
  sendNow = async () => {
    if (busy) return; busy = true; buttons([]); say("Odesílám…");
    try {
      const r = await call({ action: "submit", jmeno: data.jmeno, email: data.email, firma: data.firma, zprava: [`Služba: ${data.sluzba}`, `Zadání: ${data.popis}`, `Další: ${data.dalsi}`, ...notes].join("\n").slice(0, 2000), elapsed: Date.now() - opened, requestId, web: "" });
      if (!r.ok) throw new Error(r.error);
      say(`Poptávka je uložená, číslo ${r.ref}.` + (r.confirmation ? " Potvrzení jsme odeslali e-mailem (zkontrolujte i spam)." : " Potvrzovací e-mail se neodeslal."));
    } catch (err) { console.error(err); say("Uložení se nepodařilo potvrdit. Použijte prosím kontaktní formulář."); }
    busy = false; home();
  };
  buttons([["Ano, odeslat", sendNow], ["Neodesílat", () => { say("Nic jsem neodeslal."); home(); }], ["Do formuláře", toForm]]);
}
function answer(t) {
  const words = norm(t).split(/[^a-z0-9]+/).filter(Boolean);
  const best = TOPICS.map(x => [score(words, x.k) * (x.weak ? 1 : 2), x]).sort((a, b) => b[0] - a[0])[0];
  const found = best[0] ? best[1] : null;
  const other = words.includes("automatiq") && !found ? ["", C.company] : OTHER.find(o => score(words, o[0]));
  if (found) topic = found;
  if (other && (other !== OTHER[6] || !found)) { asked = !!found; return other[1] + (found ? "\n\n" + found.q : ""); }
  if (found) { asked = true; return found.a + "\n\n" + found.q; }
  if (words.includes("ano") && topic) { start(); return ""; }
  if (words.includes("ne")) { asked = false; return "Dobře. Můžete se zeptat na cokoli dalšího."; }
  if (asked && words.length) {
    asked = false; notes.push(t);
    return "Díky, poznamenal jsem si to. Chcete z toho udělat poptávku? Napište „ano“, nebo použijte tlačítka dole.";
  }
  return UNKNOWN;
}
function handle(t) {
  const n = norm(t).trim();
  if (busy) return say("Ještě odesílám, chvilku strpení.");
  if (!lead) {
    if (/\b(poptat|objednat|mam zajem|nezavazn)/.test(n)) return start();
    const r = answer(t); if (r) say(r); return;
  }
  if (/^(zrus|stop|konec)/.test(n)) { say("Poptávka zrušena."); return home(); }
  if (step >= STEPS.length) {
    if (/^(ano|jo|odeslat|ok)\b/.test(n)) return sendNow();
    if (/^ne\b/.test(n)) { say("Nic jsem neodeslal."); return home(); }
    return say("Napište „ano“ pro odeslání, nebo „ne“ pro zrušení.");
  }
  if (t.endsWith("?")) return say(answer(t) + "\n\nZpět k poptávce: " + STEPS[step][1]);
  const k = STEPS[step][0];
  if (k === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return say("To nevypadá jako e-mail. Zkuste to znovu, nebo napište „zrušit“.");
  lead[k] = t === "-" ? "" : t.slice(0, k === "popis" ? 500 : 120);
  ask();
}
form.onsubmit = e => {
  e.preventDefault();
  const t = input.value.trim(); if (!t) return;
  input.value = ""; say(t, true);
  try { handle(t); } catch (err) { console.error(err); say("Něco se pokazilo. Použijte prosím kontaktní formulář."); home(); }
};
open.onclick = () => { box.hidden = !box.hidden; if (!box.hidden) input.focus(); };
close.onclick = () => { box.hidden = true; open.focus(); };
box.onkeydown = e => { if (e.key === "Escape") close.onclick(); };
say(C.greeting); home();
})();
