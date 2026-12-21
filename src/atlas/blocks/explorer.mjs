import { galleryCopy, collection } from "../feature-copy.mjs";

const svg = (path) =>
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">' +
  path +
  "</svg>";
const close = svg('<path d="M6 6l12 12M6 18 18 6"/>');
export const grid = svg(
  '<rect x="3" y="3" height="7" width="7" rx="1.8"/><rect x="14" y="3" height="7" width="7" rx="1.8"/><rect x="3" y="14" height="7" width="7" rx="1.8"/><rect x="14" y="14" height="7" width="7" rx="1.8"/>',
);
const right = svg('<path d="M5 12h14m-6-6 6 6-6 6"/>');
const back = svg('<path d="M19 12H5m6-6-6 6 6 6"/>');
const glyphs = [
  svg('<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/>'),
  svg('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M10 4v16m0-8h12"/>'),
  svg('<path d="M6 3v18m-4-4 4 4 4-4M14 5h8m-8 7h6m-6 7h4"/>'),
  svg('<path d="m3 19 6-14h1l6 14M5.5 14h8m2-7h6m-4 5h4m-2 5h2"/>'),
];
const blockIDs = ["zoom", "comic", "drag", "fade"];

// The same symbol identifies each of the four playable samples in both views.
const icons = {
  world: "M12 2 21 7 12 12 3 7 12 2ZM3 7v10l9 5 9-5V7m-9 5v10",
  showhow: "M3 19h6v-6h6V7h6M3 5h5m-5 4h2",
  read: "M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14",
  listen: "M3 10v4m4.5-8v12M12 2v20m4.5-15v10M21 9v6",
  beforeafter:
    "M12 2v20M8 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3M16 5h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3M3 16l5-5m8-1 5 6",
  compare: "M3 5h7v14H3zM14 5h7v14h-7z",
  facts: "M6 3h12M4 6h16M3 9h18v12H3zM7 13h8m-8 4h4",
  mindmap: "M9 10h6v5H9zM3 5h5v3H3zM16 3h5v3h-5zM15 18h5v3h-5zM8 8l2 2m4 0 3-4m-3 9 2 3M5 19l4-4",
  drawtell: "M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4m-4 10h7",
  mycomic: "M11 4H4v16h16v-7M9 4v16M9 13h4M14 9l5-6 2 2-5 6-3 1z",
  poster: "M4 3h16v18H4zM8 7h8M4 18l6-6 4 4 2-2 4 4",
  scaffold: "M3 5h17M3 10h12M3 15h8M3 20h6M16 21l6-6-2-2-6 6-1 3z",
  teacher: "M2 9l10-6 10 6-10 5zM6 12v5q6 5 12 0v-5m4-3v7",
  chain: "M9 14a5 5 0 0 1 0-7l3-3a5 5 0 0 1 7 7l-2 2m-2-3a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l2-2",
  lab: "M8 3h8M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8",
  escape: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2",
  detective: "M3 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0M17 17l5 5M8 11l2 2 4-4",
  balance: "M12 3v18m-5 0h10M4 7l16-2M5 7 2 15h6zm14-2-3 8h6z",
  catch: "M2 11h20l-3 9H5zM6 11l4-7m8 7-4-7M9 14v3m6-3v3",
  spoterrors: "M6 5h12m-14 5h16M3 13h18M6 18h11",
  dialog: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4h-1V6q0-2 2-2M7 9h10M7 13h6",
  practice: "M3 7h7M6.5 3.5v7M15 7h6M4 15l5 5M9 15l-5 5m11-4h6m-6 4h6",
  openq: "M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3h.01",
  truefalse: "M3 6l3 3 6-6M13 14l7 7m0-7-7 7M3 20 21 3",
  todaythree: "M12 21v-6Q3 16 3 7q9 0 9 8M12 12q-1-9 9-9 0 9-9 9",
  memory: "M11 8 5 7 3 18l6 1M13 4l8 1-1 14-9-1zM15 9l2 2-2 2-1-2z",
  palace: "M3 10l9-8 9 8v11h-7v-7h-4v7H3z",
  echo: "M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3",
};
export function iconFor(id) {
  const demo = blockIDs.indexOf(id);
  return demo === -1 ? svg(`<path d="${icons[id]}"/>`) : glyphs[demo];
}

