// Asks before anything is loaded from Meta, remembers the answer and can take it back.
import "./consent.css";

const KEY = "nuro-ad-consent";
const copy = {
  en: {
    title: "May we measure our ads?",
    text: "If you accept, we tell Meta (Facebook and Instagram) that you visited this page and if you join the waitlist. Meta also receives your IP address and browser details, and may link them to your account. We never send your email or your answers. You can change your choice at the bottom of the page.",
    policy: "Privacy policy",
    href: "/privacy",
    no: "Decline",
    yes: "Accept",
  },
  sv: {
    title: "Får vi mäta våra annonser?",
    text: "Om du godkänner berättar vi för Meta (Facebook och Instagram) att du besökt sidan och om du går med på väntelistan. Meta får också din IP-adress och uppgifter om din webbläsare, och kan koppla dem till ditt konto. Vi skickar aldrig din e-postadress eller dina svar. Du kan ändra ditt val längst ner på sidan.",
    policy: "Integritetspolicy",
    href: "/sv/privacy",
    no: "Neka",
    yes: "Godkänn",
  },
};

let unsaved = null,
  frame = null,
  ready = null,
  opener = null;
function chosen() {
  try {
    return localStorage.getItem(KEY) ?? unsaved;
  } catch {
    // Storage is blocked: the choice lasts until the page is left.
    return unsaved;
  }
}
function remember(value) {
  unsaved = value;
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // Kept in memory above.
  }
}

/** Removing the frame removes Meta's script with it, so nothing more can be sent. */
function stop() {
  frame?.remove();
  frame = null;
}
/** The frame cannot set these on this site; a cookie left by anything else goes too. */
function forget() {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.slice(0, -1).map((_, i) => `; domain=${parts.slice(i).join(".")}`)];
  for (const name of ["_fbp", "_fbc"])
    for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
}
async function send(name) {
  await ready;
  // Read again: the choice may have been withdrawn in another tab.
  if (chosen() !== "yes") stop();
  // The sandboxed frame has no origin to address. Only the event name is passed.
  frame?.contentWindow.postMessage(name, "*");
}
function start() {
  if (frame) return;
  frame = document.createElement("iframe");
  frame.hidden = true;
  // Without allow-same-origin the script in the frame cannot reach this page or its storage.
  frame.setAttribute("sandbox", "allow-scripts");
  frame.referrerPolicy = "no-referrer";
  frame.src = "/measure";
  ready = new Promise((done) => frame.addEventListener("load", done, { once: true }));
  document.body.append(frame);
  send("PageView");
}

const banner = document.createElement("section");
banner.id = "ad-consent";
banner.className = "consent";
banner.hidden = true;
banner.setAttribute("aria-labelledby", "ad-consent-title");
banner.innerHTML = `<p class="consentTitle" id="ad-consent-title" tabindex="-1"></p>
<p class="consentText"><span></span> <a></a></p>
<div class="consentChoices"><button type="button" class="pill" data-choice="no"></button><button type="button" class="pill" data-choice="yes"></button></div>`;
const title = banner.querySelector(".consentTitle");
function label() {
  const c = copy[document.documentElement.lang];
  title.textContent = c.title;
  banner.querySelector(".consentText span").textContent = c.text;
  const link = banner.querySelector("a");
  link.textContent = c.policy;
  link.href = c.href;
  for (const button of banner.querySelectorAll("button")) button.textContent = c[button.dataset.choice];
}
label();
document.addEventListener("nuro-language", label);
document.querySelector("body > header").before(banner);

banner.addEventListener("click", (event) => {
  const value = event.target.closest("[data-choice]")?.dataset.choice;
  if (!value) return;
  remember(value);
  banner.hidden = true;
  opener?.focus();
  opener = null;
  if (value === "yes") start();
  else {
    stop();
    forget();
  }
});
document.querySelector("[data-ad-consent]").addEventListener("click", (event) => {
  event.preventDefault();
  opener = event.currentTarget;
  banner.hidden = false;
  title.focus({ preventScroll: true });
});
document.addEventListener("nuro-signup", () => send("Lead"));

// Meta's script counts a page restored by the Back button by itself. Taking the frame away
// on leaving means the saved choice is always read again before anything is sent.
addEventListener("pagehide", stop);
addEventListener("pageshow", (event) => {
  if (event.persisted) apply();
});
function apply() {
  if (chosen() === "yes") start();
  else stop();
  banner.hidden = chosen() !== null;
}
apply();
