// One code per ad, used as nuroai.dev/sv?k=a1. The browser, the server and the count share this list.
export const AD_CODES = ["a1", "a2", "a3", "b1", "b2", "b3", "c1", "c2", "c3"];
export const AD_PARAM = "k";

/** The listed code in any letter case, otherwise undefined. @param {unknown} value */
export function adCode(value) {
  if (typeof value !== "string") return undefined;
  return AD_CODES.find((code) => code === value.toLowerCase());
}

/** The code in an address's query. @param {string} search */
export function adCodeIn(search) {
  return adCode(new URLSearchParams(search).get(AD_PARAM));
}