// Key descriptions by the app's block kind so grouping and display order can change.
const descriptions = {
  world: [
    "Explore your topic in 3D, from coral reefs to Viking villages. Turn the scene and tap objects to reveal their names and a fact from your lesson.",
    "Utforska det du läser om i 3D, från korallrev till vikingabyar. Vrid på världen och tryck på föremål för att se vad de heter och läsa en rad ur läxan.",
  ],
  showhow: [
    "Watch a worked example appear on the board, line by line. Tap any step to see it again.",
    "Se hur ett exempel i boken löses på tavlan, rad för rad. Tryck på en rad för att se den igen.",
  ],
  read: [
    "Read one short passage at a time. Key words stand out, and you can listen as you read.",
    "Läs ett kort stycke i taget. Viktiga ord är markerade och du kan lyssna samtidigt som du läser.",
  ],
  listen: [
    "Listen to one idea from your schoolwork. Choose the speed and follow the words as they light up.",
    "Lyssna på en kort förklaring från läxan. Välj hastighet och följ orden som lyser upp när jag läser.",
  ],
  zoom: [
    "Tap a dot on a picture to find out what that part is called and what it does. Try it on the cloud above the lake.",
    "Tryck på en punkt i bilden för att se vad delen heter och läsa om den. Prova på molnet över sjön.",
  ],
  beforeafter: [
    "Slide between two pictures of the same thing to see what changed, like a seed growing into a plant.",
    "Dra reglaget mellan två bilder och se vad som har förändrats, till exempel hur ett frö har vuxit till en planta.",
  ],
  compare: [
    "How is your heart like a pump? Put a new idea next to a familiar one and see what they have in common.",
    "På vilket sätt liknar hjärtat en pump? Jämför något nytt med något du redan känner till och se vad de har gemensamt.",
  ],
  facts: [
    "Explore one fact per card, with a picture and a short explanation. See all the facts together at the end.",
    "Läs en sak i taget på kort med en bild och en kort förklaring. På slutet ser du allt samlat.",
  ],
  mindmap: [
    "Put the topic in the middle. Add what you remember and connect ideas that go together. I’ll ask about anything you missed.",
    "Sätt ämnet i mitten. Lägg till det du minns och dra streck mellan det som hör ihop. Jag frågar om det som saknas.",
  ],
  drawtell: [
    "Sketch an idea and explain it out loud or in writing. I’ll ask a follow-up question if something needs more detail.",
    "Rita och förklara med rösten eller i text. Jag ställer en följdfråga om något behöver förklaras lite mer.",
  ],
  comic: [
    "Follow a sequence of events one panel at a time. Each picture comes with a sentence from your schoolwork.",
    "Följ ett händelseförlopp en ruta i taget. Varje ruta har en bild och en mening från läxan.",
  ],
  mycomic: [
    "Choose a picture for each panel and write a sentence about what happens. Go back and change any panel you like.",
    "Välj en bild till varje ruta och skriv en egen mening om vad som händer. Du kan gå tillbaka och ändra när du vill.",
  ],
  poster: [
    "Give your poster a title, choose a picture and write the facts in your own words. Watch it take shape as you type.",
    "Ge affischen en rubrik, välj en bild och skriv fakta med egna ord. Se affischen växa fram medan du skriver.",
  ],
  scaffold: [
    "Write one section at a time. I’ll start the first sentence of each part so you have somewhere to begin.",
    "Skriv en del i taget. Jag ger dig början på en mening i varje del så att du kommer igång.",
  ],
  teacher: [
    "You’re the teacher. Ask me a question from your assignment. I’ll make a mistake for you to spot and correct in your own words.",
    "Du är läraren. Ställ en fråga från läxan till mig. Jag gör ett fel som du får hitta och rätta med egna ord.",
  ],
  chain: [
    "How does a bee help an apple grow? Follow one effect at a time, then see how they all connect.",
    "Hur hjälper ett bi ett äpple att växa? Följ en förändring i taget och se sedan hur allt hänger ihop.",
  ],
  lab: [
    "Predict what will happen. Change one thing with a slider, run the experiment twice and compare the results.",
    "Gissa vad som händer. Ändra en sak med reglaget, kör försöket med två olika värden och jämför resultaten.",
  ],
  escape: [
    "Find your way out by solving one problem for each lock. Ask for a hint whenever you need one.",
    "Lös en uppgift från läxan för att öppna ett lås i taget. Be om en ledtråd när du vill.",
  ],
  detective: [
    "Check someone else’s solution, step by step. Tap a mistake and I’ll show you how to fix it.",
    "Granska en lösning steg för steg. Tryck där du hittar ett fel så visar jag hur det ska stå.",
  ],
  balance: [
    "Keep the scales balanced as you solve an equation. Make the same move on each side until x is on its own.",
    "Lös en ekvation på en våg. Gör samma sak på båda sidor så att vågen är i balans tills x står ensamt.",
  ],
  drag: [
    "Move pieces to build your answer. You might put events in order, match pairs or sort words into groups.",
    "Flytta bitarna för att visa ditt svar. Du kan till exempel ordna händelser, para ihop saker eller sortera ord i grupper.",
  ],
  catch: [
    "Move your basket to catch falling words that fit the category. Miss one? It comes around again.",
    "Flytta korgen och fånga orden som hör till rätt kategori. Missar du ett ord kommer det tillbaka.",
  ],
  spoterrors: [
    "Which statements are wrong? Tap one to cross it out and I’ll explain what’s true.",
    "Vilka påståenden är fel? Tryck på ett fel för att stryka det så förklarar jag vad som stämmer.",
  ],
  dialog: [
    "Talk to me, or I can play someone from your lesson. What you say shapes the next question.",
    "Prata med mig eller med en person ur läxan som jag spelar. Ditt svar styr vad jag frågar härnäst.",
  ],
  practice: [
    "Solve one maths problem at a time. Check your answer and get a hint about the next step if you need it.",
    "Lös ett mattetal i taget. Kontrollera svaret och få en ledtråd om nästa steg när du behöver det.",
  ],
  openq: [
    "Answer one question from your assignment at a time, in your own words. Ask for a hint and I’ll give you a question to get you thinking.",
    "Svara på en fråga i taget med egna ord. Be om en ledtråd så ställer jag en fråga som hjälper dig vidare.",
  ],
  truefalse: [
    "Swipe right for true or left for false. Each card explains the answer before you move on.",
    "Svep åt höger för sant eller vänster för falskt. På varje kort får du en förklaring innan du går vidare.",
  ],
  todaythree: [
    "Revisit questions from past assignments when they’re due for review. Each answer grows a new leaf on your plant.",
    "Få frågor från tidigare läxor när det är dags att repetera. För varje svar växer ett nytt blad på din planta.",
  ],
  memory: [
    "Turn over two cards at a time. Find the picture that matches each word and the pair stays face up.",
    "Vänd två kort i taget. Hitta bilden som hör till varje ord så ligger paret kvar med framsidan uppåt.",
  ],
  palace: [
    "Explore a house with an object from your lesson in each room. When the objects disappear, can you remember what was where?",
    "I varje rum i huset finns en sak från läxan. När sakerna försvinner, minns du vad som fanns i varje rum?",
  ],
  fade: [
    "Read a sentence, then fill the gaps with words from a word bank. More words disappear each round.",
    "Läs en mening och fyll i luckorna med ord från en ordbank. För varje omgång försvinner fler ord.",
  ],
  echo: [
    "Listen to a word or phrase, then say it back. See what I heard and try again at your own pace.",
    "Lyssna på ett ord eller en fras och säg efter. Se vad jag hörde och försök igen i din egen takt.",
  ],
};

