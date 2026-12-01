import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

/** Shown when a protected area could not be loaded — not a permission verdict. */
export function AccessErrorPanel({
  onRetry,
  onSignOut,
  busy,
}: {
  onRetry: () => void;
  onSignOut: () => void;
  busy?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const dir = i18n.language.startsWith("ar") ? "rtl" : "ltr";
  return (
    <main className="min-h-screen bg-sand flex items-center justify-center px-6" dir={dir}>
      <div className="bg-card rounded-3xl border border-forest/10 p-10 max-w-md text-center">
        <div className="flex justify-center mb-6">
          <LanguageSwitcher />
        </div>
        <h1 className="font-display text-2xl text-forest mb-3">{t("admin.load_error_title")}</h1>
        <p className="text-sm text-forest/70 mb-6">{t("admin.load_error_body")}</p>
        <button
          onClick={onRetry}
          disabled={busy}
          className="mb-5 w-full rounded-full bg-gold px-6 py-3 text-xs uppercase tracking-[0.25em] text-forest disabled:opacity-60"
        >
          {t("admin.load_error_retry")}
        </button>
        <button
          onClick={onSignOut}
          className="text-xs uppercase tracking-[0.25em] text-forest/60 hover:text-gold"
        >
          {t("admin.load_error_signin")}
        </button>
      </div>
    </main>
  );
}
