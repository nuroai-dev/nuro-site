import { illustration } from "./illustrations.js";
import { makeLake } from "./lake.js";

// Keep the illustrated scene and all activity state local to this dialog.
export function mountBlocks(library) {
  const $ = (selector) => library.querySelector(selector);
  const all = (selector) => Array.from(library.querySelectorAll(selector));
  const t = (en, sv) => (library.lang === "sv" ? sv : en);
  const { defs, scene } = makeLake("nb-");
  $(".symbols").innerHTML = defs;
  $(".live").innerHTML = scene;
  const feature = $("#featured"),
    list = $("#catalog"),
    controls = all("#options button");
  const range = $("#lensMove"),
    glass = $("#lens");
  let seed = 365;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 165; i++) {
    const j = document.createElement("i"),
      size = 1.2 + random() ** 3 * 5;
    j.style.cssText =
      "left:" +
      ((i % 15) * 6.66 + random() * 3) +
      "%;top:" +
      (Math.floor(i / 15) * 9 + random() * 4) +
      "%;--r:" +
      size +
      "%;--delay:-" +
      random() * 4 +
      "s;opacity:" +
      (0.42 + random() * 0.57);
    $("#misty").append(j);
  }
  range.oninput = () => {
    const p = +range.value / 100;
    glass.style.setProperty("--fraction", p);
    $("#misty").style.setProperty("--dx", (0.5 - p) * 51 + "%");
    range.setAttribute(
      "aria-valuetext",
      p < 0.35
        ? t("Left side of the cloud", "Vänster sida av molnet")
        : p > 0.65
          ? t("Right side of the cloud", "Höger sida av molnet")
          : t("Centre of the cloud", "Mitt i molnet"),
    );
  };
  range.oninput();
  const points = all("[data-point]");
  const facts = {
    "": t(
      ["Where does the water go?", "Tap a dot to explore the cloud and the lake."],
      ["Vart tar vattnet vägen?", "Tryck på en punkt för att utforska molnet och sjön."],
    ),
    cloud: t(
      ["Inside the cloud", "Water vapour cools and forms tiny drops. Slide the lens to see them."],
      ["Inuti molnet", "Vattenångan kyls ner och bildar små droppar. Dra förstoringsglaset för att se dem."],
    ),
    water: t(
      ["At the lake", "As the sun warms the lake, some of the water turns into invisible water vapour."],
      ["Vid sjön", "När solen värmer sjön blir en del av vattnet till osynlig vattenånga."],
    ),
  };
  function explore(spot) {
    feature.dataset.spot = spot;
    const [heading, text] = facts[spot];
    $("#zoomTitle").textContent = heading;
    $("#zoomFact").textContent = text;
    points.forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.point === spot);
      if (b.dataset.point === spot) b.dataset.visited = "";
      b.hidden = spot === "cloud" && b.dataset.point === spot;
    });
    range.hidden = spot !== "cloud";
  }
  for (const b of points)
    b.onclick = (e) => {
      explore(b.dataset.point);
      if (b.hidden && !e.detail) range.focus({ preventScroll: true });
    };
  explore("");
  const title = $("#sortTitle"),
    advice = $("#sortHint"),
    reorder = $("#sortReplay"),
    picks = all("[data-pick]");
  function resetSort() {
    feature.dataset.count = "0";
    title.textContent = t("What happens first?", "Vad händer först?");
    advice.textContent = t(
      "Put the stages in order, starting at the lake.",
      "Välj stegen i rätt ordning. Börja vid sjön.",
    );
    picks.forEach((b) => {
      b.disabled = false;
      b.hidden = false;
    });
    reorder.hidden = true;
  }
  resetSort();
  reorder.onclick = (e) => {
    resetSort();
    if (!e.detail) picks[0].focus();
  };
  for (const b of picks)
    b.onclick = (e) => {
      const n = +feature.dataset.count;
      if (+b.dataset.pick !== n) {
        advice.textContent =
          n === 0
            ? t("Think about what the sun does to the lake.", "Tänk på vad som händer när solen värmer sjön.")
            : t(
                "The vapour cools into tiny drops. What do they form?",
                "Ångan kyls ner och blir små droppar. Vad bildar de?",
              );
        if (
          !matchMedia("(prefers-reduced-motion: reduce)").matches &&
          !document.documentElement.hasAttribute("data-still")
        )
          advice.animate(
            [
              { opacity: 0.25, transform: "translateY(5px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 350, easing: "cubic-bezier(.22,1,.36,1)" },
          );
        return;
      }
      feature.dataset.count = String(n + 1);
      b.disabled = true;
      title.textContent = t(
        ["What comes next?", "And finally?", "Back to the lake."],
        ["Vad händer sedan?", "Och till sist?", "Tillbaka i sjön."],
      )[n];
      advice.textContent = t(
        [
          "Water vapour rises into cooler air.",
          "Tiny drops gather in a cloud.",
          "Water evaporates, clouds form and rain falls.",
        ],
        [
          "Vattenångan stiger upp i kallare luft.",
          "Små droppar samlas i ett moln.",
          "Vatten avdunstar, moln bildas och regnet faller.",
        ],
      )[n];
      if (n === 2) {
        picks.forEach((btn) => (btn.hidden = true));
        reorder.hidden = false;
      }
      if (!e.detail) (n === 2 ? reorder : picks.find((btn) => !btn.disabled)).focus();
    };
  // The first pass has one gap. The next asks for both words from memory.
  const gaps = all("[data-gap]"),
    bank = all("[data-word]"),
    next = $("#forget"),
    hint = $("#fadeHint");
  let round = 0,
    selected = null;
  function mark(b) {
    if (selected) selected.setAttribute("aria-pressed", "false");
    selected = b;
    if (selected) selected.setAttribute("aria-pressed", "true");
  }
  function prepare(n) {
    round = n;
    mark(null);
    next.hidden = n !== 0;
    next.textContent = t("Hide a word", "Dölj ett ord");
    hint.textContent = n
      ? t("Choose a word and tap its gap.", "Välj ett ord och tryck på rätt lucka.")
      : t("Read it once. Then try it from memory.", "Läs meningen en gång. Försök sedan minnas den.");
    gaps.forEach((g, i) => {
      g.disabled = i >= n;
      if (!g.disabled) {
        g.setAttribute("aria-label", t("Gap ", "Lucka ") + (i + 1));
        g.setAttribute("aria-pressed", "false");
      } else {
        g.removeAttribute("aria-label");
        g.removeAttribute("aria-pressed");
      }
    });
    for (const b of bank) {
      b.hidden = +b.dataset.word >= n;
      b.setAttribute("aria-pressed", "false");
    }
  }
  prepare(0);
  next.onclick = (e) => {
    prepare((round + 1) % (gaps.length + 1));
    if (!e.detail && round) bank.find((b) => !b.hidden).focus();
  };
  for (const b of [...bank, ...gaps])
    b.onclick = (e) => {
      if (selected === b) {
        mark(null);
        return;
      }
      const chosenWord = b.hasAttribute("data-word");
      if (!selected || chosenWord === selected.hasAttribute("data-word")) {
        mark(b);
        return;
      }
      const [word, gap] = chosenWord ? [b, selected] : [selected, b];
      mark(null);
      if (word.dataset.word !== gap.dataset.gap) {
        hint.textContent = t("Try that word in the other gap.", "Prova ordet i den andra luckan.");
        return;
      }
      word.hidden = true;
      gap.disabled = true;
      gap.removeAttribute("aria-label");
      gap.removeAttribute("aria-pressed");
      const left = bank.find((btn) => !btn.hidden);
      if (!left) {
        const done = round === gaps.length;
        hint.textContent = done
          ? t("That’s condensation.", "Det kallas kondensation.")
          : t("You’ve got it. Ready for two gaps?", "Precis! Redo för två luckor?");
        next.hidden = false;
        next.textContent = done ? t("Try again", "Försök igen") : t("Hide two words", "Dölj två ord");
      } else hint.textContent = t("One more word.", "Ett ord kvar.");
      if (!e.detail) (left || next).focus();
    };
  // Use the lake's original layers to show the same three weather states in
  // the library illustration and the playable comic.
  function drawPanels(selector) {
    for (const panel of all(selector)) {
      if (!panel.hasChildNodes())
        panel.append(...Array.from($(".live").children, (layer) => layer.cloneNode(true)));
    }
  }
  function choose(i) {
    if (i === 1) drawPanels("#panels .scenery");
    feature.dataset.mode = i;
    $("#options").style.setProperty("--spot", i);
    controls.forEach((b, index) => b.setAttribute("aria-pressed", index === i));
    all("[data-activity]").forEach((p) => (p.hidden = +p.dataset.activity !== i));
  }
  controls.forEach((b, i) => {
    b.onclick = () => choose(i);
    b.onkeydown = (e) => {
      const n = { Home: 0, End: 3, ArrowLeft: (i + 3) % 4, ArrowRight: (i + 1) % 4 }[e.key];
      if (n == null) return;
      e.preventDefault();
      choose(n);
      controls[n].focus({ preventScroll: true });
    };
  });
  const topics = all("#nbTopics button");
  const rows = all("#nbChoices ul");
  const items = all("#nbChoices li");
  const pages = all(".nbNotes [data-note]");
  const samples = all("[data-sample]");
  const art = $("#nbArt");
  const positions = rows.map(() => 0);
  let current = 0;
  function display(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    const kind = item.dataset.kind;
    const group = rows.indexOf(item.parentElement);
    const row = Array.from(rows[group].children).indexOf(item);
    positions[group] = row;
    rows.forEach((list, i) => {
      list.hidden = i !== group;
      topics[i].setAttribute("aria-pressed", group === i);
    });
    $("#nbTopics").style.setProperty("--tab", group);
    $("#nbChoices").style.setProperty("--row", row);
    $("#nbChoices").style.setProperty("--pair", Math.floor(row / 2));
    $("#nbChoices").style.setProperty("--side", row % 2);
    items.forEach((entry, i) => entry.firstElementChild.setAttribute("aria-pressed", i === current));
    pages.forEach((page) => (page.hidden = page.dataset.note !== kind));
    samples.forEach((button) => (button.hidden = button.dataset.sample !== kind));
    $("#nbIndex").textContent = current + 1;
    const { background, picture } = illustration(kind, t);
    $("#nbDetail").style.setProperty("--ambient", background);
    art.innerHTML = picture;
    if (kind === "comic") drawPanels("#nbArt .comic-scene");
  }
  function bindButtons(buttons, go) {
    buttons.forEach((button, i) => {
      button.onclick = () => go(i);
      button.onkeydown = (e) => {
        const last = buttons.length - 1;
        const parts = button.closest("#nbChoices") && matchMedia("(max-width:670px)").matches ? 2 : 1;
        const target = {
          Home: 0,
          End: last,
          ArrowRight: i + 1,
          ArrowLeft: i - 1,
          ArrowDown: i + parts,
          ArrowUp: i - parts,
        }[e.key];
        if (target == null) return;
        e.preventDefault();
        const next = (target + buttons.length) % buttons.length;
        go(next);
        buttons[next].focus();
      };
    });
  }
  const inGroup = (group, row) => items.indexOf(rows[group].children[row]);
  bindButtons(topics, (i) => display(inGroup(i, positions[i])));
  rows.forEach((group, i) =>
    bindButtons([...group.querySelectorAll("button")], (row) => display(inGroup(i, row))),
  );
  $("#nbPrev").onclick = () => display(current - 1);
  $("#nbNext").onclick = () => display(current + 1);
  function catalog(on, focus = true) {
    feature.hidden = on;
    list.hidden = !on;
    if (on) display(current);
    else art.replaceChildren();
    library.scrollTop = 0;
    if (focus) (on ? $(".nbHeading h2") : controls[+feature.dataset.mode]).focus({ preventScroll: true });
  }
  $("#browse").onclick = () => catalog(true);
  $("#return").onclick = () => catalog(false);
  for (const b of all("[data-try]"))
    b.onclick = () => {
      choose(+b.dataset.try);
      catalog(false);
    };
  let openedInCatalog;
  library.oncancel = (e) => {
    if (!list.hidden && !openedInCatalog) {
      e.preventDefault();
      catalog(false);
    }
  };

  $("#close").onclick = () => library.close();
  library.onclick = (e) => {
    if (e.target === library) library.close();
  };
  return (index) => {
    openedInCatalog = index != null;
    if (openedInCatalog) current = index;
    catalog(openedInCatalog, false);
    library.showModal();
    library.scrollTop = 0;
  };
}