export function blockLibrary(lang) {
  const sv = lang === "sv";
  const t = (en, swedish) => (sv ? swedish : en);
  const titles = blockIDs.map((id) => {
    const [, en, svName] = collection.flat().find(([kind]) => kind === id);
    return t(en.replace(" and ", " &amp; "), svName);
  });
  const story = t(
    [
      "The sun warms me. I turn into vapour.",
      "I cool into a tiny drop in a cloud.",
      "We join together and fall as rain!",
    ],
    [
      "Solen värmer mig. Jag blir ånga.",
      "Jag kyls ner och blir en droppe i ett moln.",
      "Vi går ihop och faller som regn!",
    ],
  );
  const words = t(["cools", "drops"], ["kyls", "droppar"]);
  const gap = (i) => `<button data-gap="${i}" disabled>${words[i]}</button>`;
  const count = collection.flat().length;
  const categories = galleryCopy[lang].categories;
  const tabs = categories
    .map((name, i) => `<button aria-pressed="${i === 0}" aria-controls="nb-group-${i}">${name}</button>`)
    .join("");
  const groups = collection
    .map(
      (group, i) =>
        `<ul id="nb-group-${i}" aria-label="${categories[i]}" ${i ? "hidden" : ""}>${group.map(([id, en, swedish], j) => `<li data-kind="${id}"><button aria-controls="nbDetail" aria-pressed="${j === 0}">${iconFor(id)}<span>${t(en, swedish)}</span></button></li>`).join("")}</ul>`,
    )
    .join("");
  const notes = collection
    .flat()
    .map(([id, en, swedish], i) => {
      return `<div data-note="${id}" ${i ? "hidden" : ""}><h3>${t(en, swedish)}</h3><p>${t(...descriptions[id])}</p></div>`;
    })
    .join("");
  const demos = blockIDs
    .map(
      (id, i) =>
        `<button hidden data-try="${i}" data-sample="${id}">${t("Try it", "Prova")} ${right}</button>`,
    )
    .join("");
  const view = (weather) =>
    `<svg class="scenery ${weather}" viewBox="0 0 ${weather === "day" ? 655 : 840} 460" preserveAspectRatio="xMidYMin slice"></svg>`;
  return `<dialog class="blockLibrary" id="playground" lang="${lang}" aria-label="${t("Explore NuroBlocks", "Utforska NuroBlocks")}"><div class="shell">
<button id="close" aria-label="${galleryCopy[lang].close}" autofocus>${close}</button>
<svg class="symbols" width="0" height="0" aria-hidden="true"></svg>
<div id="featured" data-mode="0" data-spot="">
  <div id="land" aria-hidden="true">
   ${view("live")}
   <div id="panels">${["day", "clouds", "raining"].map((state, i) => `<div>${view(state)}<span>${story[i]}</span></div>`).join("")}</div>
   <div id="lens"><div id="misty"></div></div>
  </div>
  <div id="hands">
   <div data-activity="0">
    <button class="lakePoint" data-point="cloud" aria-label="${t("Explore the cloud", "Utforska molnet")}" aria-pressed="false"></button>
    <button class="lakePoint" data-point="water" aria-label="${t("Explore the lake", "Utforska sjön")}" aria-pressed="false"></button>
    <input hidden id="lensMove" aria-label="${t("Move the lens across the cloud", "Flytta förstoringsglaset över molnet")}" type="range" min="0" max="100" value="60">
    <h2 id="zoomTitle" aria-live="polite"></h2>
    <p id="zoomFact" aria-live="polite"></p>
   </div>
   <div data-activity="1" hidden>
    <h2>${t("A raindrop’s story.", "En regndroppes resa.")}</h2><span class="sr">${story.join(" ")}</span>
    <p>${t("The same water can make this trip over and over.", "Samma vatten kan göra den här resan om och om igen.")}</p>
   </div>
   <div data-activity="2" hidden>
    <h2 id="sortTitle" aria-live="polite"></h2>
    <p id="sortHint" aria-live="polite"></p>
    <div id="sorting"><button data-pick="1">${t("Clouds form", "Moln bildas")}</button><button data-pick="2">${t("Rain falls", "Regn faller")}</button><button data-pick="0">${t("Water evaporates", "Vatten avdunstar")}</button><button id="sortReplay" hidden>${t("Try again", "Försök igen")}</button></div>
   </div>
   <div data-activity="3" hidden>
    <h2 id="recallText">${t(`Water vapour ${gap(0)} and turns into tiny ${gap(1)}.`, `Vattenångan ${gap(0)} ner och bildar små ${gap(1)}.`)}</h2>
    <p id="fadeHint" aria-live="polite"></p>
    <div id="wordBank"><button id="forget"></button>${[1, 0].map((i) => `<button data-word="${i}" hidden>${words[i]}</button>`).join("")}</div>
   </div>
  </div>
  <div class="base">
    <div id="options" role="group" aria-label="${t("Try a NuroBlock", "Prova ett NuroBlock")}">
     <i aria-hidden="true"></i>${titles.map((n, i) => `<button aria-pressed="${!i}" aria-controls="hands">${glyphs[i]}<span>${n}</span></button>`).join("")}
    </div>
    <button id="browse">${grid}${t("See all", "Visa alla")} ${count} NuroBlocks</button>
  </div>
</div>
<div id="catalog" hidden>
  <div class="nbHeading">
    <button id="return" aria-label="${t("Back to the lake", "Tillbaka till sjön")}">${back}</button>
    <h2 tabindex="-1" aria-describedby="nbIntro">NuroBlocks</h2>
    <span id="nbIntro" hidden>${galleryCopy[lang].about}</span>
  </div>
  <div id="nbTopics" role="group" aria-label="${t("Learning activities", "Aktiviteter")}">
   <i aria-hidden="true"></i>${tabs}
  </div>
  <div id="nbChoices"><i aria-hidden="true"></i>${groups}</div>
  <div id="nbDetail">
    <div id="nbArt" aria-hidden="true"></div>
    <div class="nbNotes" aria-live="polite" aria-atomic="true">${notes}</div>
    <div class="nbActions">
      ${demos}
      <span class="nbStep"><span id="nbIndex">1</span> / ${count}</span>
      <button id="nbPrev" aria-label="${t("Previous NuroBlock", "Föregående NuroBlock")}">${back}</button>
      <button id="nbNext" aria-label="${t("Next NuroBlock", "Nästa NuroBlock")}">${right}</button>
    </div>
  </div>
</div>
</div></dialog>`;
}
