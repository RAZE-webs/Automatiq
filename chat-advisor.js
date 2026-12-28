(() => {
const E = window.AQ_ENGINE, KB = window.AQ_KB, K = window.AQ_INFO, P = window.AQ_PRICES, ctx = E.ctx;
const test = new URLSearchParams(location.search).has("test");
let p;
const fresh = () => p = { on: false, ask: null, data: {}, pack: null };
fresh();
const baseReset = E.reset; E.reset = () => { baseReset(); fresh(); };
const id = () => KB.topics.indexOf(ctx.topic);
const kc = n => n.toLocaleString("cs-CZ") + " Kč";
const show = () => P && (P.approved || test);
const mark = () => P.approved ? "" : "TESTOVACÍ návrh, neschváleno. ";
function price() {
  if (!ctx.topic) return "O kterou službu jde?";
  const i = id(), why = `Cenu ovlivňuje: ${K.list[i][5]}. ${K.external}`;
  if (!show()) return `${ctx.topic.n}: schválený ceník zatím nemáme. Nabídku připravíme individuálně. ${why}`;
  const v = P.list[i];
  return `${ctx.topic.n}: ${mark()}${v ? `START od ${kc(v[0])}, PRO od ${kc(v[1])}, PREMIUM individuálně.` : "Cena individuálně."} ${why} Konečná cena závisí na zadání.`;
}
const time = () => !ctx.topic ? "O kterou službu jde?" : `${ctx.topic.n}: ${P?.times[id()] ? "orientačně " + P.times[id()] + ", nejde o potvrzený termín." : "termín zatím stanovený nemáme. Záleží na rozsahu, podkladech a funkcích."} Zdržet může chybějící podklad nebo změna zadání.`;
const packs = () => "START: jednoduché řešení. PRO: více funkcí a propojení. PREMIUM: řešení na míru." + (show() ? ` ${mark()}Správa: START ${kc(P.monthly.START)}, PRO ${kc(P.monthly.PRO)} měsíčně, PREMIUM individuálně.` : "");
const QUESTIONS = {
  service: "Kterou opakovanou činností trávíte nejvíc času?",
  firm: "Jakou máte firmu nebo obor?",
  now: "Jak to řešíte dnes (telefon, e-mail, tabulka…)?",
  want: "Co má řešení hlavně dělat?",
  size: "Stačí vám základ, potřebujete víc funkcí a propojení, nebo řešení na míru?"
};
function next() {
  const d = p.data;
  const key = !ctx.topic ? "service" : ["firm", "now", "want", "size"].find(k => d[k] === undefined);
  p.ask = key || null;
  if (key) return key === "want" && id() === 0 ? "Potřebujete na webu kontaktní formulář, případně co dalšího?" : QUESTIONS[key];
  return recommend();
}
function recommend() {
  const i = id(), d = p.data, all = E.norm(`${d.want} ${d.size}`);
  p.pack = /na miru|komplex|pobock|erp|rozsahl/.test(all) ? "PREMIUM" : /vic|propoj|pokrocil|platb|jazyk|eshop/.test(E.norm(d.size) + " " + all) ? "PRO" : "START";
  const why = { START: "stačí základní rozsah", PRO: "chcete víc funkcí nebo propojení", PREMIUM: "jde o řešení na míru" }[p.pack];
  const v = P?.list[i], low = show() && v && d.budget && d.budget < v[0] ? "\nUvedený rozpočet je pod návrhem START, rozsah by se musel zúžit." : "";
  const sum = `Obor: ${d.firm}\nSlužba: ${ctx.topic.n}\nDnes: ${d.now}\nPožadavky: ${d.want}\nRozpočet: ${d.budget ? kc(d.budget) : "neuveden"}\nDoporučená varianta: ${p.pack}`;
  ctx.notes = [sum];
  const cost = show() && v && p.pack !== "PREMIUM" ? `\n${mark()}Orientačně od ${kc(v[p.pack === "PRO" ? 1 : 0])}.` : "";
  return `Doporučuji ${p.pack}, protože ${why}.\nJak to funguje: ${ctx.topic.how}\nMůže obsahovat: ${K.list[i][2]}.\nDodáte: ${K.list[i][3]}.\nPozor: ${K.list[i][4]}.${cost}${low}\n\nShrnutí:\n${sum}\n\nDalší krok: „Chci poptat“ nebo „Kontaktní formulář“ dole. Nic se neodešle bez vašeho potvrzení.`;
}
const again = () => p.ask ? "\n\n" + QUESTIONS[p.ask] : "";

function reply(text) {
  const n = E.norm(text), say = t => ({ text: t });
  if (/nova konverzace|restart|od zacatku|poptat|mam zajem|nezavazn/.test(n)) return E.reply(text);
  const money = n.match(/(\d[\d ]*)\s*(tisic|tis\b|k\b|kc|korun)/);
  if (money) p.data.budget = Number(money[1].replace(/ /g, "")) * (/^(t|k$)/.test(money[2]) ? 1000 : 1);
  if (/objednavk/.test(n) && !/termin|rezerv/.test(n)) return say("Myslíte objednávky zboží, nebo rezervace termínů?");
  if (/zbozi/.test(n)) return say("Objednávky zboží (e-shop) samostatně v nabídce nemáme. Můžeme to probrat jako web na míru přes kontaktní formulář.");
  // rozpoznání služby v této zprávě
  const before = ctx.topic, probe = E.reply(text);
  if (/bez ai|bez umel/.test(n)) ctx.topic = KB.topics[9];
  const named = ctx.topic !== before;
  if (/bez ai|bez umel/.test(n) && n.split(" ").length < 5) return say(`${ctx.topic.n}: ${ctx.topic.a}\n\n${ctx.topic.q}`);
  if (!p.on && ctx.topic && /zni dobre|to chci/.test(n)) { p.on = true; return say(next()); }
  if (/start|premium|balic|variant|\bpro\b.*(rozdil|verz)|rozdil/.test(n)) return say(packs() + again());
  const asksPrice = /\b(cen\w*|kolik|stoji|stat|rozpocet)\b/.test(n) && !money, asksTime = /dlouho|zabral|trva|kdy |hotov|zdrz/.test(n);
  if (asksPrice || asksTime) return say([asksPrice && price(), asksTime && time()].filter(Boolean).join("\n\n") + again());
  if (/omezen/.test(n) && ctx.topic) return say(K.list[id()][4] + again());
  if (/komu|pro koho/.test(n) && ctx.topic) return say("Hodí se pro " + K.list[id()][0] + "." + again());
  if (/dodat|podklad/.test(n) && ctx.topic) return say("Dodáte: " + K.list[id()][3] + "." + again());
  if (/jak probiha|realizac|spoluprac/.test(n)) return say(K.process + again());
  if (p.on && p.ask) {
    if (text.trim().endsWith("?")) return say(probe.text + again());
    if (p.ask === "service") return say(ctx.topic ? next() : "Zkuste to popsat konkrétněji, třeba: odpovídání na poptávky, přepisování faktur, domlouvání termínů.");
    p.data[p.ask] = text.slice(0, 200);
    return say(next());
  }
  if (p.pack && /^(ano|jo|to chci|to zni dobre|super|beru)/.test(n)) return { action: "lead" };
  const problem = /nestiham|problem|usetrit|nevim|doporuc|poradi|zdrzuje|ztrac|mam (malou |)?(\w+ )?firmu/.test(n);
  const wants = named && /chci|potreb|udelat|chtel|umite/.test(n);
  if (problem || wants) {
    p.on = true;
    const firm = n.match(/(stavebni|instalater\w*|elektri\w*|kadern\w*|restaurac\w*|truhlar\w*|ucetni)/);
    if (firm) p.data.firm = firm[1].startsWith("stavebni") ? "stavební firma" : text.slice(0, 100);
    if (/nestiham.*poptav|ztrac.*poptav/.test(n)) ctx.topic = KB.topics[4];
    return say((ctx.topic ? `Rozumím, podívám se s vámi na službu ${ctx.topic.n}. Řeší: ${K.list[id()][1]}.\n\n` : "Pomůžu vám to najít.\n\n") + next());
  }
  return probe;
}
window.AQ_ADVISOR = { reply };
})();
