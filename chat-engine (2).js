(() => {
const KB = window.AQ_KB;
// ===== ROZPOZNÁVÁNÍ =====
const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/\be[\s-]+(mail|shop)/g, "e$1").replace(/chat[\s-]+bot/g, "chatbot").replace(/\s+/g, " ").trim();
// Vzdálenost slov: přidané, chybějící, zaměněné nebo prohozené písmeno
function dist(a, b) {
  const d = [...Array(a.length + 1)].map((_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Kvalita shody slova: 1 = přesná, 0.8 = překlep, 0 = nic
function quality(w, k) {
  if (w === k || (k.length > 3 && w.startsWith(k)) || (k === "web" && /^web(u|y|em|ov|ovk)/.test(w))) return 1;
  if (k.length < 5 || w.length < 5 || w[0] !== k[0]) return 0;
  const max = k.length >= 9 ? 2 : 1;
  return [w, w.slice(0, k.length), w.slice(0, k.length + 1)].some(x => dist(x, k) <= max) ? 0.8 : 0;
}
const hit = (words, k) => Math.max(0, ...words.map(w => quality(w, k)));
// Nejsilnější shoda rozhoduje, každá další přidá půl bodu
function score(words, keys) {
  const found = keys.split(" ").map(key => {
    const weak = key[0] === "~", parts = key.slice(weak ? 1 : 0).split("+");
    const q = Math.min(...parts.map(k => hit(words, k)));
    return q * (parts.length > 1 ? 4 : weak ? 1 : 3);
  }).filter(Boolean).sort((x, y) => y - x);
  return found.length ? found[0] + 0.5 * (found.length - 1) : 0;
}
const SURE = 2.4;

// ===== KONTEXT =====
const ctx = { topic: null, aspect: null, guess: null, list: [], asked: false, notes: [], seen: new Set(), misses: 0 };
const reset = () => { Object.assign(ctx, { topic: null, aspect: null, guess: null, list: [], asked: false, notes: [], misses: 0 }); ctx.seen.clear(); };
const question = t => { if (ctx.seen.has(t.n)) return "Chcete pokračovat poptávkou? (ano / ne)"; ctx.seen.add(t.n); ctx.asked = true; return t.q; };
const pick = t => { ctx.topic = t; ctx.misses = 0; return { text: `${t.n}: ${t.a}\n\n${question(t)}` }; };

function reply(text) {
  const n = norm(text), words = n.split(/[^a-z0-9]+/).filter(Boolean), all = words.join(" ");
  if (/^(restart|reset)|nova konverzace|zacit znovu|od zacatku/.test(n)) return { action: "reset" };
  if (/\b(chci (neco )?poptat|poslat poptavku|mam zajem|nezavazn|objednat (si )?sluzbu)/.test(all)) return { action: "lead" };
  // Ano a ne platí jen tehdy, když zpráva neobsahuje nic dalšího
  const yes = /^((ano|jo|jj|jasne|urcite|ok|dobre|muzete|prosim|chci) ?)+$/.test(all);
  const no = /^((ne|nene|nechci|neni|potreba|diky|spis) ?)+$/.test(all) && /\bne/.test(all);
  const nth = /^(1|prvni|to prvni|ten prvni)$/.test(all) ? 0 : /^(2|druhe|to druhe|ten druhy|a to druhe)$/.test(all) ? 1 : -1;
  if (ctx.guess) {
    const g = ctx.guess; ctx.guess = null;
    if (nth >= 0 && g[nth]) return pick(g[nth]);
    if (yes && g.length === 1) return pick(g[0]);
    if (yes) { ctx.guess = g; return { text: "Které z nich? Napište 1, nebo 2." }; }
    if (no) return { text: "Dobře. Popište prosím vlastními slovy, co potřebujete vyřešit." };
  }
  if (nth >= 0 && ctx.list[nth]) return pick(ctx.list[nth]);
  if (yes) return ctx.topic ? { action: "lead" } : { text: "S čím vám mám pomoct? Třeba web, chatbot nebo rezervace." };
  if (no) { ctx.asked = false; return { text: "Dobře. Můžete se zeptat na cokoli dalšího, nebo napsat „nová konverzace“." }; }

  const ranked = KB.topics.map(t => ({ t, s: score(words, t.k) })).filter(x => x.s).sort((a, b) => b.s - a.s);
  let sure = ranked.filter(x => x.s >= SURE).map(x => x.t);
  // Obecná „automatizace“ ustoupí konkrétnějšímu tématu
  if (sure.length > 1 && !/proces|administr|rucn/.test(n)) sure = sure.filter(t => t !== KB.topics[2]);
  sure = sure.slice(0, 3);
  const aspects = [];
  if (/\b(cen(a|u|y|e|ik\w*)?|kolik|stoji|stat|rozpocet|drah\w*|draz\w*|zaplat\w*|plati)\b/.test(n)) aspects.push("price");
  if (/\b(dlouho|trva\w*|kdy|rychle|hotov\w*)\b/.test(n)) aspects.push("time");
  if (words.includes("proc") || /k cemu|vyhod/.test(n)) aspects.push("why");
  if (words.includes("jak") && !aspects.length && !/spoluprac|postup|prubeh|probiha/.test(n)) aspects.push("how");
  if (sure.length) { ctx.topic = sure[0]; ctx.misses = 0; if (sure.length > 1) ctx.list = sure; }

  if (aspects.length) {
    ctx.aspect = aspects[0];
    const t = ctx.topic, about = t ? t.n + ": " : "";
    const parts = aspects.map(a => a === "price" || a === "time" ? about + KB[a] : t ? t[a] : KB.coop);
    return { text: parts.join("\n\n") + (t ? "\n\n" + question(t) : "\n\nO kterou službu jde?") };
  }
  if (sure.length) {
    ctx.asked = false;
    const extra = words.length < 4 && (ctx.aspect === "price" || ctx.aspect === "time") ? "\n\n" + KB[ctx.aspect] : "";
    return { text: sure.map(t => `${t.n}: ${t.a}`).join("\n\n") + extra + "\n\n" + question(sure[0]) };
  }
  if (ctx.topic && /\b(vic|vice|podrobn\w*|vysvetli\w*|rozved\w*|co to je|povidej)\b/.test(n))
    return { text: `${ctx.topic.a}\n\n${ctx.topic.how} ${ctx.topic.why}` };
  const other = KB.other.map(o => ({ v: o[1], s: score(words, o[0]) })).sort((a, b) => b.s - a.s)[0];
  if (other.s >= SURE) {
    const v = other.v;
    return { text: v === "services" ? KB.services() : v === "company" ? window.AQ.company : KB[v] || v };
  }
  if (ranked.length) {
    ctx.guess = ranked.slice(0, ranked[1] && ranked[1].s >= ranked[0].s - 0.5 ? 2 : 1).map(x => x.t);
    return { text: ctx.guess.length > 1 ? `Nejsem si jistý. Myslíte 1) ${ctx.guess[0].n}, nebo 2) ${ctx.guess[1].n}?` : `Nejsem si jistý. Myslíte „${ctx.guess[0].n}“? (ano / ne)` };
  }
  if (ctx.asked && words.length) {
    ctx.asked = false; ctx.notes.push(text.slice(0, 300));
    return { text: "Díky, poznamenal jsem si to. Chcete z toho udělat poptávku? (ano / ne)" };
  }
  return { text: ++ctx.misses > 1 ? "Tomu stále nerozumím. " + KB.contact : "Tomu přesně nerozumím. Jde o web, chatbota, rezervace, e-maily, nebo něco jiného?" };
}
window.AQ_ENGINE = { reply, reset, ctx, norm };
})();
