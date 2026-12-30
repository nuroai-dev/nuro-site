// Carries the ad code to the next page of this site in the address, so nothing is stored here.
import { AD_PARAM, adCodeIn } from "@/lib/waitlist/ad-code.mjs";

function carry(event: Event) {
  const code = adCodeIn(location.search);
  if (!code || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  // Never on links that leave the site; links within the page keep the address as it is.
  if (!link || link.origin !== location.origin || link.getAttribute("href")!.startsWith("#")) return;
  const query = new URLSearchParams(link.search);
  query.set(AD_PARAM, code);
  link.search = query.toString();
}
// Before the page's own link handlers. The last two cover opening a link in a new tab.
for (const name of ["click", "pointerdown", "contextmenu"]) document.addEventListener(name, carry, true);
