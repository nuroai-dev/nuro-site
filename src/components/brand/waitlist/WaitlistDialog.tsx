import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/i18n/ui";
import { SiteLanguage, useTranslation } from "@/components/site/language";
import { StepTransition } from "@/components/site/StepTransition";
import { X } from "@/components/site/icons";
import type { BirthResponse } from "../birth/use-birth-character";
import { useWaitlist } from "./use-waitlist";
import { EmailForm } from "./email-form";
import { InterestForm } from "./interest-form";
import { WaitlistConfirmation } from "./waitlist-confirmation";
import "./waitlist.css";

function Signup({ lang }: { lang: Lang }) {
  const { t } = useTranslation();
  const [mood, setMood] = useState("happy");
  const respond: BirthResponse = (expression) => setMood(expression);
  const flow = useWaitlist(respond);
  const heading = useRef<HTMLHeadingElement>(null);
  const sv = lang === "sv";
  const ages = flow.draft.roles.length === 1 && flow.draft.roles[0] === "parent"
    ? "agesParent" : flow.draft.roles.length && !flow.draft.roles.includes("parent") ? "agesSchool" : "agesMixed";
  const title = flow.step === "email" ? "join" : flow.step === "roles" ? "joined"
    : flow.step === "ages" ? ages : flow.duplicate ? "duplicate" : "done";
  const hint = flow.step === "email" ? (sv ? "För föräldrar och skolpersonal." : "For parents and educators.")
    : t("landingWaitlist." + (flow.step === "roles" ? "invitation" : flow.step === "ages" ? "agesHint" : "doneMessage"));

  return <>
    <img className="signup-face" src={"/stills/" + mood + "-256.webp"} alt="" width="68" height="68" />
    <h2 id="signup-title" ref={heading} tabIndex={-1} aria-live="polite">{t("landingWaitlist." + title)}</h2>
    <p className="signup-hint">{hint}</p>
    <StepTransition transitionKey={flow.step} onEntered={() => {
      const field = flow.step === "email" ? document.getElementById("landing-email") : heading.current;
      field?.focus({ preventScroll: true });
    }}>
      {flow.step === "email" ? <EmailForm flow={flow} respond={respond} />
        : flow.step === "done" ? <WaitlistConfirmation flow={flow} /> : <InterestForm flow={flow} />}
    </StepTransition>
    {flow.step === "email" && <a className="signup-policy" href={sv ? "/sv/privacy" : "/privacy"}>{sv ? "Integritetspolicy" : "Privacy policy"}</a>}
  </>;
}

export default function WaitlistDialog({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const dialog = ref.current!;
    const show = () => {
      if (dialog.open) return;
      setOpen(true);
      dialog.showModal();
      document.dispatchEvent(new Event("nuro:open"));
    };
    const activate = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest("[data-join]")) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show();
    };
    const fromHash = () => { if (location.hash === "#waitlist") show(); };
    document.addEventListener("click", activate);
    window.addEventListener("hashchange", fromHash);
    if (new URLSearchParams(location.search).get("join") === "1") show();
    else fromHash();
    return () => {
      document.removeEventListener("click", activate);
      window.removeEventListener("hashchange", fromHash);
    };
  }, []);
  return <dialog ref={ref} className="signup" aria-labelledby="signup-title"
    onClose={() => {
      setOpen(false);
      document.dispatchEvent(new Event("nuro:close"));
    }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const r = event.currentTarget.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
        event.currentTarget.close();
    }}>
    <button className="exit circle" aria-label={lang === "sv" ? "Stäng" : "Close"} onClick={() => ref.current?.close()}><X size={20} /></button>
    {open && <SiteLanguage lang={lang}><Signup lang={lang} /></SiteLanguage>}
  </dialog>;
}
