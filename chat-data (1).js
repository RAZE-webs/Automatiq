// DATABÁZE ODPOVĚDÍ. k = začátky slov bez diakritiky; "a+b" = obě slova zároveň (silnější shoda)
// a = co to je, how = jak, why = proč, q = doplňující otázka
window.AQ_KB = {
topics: [
{n:"Tvorba webových stránek",k:"web stran prezentac eshop internetov",a:"Děláme přehledné responzivní weby (zatím jako demo).",how:"Zjistíme cíl, navrhneme obsah, web postavíme a otestujeme na mobilu.",why:"Zákazníci vás snáz najdou a kontaktují.",q:"K čemu má web sloužit a máte už nějaký?"},
{n:"AI chatboti",k:"chatbot asistent ai robot chat",a:"Chatbot odpovídá na časté otázky a sbírá poptávky (demo). Tenhle funguje na pravidlech, ne na generativní AI.",how:"Připravíme odpovědi a pravidla a chat vložíme na váš web.",why:"Návštěvník dostane základní odpověď i večer.",q:"Na jaké dotazy by měl odpovídat?"},
{n:"Automatizace firemních procesů",k:"automatiz proces prepis administr rucn papirov",a:"Opakované kroky předáme programu (zatím koncept).",how:"Popíšeme váš postup, navrhneme automatizaci a vyzkoušíme ji.",why:"Ubude ručního přepisování.",q:"Která opakovaná práce vás nejvíc zdržuje?"},
{n:"CRM systémy",k:"crm evidenc databaz prehled+zakaz",a:"CRM je přehled zákazníků a zakázek. Zatím jen koncept.",how:"Zákazníci, stavy a úkoly by byly na jednom místě.",why:"Na nikoho nezapomenete.",q:"Co potřebujete o zákaznících sledovat?"},
{n:"Získávání zákazníků",k:"lead popt vic+zakaz ziska+zakaz shan+zakaz nov+zakaz klient",a:"Pomůžeme neztrácet poptávky (demo). Počet nových zákazníků zaručit nemůžeme.",how:"Formulář poptávku uloží a pošle vám upozornění.",why:"Rychlejší reakce může pomoct zakázku neztratit.",q:"Odkud vám dnes poptávky chodí?"},
{n:"Rezervační systémy",k:"rezerv objednavk kalendar termin+online objednav+termin",a:"Online rezervace zatím připravujeme.",how:"Zákazník by si vybral volný termín a dostal potvrzení.",why:"Ubude telefonování.",q:"Na co by si lidé rezervovali termíny?"},
{n:"Automatické e-maily",k:"mail email posta pripominek pripomink",a:"Automatická potvrzení a připomínky (samostatně zatím koncept).",how:"Událost, třeba odeslaný formulář, spustí e-mail.",why:"Nemusíte psát totéž dokola.",q:"Které e-maily dnes píšete opakovaně?"},
{n:"Automatické reporty",k:"report statistik souhrn vykaz",a:"Pravidelné souhrny z dat zatím připravujeme.",how:"Data by se v daný čas sečetla a poslala vám.",why:"Máte přehled bez ručního počítání.",q:"Jaké údaje chcete vidět a jak často?"},
{n:"Zpracování dokumentů",k:"dokumen faktur smlouv pdf sken uctenk",a:"Vytěžování údajů z dokumentů zatím připravujeme.",how:"Program by údaje přečetl a člověk je zkontroloval.",why:"Ubude opisování.",q:"Jaké dokumenty zpracováváte?"}
],
price:"Pevnou cenu zatím stanovenou nemáme. Záleží na rozsahu.",
time:"Dobu dodání zatím stanovenou nemáme a slíbit ji neumím. Záleží na rozsahu.",
coop:"Průběh: 1. poznáme proces, 2. navrhneme řešení, 3. otestujeme ho.",
contact:"Napište „chci poptat“, nebo použijte kontaktní formulář.",
services:() => "Služby:\n" + window.AQ.services.map(s => `• ${s.name} (${s.state})`).join("\n"),
other: [
["sluzb nabiz nabidk co+umite co+delate", "services"],
["spoluprac postup prubeh", "coop"],
["kontakt telefon zavolat spojit ozvat", "contact"],
["referenc zkusenost", "Jsme začínající projekt a zákaznické reference zatím nemáme."],
["kdo automatiq firm+vase", "company"],
["ahoj cau cus dobry zdravim nazdar", "Dobrý den! Co chcete vyřešit: web, chatbota, nebo automatizaci?"],
["nashle shledanou sbohem papa mejte", "Na shledanou a hezký den!"],
["dik diky dekuj super", "Rádo se stalo. Mám pro vás ještě něco udělat?"]
]};
