(() => {
// ===== PROJEKTY: nový projekt = nový řádek v tomto seznamu =====
// [slug, název, kategorie, filtr, hotovo, náhled, popis, problém, jak funguje, funkce, technologie]
const W = "HTML, CSS, JavaScript";
const PROJECTS = [
["assistant","AUTOMATIQ Assistant","AI a chatboti","chat",1,"chat","Digitální zákaznický asistent, který pomáhá návštěvníkům získat informace, orientovat se ve službách a připravit poptávku.","Návštěvníci se ptají opakovaně a neví, jakou službu zvolit.","Pravidla rozpoznají téma, asistent se doptá a po potvrzení uloží poptávku. Nejde o generativní AI.",["Odpovědi o službách","Konzultace po krocích","Shrnutí poptávky"],W+", Google Apps Script"],
["lead","AUTOMATIQ Lead Assistant","Firemní automatizace","auto",1,"table","Příjem a evidence poptávek: kontaktní formulář, ukládání údajů a e-mailové notifikace.","Poptávky se ztrácejí mezi zprávami.","Formulář odešle údaje na server, ten je uloží do tabulky a rozešle e-maily.",["Kontaktní formulář","Ukládání do tabulky","Upozornění a potvrzení (může skončit ve spamu)","Administrace s přihlášením"],W+", Google Apps Script, Google Sheets"],
["crm-flow","AUTOMATIQ CRM Flow","CRM systémy","crm",0,"board","Evidence zákazníků, obchodních příležitostí a automatizace firemních procesů.","Přehled o zákaznících je na mnoha místech.","Každá příležitost by procházela jasnými stavy.",["Karty zákazníků","Stavy příležitostí","Připomínky"]],
["web-studio","AUTOMATIQ Web Studio","Webové stránky","web",0,"web","Ukázka moderního firemního webu s responzivním rozložením a kontaktními funkcemi.","Firma nemá přehlednou prezentaci.","Návrh obsahu, vytvoření stránek a test na mobilu.",["Responzivní design","Sekce služeb","Kontaktní formulář"]],
["booking","AUTOMATIQ Booking","Rezervační systémy","book",0,"cal","Zákazníci vybírají termíny a firma spravuje rezervace.","Domlouvání termínů po telefonu zdržuje.","Zákazník by zvolil volný termín a dostal potvrzení.",["Kalendář termínů","Přehled rezervací","Potvrzení"]],
["mailflow","AUTOMATIQ MailFlow","Automatické e-maily","mail",0,"flow","Automatizovaná komunikace, potvrzení objednávek a upozornění zákazníkům.","Stejné e-maily se píšou ručně.","Událost by spustila připravený e-mail.",["Potvrzení","Upozornění","Šablony"]],
["reports","AUTOMATIQ Reports","Automatické reporty","data",0,"chart","Automatické přehledy, statistiky a reporty pro firmy.","Přehledy se skládají ručně.","Data by se v daný čas sečetla a odeslala.",["Grafy","Pravidelné souhrny","Odeslání e-mailem"]],
["docflow","AUTOMATIQ DocFlow","Zpracování dokumentů","data",0,"docs","Automatizované třídění, evidence a zpracování firemních dokumentů.","Dokumenty se opisují a hledají ručně.","Dokument by se zařadil a údaje by zkontroloval člověk.",["Třídění","Evidence","Kontrola údajů"]]
].map(([slug,name,cat,f,done,kind,text,problem,how,features,tech], i) => ({ id: i + 1, slug, name, cat, f, done, kind, text, problem, how, features, tech, cta: "Chci podobné řešení" }));
const FILTERS = [["all","Všechny projekty"],["chat","AI a chatboti"],["auto","Firemní automatizace"],["web","Webové stránky"],["crm","CRM systémy"],["book","Rezervační systémy"],["mail","E-mailová automatizace"],["data","Reporty a dokumenty"]];

// ===== NÁHLEDY (SVG přímo v kódu, ukázková data) =====
const r = (x,y,w,h,f="#0f2244",rx=7,s="none") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}"/>`;
const t = (x,y,v,f="#eef4ff",z=10) => `<text x="${x}" y="${y}" fill="${f}" font-size="${z}" font-family="Manrope,sans-serif">${v}</text>`;
const seq = (n, fn) => [...Array(n).keys()].map(fn).join("");
const C = "#38e1ff", B = "#1f6bff", M = "#a4b6d6";
const ART = {
  chat: () => r(95,42,210,182,"#0a1730",14,C) + t(110,62,"● AUTOMATIQ AI",C) + r(110,74,135,28) + t(120,92,"S čím vám pomohu?") + r(175,110,115,28,B) + t(185,128,"Chci nový web") + r(110,146,160,28) + t(120,164,"Jakou máte firmu?") + r(110,188,180,24,"#030916",12,"#19315c") + t(122,204,"Napište zprávu…",M),
  table: () => seq(3,i => r(22+i*122,42,112,40) + t(32+i*122,66,["Nová","Rozpracovaná","Vyřízená"][i],C)) + seq(4,i => r(22,92+i*33,356,27) + t(34,109+i*33,"Testovací poptávka " + "ABCD"[i]) + r(290,97+i*33,76,17,i%2?"#19315c":B) + t(300,109+i*33,i%2?"Vyřízená":"Nová")),
  board: () => seq(3,i => r(22+i*122,42,112,180,"#0a1730") + t(32+i*122,62,["Kontakt","Nabídka","Domluveno"][i],C) + seq(3-i,j => r(30+i*122,74+j*47,96,39) + r(40+i*122,84+j*47,55,5,M,2) + r(40+i*122,96+j*47,35,5,B,2))),
  web: () => t(30,56,"FIRMA",C,12) + seq(3,i => r(270+i*34,48,26,5,M,2)) + t(30,100,"Řemeslo, na které",undefined,19) + t(30,123,"se spolehnete",undefined,19) + r(30,136,90,22,B,11) + t(46,151,"Poptat") + r(245,75,130,90,"#1f6bff55",14,C) + seq(3,i => r(30+i*118,180,108,40)),
  cal: () => t(28,56,"Vyberte termín",C,12) + seq(20,i => r(28+(i%5)*40,68+Math.floor(i/5)*38,32,30,[6,13].includes(i)?B:"#0f2244") + t(38+(i%5)*40,87+Math.floor(i/5)*38,i+1)) + seq(3,i => r(245,68+i*50,130,40) + t(255,92+i*50,`Rezervace ${9+i*2}:00`)),
  flow: () => `<path d="M115 130h30M255 130h30" stroke="${C}" stroke-width="2"/>` + seq(3,i => r(25+i*140,100,90,60,"#0f2244",12,C) + t(40+i*140,134,["Událost","E-mail","Odesláno"][i])) + r(95,185,210,28) + t(110,203,"Potvrzení objednávky",M),
  chart: () => seq(7,i => r(35+i*34,200-[50,80,65,105,90,130,115][i],20,[50,80,65,105,90,130,115][i],i%2?B:C,4)) + `<circle cx="330" cy="125" r="38" fill="none" stroke="#19315c" stroke-width="14"/><path d="M330 87a38 38 0 1 1-36 50" fill="none" stroke="${C}" stroke-width="14"/>` + t(35,58,"Měsíční přehled",M),
  docs: () => seq(3,i => r(30+i*22,50+i*14,100,135,"#0f2244",8,C) ) + seq(5,i => r(88,100+i*17,70,5,M,2)) + seq(4,i => r(210,55+i*42,165,33) + t(222,75+i*42,["Faktura","Smlouva","Objednávka","Protokol"][i]) + t(350,76+i*42,"✓",C,13))
};
const frame = (body, label) => `<svg viewBox="0 0 400 240" role="img" aria-label="${label}">${r(0,0,400,240,"#050e22",0)}<circle cx="350" cy="30" r="90" fill="#1f6bff22"/>${seq(3,i => `<circle cx="${18+i*12}" cy="17" r="3.5" fill="${C}" opacity="${1-i*.3}"/>`)}${t(285,21,"Ukázková data",M,9)}${body}</svg>`;
const art = p => frame(ART[p.kind](), "Náhled: " + p.name);
const steps = p => frame(p.features.slice(0,3).map((f,i) => r(60,45+i*65,280,42,"#0f2244",12,C) + t(78,71+i*65,`${i+1}. ${f.split(" (")[0]}`,undefined,13)).join(""), "Funkce: " + p.name);
const status = p => p.done ? "Hotovo · vlastní interní projekt" : "Koncept";

// ===== ZOBRAZENÍ =====
const $ = s => document.querySelector(s), grid = $("#pgrid"), bar = $("#pfilter");
const dlg = document.body.appendChild(document.createElement("dialog"));
dlg.className = "pdlg"; dlg.setAttribute("aria-labelledby", "ptitle");
function show(f) {
  grid.innerHTML = PROJECTS.filter(p => f === "all" || p.f === f).map(p => `<article class="card pcard">${art(p)}<div><span class="tag">${p.cat}</span><span class="tag${p.done ? " done" : ""}">${status(p)}</span></div><h3>${p.name}</h3><p>${p.text}</p><button class="btn" data-id="${p.id}" aria-haspopup="dialog">Zobrazit detail</button></article>`).join("");
  bar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === f));
}
bar.innerHTML = FILTERS.map(([f,n]) => `<button data-f="${f}">${n}</button>`).join("");
bar.onclick = e => { if (e.target.dataset.f) show(e.target.dataset.f); };
let current;
grid.onclick = e => {
  const b = e.target.closest("[data-id]"); if (!b) return;
  const p = current = PROJECTS[b.dataset.id - 1];
  dlg.innerHTML = `<button class="close">Zavřít ✕</button>${art(p)}<h3 id="ptitle">${p.name}</h3><div><span class="tag">${p.cat}</span><span class="tag">${status(p)}</span></div>
<p>${p.done ? "" : "<b>Jde o ukázkový návrh, ne o hotový produkt ani zakázku.</b> "}${p.text}</p><h4>Jaký problém řeší</h4><p>${p.problem}</p><h4>Jak řešení funguje</h4><p>${p.how}</p>
<h4>${p.done ? "Funkce" : "Plánované funkce"}</h4><ul>${p.features.map(f => `<li>${f}</li>`).join("")}</ul>${p.tech ? `<h4>Technologie</h4><p>${p.tech}</p>` : ""}<h4>Další ukázka</h4>${steps(p)}<button class="btn want">${p.cta}</button>`;
  dlg.showModal(); dlg.scrollTop = 0;
};
dlg.onclick = e => {
  const want = e.target.matches(".want");
  if (!want && e.target !== dlg && !e.target.matches(".close")) return;
  dlg.close();
  if (!want) return;
  const msg = $("#form [name=zprava]");
  if (!msg.value || msg.value.startsWith("Téma:")) msg.value = `Téma: ${current.name} (${current.cat}).\n`;
  setTimeout(() => $("#kontakt").scrollIntoView(), 50);
};
show("all");
})();
