// Prints waitlist signups per ad code, from the protected export. Shows no personal data.
// WAITLIST_EXPORT_TOKEN=... npm run count:ads [-- http://localhost:3300]
import { AD_CODES } from "../src/lib/waitlist/ad-code.mjs";

const base = process.argv[2] ?? "https://nuroai.dev";
const token = process.env.WAITLIST_EXPORT_TOKEN;
if (!token) throw new Error("Set WAITLIST_EXPORT_TOKEN");
const response = await fetch(new URL("/api/waitlist-export", base), { headers: { Authorization: `Bearer ${token}` } });
if (!response.ok) throw new Error(`The export answered ${response.status}`);
const { entries } = await response.json();

const signups = entries.filter((entry) => !("_unparsed" in entry));
const counts = new Map(AD_CODES.map((code) => [code, 0]));
let without = 0;
// A code later taken off the list still gets its own line.
for (const { ad_code: code } of signups) {
  if (code) counts.set(code, (counts.get(code) ?? 0) + 1);
  else without++;
}
const line = (name, count) => console.log(name.padEnd(10) + String(count).padStart(6));
for (const [code, count] of counts) line(code, count);
line("no code", without);
line("total", signups.length);
if (signups.length < entries.length) line("unreadable", entries.length - signups.length);
