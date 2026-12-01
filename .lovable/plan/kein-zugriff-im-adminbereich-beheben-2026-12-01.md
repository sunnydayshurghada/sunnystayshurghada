# „Kein Zugriff" im Adminbereich beheben

## Was ich geprüft habe

- Ihr Konto (wafaa@fraktion42.net) ist weiterhin als Gastgeber freigeschaltet. Die Berechtigung ist in der Datenbank vorhanden und lesbar.
- Ihre Anmeldung selbst war erfolgreich (dreimal zwischen 15:00 und 15:02 Uhr).
- Nach keiner dieser Anmeldungen kam die Abfrage „Ist dieses Konto Gastgeber?" in der Datenbank an. Die Prüfung ist also schon vorher abgebrochen.
- Die Adminseite zeigt „Kein Zugriff" bei **jedem** Fehler an, auch wenn nur die Verbindung oder die Anmeldung kurz hakt. Die Meldung ist in diesem Fall also falsch.

Die genaue Abbruchstelle ist noch nicht bestätigt. Das System war rund zwei Monate nicht in Benutzung und wurde gerade erst wieder aufgeweckt; das kann eine Rolle spielen, ist aber noch nicht belegt.

## Vorgehen

1. **Fehler nachstellen.** Ich melde mich mit einem vorübergehenden Test-Gastgeberkonto an, in der Vorschau und auf der veröffentlichten Seite, und lese die tatsächliche Fehlermeldung der Zugriffsprüfung aus. Das Testkonto wird danach wieder entfernt; Ihr Konto und Ihre Daten bleiben unberührt.
2. **Ursache beheben.** Je nach Ergebnis korrigiere ich die Stelle, an der die Prüfung abbricht (Weitergabe der Anmeldung an den Server, Prüfung der Anmeldung auf dem Server oder die Abfrage der Berechtigung).
3. **Adminseite robuster machen.**
   - „Kein Zugriff" erscheint nur noch, wenn das Konto wirklich nicht freigeschaltet ist.
   - Bei einem technischen Fehler erscheint stattdessen „Der Adminbereich konnte nicht geladen werden" mit der Schaltfläche „Erneut versuchen".
   - Vor der Prüfung wird die Anmeldung automatisch aufgefrischt und die Prüfung einmal wiederholt.
   - Dieselbe Trennung gilt für den Eigentümer- und den Mitarbeiterbereich.
   - Texte in Deutsch, Englisch und Arabisch (übrige Sprachen werden mitgepflegt).
4. **Prüfen.** Anmeldung als Gastgeber: Adminbereich öffnet sich mit Buchungen und Kalender. Anmeldung ohne Berechtigung: „Kein Zugriff". Dazu ein automatischer Test für beide Fälle.

Es werden keine Daten, Buchungen oder Einstellungen gelöscht oder verändert.

## Technische Details

- `user_roles` enthält für die Nutzerin `admin` und `super_admin`; SELECT-Grant für `authenticated` und Policy `user_id = auth.uid()` sind vorhanden. Keine Postgres-Fehler im Zeitraum.
- API-Logs: nach `POST /auth/v1/token` und `GET /auth/v1/user` folgt kein `/rest/v1/user_roles` und kein JWKS-Abruf. `currentUserIsAdmin` in `src/lib/admin.functions.ts` wurde also nicht erreicht; `requireSupabaseAuth` hat vorher geworfen oder der Aufruf ist im Browser gescheitert.
- `src/routes/_authenticated/admin.tsx`: `isAdmin = data?.isAdmin ?? false`. Wirft `getAdminSession`/`listAdminData`, ist `data` undefiniert und es wird der „no access"-Zweig gerendert; `isError`/`error` der Query werden nicht ausgewertet.
- Veröffentlichter Build ist aktuell; `attachSupabaseAuth` ist dort in `functionMiddleware` registriert, die Serverfunktion antwortet ohne Token korrekt mit „Unauthorized".
- Umsetzung Schritt 3: `isError` der Query getrennt behandeln, `retry` für Auth-Fehler nach `supabase.auth.refreshSession()`, Fehlergrund per `console.error` protokollieren; gleiche Behandlung in `owner.tsx` und `staff.tsx`. Neue i18n-Schlüssel `admin.load_error_*` in allen sechs Sprachdateien.
- Test: Vitest für die Unterscheidung „Fehler" gegenüber „nicht freigeschaltet" sowie für die Rollenprüfung.
