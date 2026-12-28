(() => {
const KB = window.AQ_KB;
// ===== ROZPOZNÁVÁNÍ =====
const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function typo(a, b) { // nejvýš jeden překlep
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
// 2 = přesná shoda, 1 = shoda s překlepem, 0 = nic
const hit = (words, k) => words.some(w => k.length < 4 ? w === k || (k === "web" && w.startsWith(k)) || (k === "dik" && w === "diky") : w.startsWith(k)) ? 2
  : k.length >= 5 && words.some(w => w.length >= 5 && (typo(w, k) || typo(w.slice(0, k.length), k))) ? 1 : 0;
const score = (words, keys) => keys.split(" ").reduce((sum, key) => {
  const h = key.split("+").map(k => hit(words, k));
  return sum + (h.every(Boolean) ? Math.min(...h) * h.length : 0);
}, 0);

// ===== KONTEXT =====
const ctx = { topic: null, aspect: null, guess: null, asked: false, notes: [], seen: new Set(), misses: 0 };
const reset = () => { Object.assign(ctx, { topic: null, aspect: null, guess: null, asked: false, notes: [], misses: 0 }); ctx.seen.clear(); };
const question = t => { if (ctx.seen.has(t.n)) return "Chcete pokračovat poptávkou? (ano / ne)"; ctx.seen.add(t.n); ctx.asked = true; return t.q; };

function reply(text) {
  const n = norm(text).trim(), words = n.split(/[^a-z0-9]+/).filter(Boolean);
  const has = list => list.split(" ").some(k => hit(words, k) === 2);
  if (/^(restart|reset)|nova konverzace|zacit znovu|od zacatku/.test(n)) return { action: "reset" };
  if (/\b(chci poptat|poptat|objednat|mam zajem|nezavazn)/.test(n)) return { action: "lead" };
  const yes = /^(ano|jo|jasne|urcite|ok|muzete|chci)\b/.test(n) && words.length < 4;
  const no = /^(ne|nechci|neni potreba)\b/.test(n) && words.length < 4;
  if (ctx.guess) {
    const g = ctx.guess; ctx.guess = null;
    if (yes) { ctx.topic = g; return { text: g.a + "\n\n" + question(g) }; }
    if (no) return { text: "Dobře. Popište prosím vlastními slovy, co potřebujete vyřešit." };
  }
  if (yes) return ctx.topic ? { action: "lead" } : { text: "S čím vám mám pomoct? Třeba web, chatbot nebo rezervace." };
  if (no) { ctx.asked = false; return { text: "Dobře. Můžete se zeptat na cokoli dalšího, nebo napsat „nová konverzace“." }; }

  const ranked = KB.topics.map(t => ({ t, s: score(words, t.k) })).filter(x => x.s).sort((a, b) => b.s - a.s);
  let sure = ranked.filter(x => x.s >= 2).map(x => x.t).slice(0, 3);
  if (sure.length > 1) sure = sure.filter(t => !(t.n.startsWith("Automatizace") && !has("proces administrativu")));
  const aspects = [];
  if (has("cena cenu ceny cenik kolik stoji stat rozpocet drahe")) aspects.push("price");
  if (has("dlouho trva kdy rychle hotovo")) aspects.push("time");
  if (words.includes("proc")) aspects.push("why");
  if (words.includes("jak") && !aspects.length && !has("spoluprac postup prubeh probiha")) aspects.push("how");
  if (sure.length) { ctx.topic = sure[0]; ctx.misses = 0; }

  if (aspects.length) {
    ctx.aspect = aspects[0];
    const t = ctx.topic, about = t ? t.n + ": " : "";
    const parts = aspects.map(a => a === "price" || a === "time" ? about + KB[a] : t ? t[a] : KB.coop);
    return { text: parts.join("\n\n") + (t ? "\n\n" + question(t) : "\n\nO kterou službu jde?") };
  }
  if (sure.length) {
    ctx.asked = false;
    const body = sure.map(t => `${t.n}: ${t.a}`).join("\n\n");
    // Po dotazu na cenu nebo čas odpoví i na nově zmíněné téma
    const extra = words.length < 4 && (ctx.aspect === "price" || ctx.aspect === "time") ? "\n\n" + KB[ctx.aspect] : "";
    return { text: body + extra + "\n\n" + question(sure[0]) };
  }
  const other = KB.other.find(o => score(words, o[0]));
  if (other) {
    const v = other[1];
    return { text: v === "services" ? KB.services() : v === "company" ? window.AQ.company : KB[v] || v };
  }
  if (ranked.length) { ctx.guess = ranked[0].t; return { text: `Nejsem si jistý. Myslíte „${ctx.guess.n}“? (ano / ne)` }; }
  if (ctx.asked && words.length) {
    ctx.asked = false; ctx.notes.push(text.slice(0, 300));
    return { text: "Díky, poznamenal jsem si to. Chcete z toho udělat poptávku? (ano / ne)" };
  }
  return { text: ++ctx.misses > 1 ? "Tomu stále nerozumím. " + KB.contact : "Tomu přesně nerozumím. Jde o web, chatbota, rezervace, e-maily, nebo něco jiného?" };
}
window.AQ_ENGINE = { reply, reset, ctx, norm };
})();
