import { ArrowRight, Check, Pencil } from "@/components/site/icons";
import { useTranslation } from "@/components/site/language";
import type { WaitlistFlow } from "./use-waitlist";

export function WaitlistConfirmation({ flow }: { flow: WaitlistFlow }) {
  const { t } = useTranslation();
  const canComment = Boolean(flow.entry?.editToken);
  const hasText = flow.draft.message.trim().length > 0;
  return <div className="landing-confirmation">
    <div className="landing-receipt landing-step-reveal">
      <span className="landing-receipt-check" aria-hidden="true"><Check size={20} strokeWidth={1.8} /></span>
      <div>
        <p>{t("landingWaitlist.registeredEmail")}</p>
        <strong>{flow.entry?.email}</strong>
      </div>
    </div>
    {canComment && <form className="landing-comment landing-step-reveal" onSubmit={(event) => {
      event.preventDefault(); if (hasText) void flow.save("done");
    }}>
      <label htmlFor="landing-message">{t("landingWaitlist.messageLabel")}</label>
      <textarea id="landing-message" name="message" rows={3} maxLength={1000}
        value={flow.draft.message} onChange={(event) => flow.setMessage(event.target.value)}
        placeholder={t("landingWaitlist.messagePlaceholder")} disabled={flow.busy}
        aria-describedby="landing-message-hint" />
      <div className="landing-comment-footer">
        <p id="landing-message-hint" role="status">{t(flow.noted ? "landingWaitlist.messageSent" : "landingWaitlist.messageHint")}</p>
        <button className="landing-primary" data-variant={hasText && !flow.noted ? undefined : "quiet"} type="submit" disabled={flow.busy || !hasText || flow.noted}>
          {t(flow.busy ? "landingWaitlist.joining" : "landingWaitlist.send")}
          <ArrowRight className="site-arrow" data-direction="right" size={16} aria-hidden="true" />
        </button>
      </div>
      {flow.error && <p className="landing-error" role="alert">{t("landingWaitlist.saveError")}</p>}
    </form>}
    <div className="landing-done-actions landing-step-reveal">
      {flow.entry?.editToken && <button className="landing-edit" type="button" onClick={flow.back}>
        <Pencil size={14} aria-hidden="true" />{t("landingWaitlist.edit")}
      </button>}
      <button className="landing-text-button" type="button" onClick={flow.reset}>{t("landingWaitlist.anotherEmail")}</button>
    </div>
  </div>;
}
