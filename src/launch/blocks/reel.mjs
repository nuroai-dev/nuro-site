import { collection } from "@/atlas/feature-copy.mjs";
import { iconFor, grid } from "@/atlas/blocks/explorer.mjs";

// A student's question travels with each example. The full explanation is
// available in the library, including the four playable water-cycle blocks.
const questions = {
  world: ["Can you show me a fjord from the inside?", "Kan du visa en fjord inifrån?"],
  showhow: ["How do I get x on its own?", "Hur får jag x ensamt?"],
  read: ["Can we read this one sentence at a time?", "Kan vi läsa en mening i taget?"],
  listen: ["Can you read this aloud a little slower?", "Kan du läsa det här lite långsammare?"],
  zoom: ["What’s inside a cloud?", "Vad finns inuti ett moln?"],
  beforeafter: ["What happens after I plant a seed?", "Vad händer när jag har sått ett frö?"],
  compare: ["How is my heart like a pump?", "Hur liknar mitt hjärta en pump?"],
  facts: ["Can I learn one fact at a time?", "Kan jag få lära mig en sak i taget?"],
  mindmap: ["Help me connect what I know about water.", "Hjälp mig att koppla ihop det jag vet om vatten."],
  drawtell: ["Can I draw my answer and explain it?", "Kan jag rita mitt svar och förklara det?"],
  comic: ["Show me a raindrop’s journey in pictures.", "Visa mig en regndroppes resa i bilder."],
  mycomic: ["Can I tell the story in my own words?", "Kan jag berätta med egna ord?"],
  poster: ["Help me make a poster about bees.", "Hjälp mig att göra en affisch om bin."],
  scaffold: ["How do I start my paragraph?", "Hur börjar jag mitt stycke?"],
  teacher: ["Can I be the teacher this time?", "Kan jag vara lärare den här gången?"],
  chain: ["How does a bee help an apple grow?", "Hur hjälper ett bi ett äpple att växa?"],
  lab: ["Does sugar dissolve faster in warm water?", "Löser sig socker snabbare i varmt vatten?"],
  escape: ["Give me a maths puzzle to unlock the door.", "Ge mig en mattegåta för att låsa upp dörren."],
  detective: ["Where did this solution go wrong?", "Var blev det fel i uträkningen?"],
  balance: ["Why do I need to change both sides?", "Varför måste jag ändra på båda sidor?"],
  drag: ["Can I put the water cycle in order?", "Kan jag sätta vattnets kretslopp i rätt ordning?"],
  catch: ["Let me practise spotting nouns.", "Jag vill öva på att känna igen substantiv."],
  spoterrors: ["Hide a mistake in a fact about bats.", "Göm ett fel i en faktatext om fladdermöss."],
  dialog: ["Can I interview a Viking sailor?", "Kan jag intervjua en viking som seglat över havet?"],
  practice: ["Can you help me practise multiplication?", "Kan du hjälpa mig att öva på multiplikation?"],
  openq: [
    "Ask me something I can explain in my own words.",
    "Fråga mig något jag kan förklara med egna ord.",
  ],
  truefalse: ["Quiz me on light and sound.", "Förhör mig på ljus och ljud."],
  todaythree: ["What should I revisit today?", "Vad ska jag repetera i dag?"],
  memory: ["Can I match each picture to a word?", "Kan jag para ihop varje bild med rätt ord?"],
  palace: ["Help me remember these words using a place.", "Hjälp mig minnas orden med hjälp av en plats."],
  fade: ["Can I fill in the missing words?", "Kan jag fylla i orden som saknas?"],
  echo: ["Can I practise saying “cloud”?", "Hur säger man ”moln” på engelska?"],
};

export function blockReel(lang, icon) {
  const t = (en, sv) => (lang === "sv" ? sv : en);
  const items = collection.flat();
  const title = t("Many ways to learn", "Många sätt att lära");
  const cards = items
    .map(([kind, en, sv]) => {
      const name = t(en, sv);
      const line = t(...questions[kind]);
      return `<button type="button" class="blockSlide" data-block="${kind}" data-question="${line}" aria-describedby="blockQuestion" tabindex="-1" hidden>
      <span class="blockFace">
        <span class="blockName">${iconFor(kind)}${name}</span>
        <span class="blockPicture" aria-hidden="true"></span>
        <span class="blockMore">${icon("plus")}</span>
      </span>
    </button>`;
    })
    .join("");
  return `<section class="featureSection js" id="nuroblocks" aria-labelledby="blockTitle" aria-roledescription="${t("carousel", "bildspel")}" tabindex="-1">
    <div class="reelSky" aria-hidden="true"></div>
    <div class="reelIntro wrap">
      <h3 id="blockTitle">${title}</h3>
      <p>${t("I build your lesson from short activities called NuroBlocks.", "Jag bygger din lektion av korta övningar som kallas NuroBlocks.")}</p>
    </div>
    <span class="blockMeasure" aria-hidden="true"></span>
    <div class="blockTrack">
      ${cards}
      <div class="blockQuestion" hidden>
        <span class="questionBubble" aria-hidden="true"></span>
        <span class="outgoing" aria-hidden="true"></span>
        <span id="blockQuestion"></span>
      </div>
    </div>
    <div class="reelControls">
      <button class="reelPrev" aria-label="${t("Previous NuroBlock", "Föregående NuroBlock")}">${icon("back")}</button>
      <button class="reelPlay" data-play="${t("Play slideshow", "Starta bildspel")}" data-pause="${t("Pause slideshow", "Pausa bildspel")}">
        <svg viewBox="0 0 48 48" class="reelClock" aria-hidden="true"><circle cx="24" cy="24" r="22.5" pathLength="1"/></svg>
        ${icon("play")}${icon("pause")}
      </button>
      <button class="reelNext" aria-label="${t("Next NuroBlock", "Nästa NuroBlock")}">${icon("arrow")}</button>
      <span class="reelCount" aria-hidden="true"><b>01</b> / ${items.length}</span>
      <button class="reelBrowse" aria-haspopup="dialog">${grid}${t("Browse all", "Visa alla")}</button>
    </div>
    <span class="sr" aria-live="off" aria-atomic="true"></span>
  </section>`;
}
