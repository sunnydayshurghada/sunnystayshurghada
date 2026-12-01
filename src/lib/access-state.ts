/**
 * Access gates for the protected areas. A failed check (network, expired
 * sign-in, server error) is never the same thing as "this account has no
 * permission", so the two are kept as separate states.
 */
export type AccessState = "loading" | "error" | "denied" | "granted";

export function resolveAccessState(input: {
  isLoading: boolean;
  isError: boolean;
  /** undefined while the check has not answered yet */
  granted: boolean | undefined;
}): AccessState {
  if (input.isLoading) return "loading";
  if (input.isError || input.granted === undefined) return "error";
  return input.granted ? "granted" : "denied";
}

/**
 * Runs a protected call; when it fails, refreshes the sign-in once and tries
 * again. Throws "no_session" when there is no sign-in left to refresh.
 */
export async function withSessionRetry<T>(
  run: () => Promise<T>,
  refresh: () => Promise<boolean>,
): Promise<T> {
  try {
    return await run();
  } catch (first) {
    console.error("[access] protected call failed, refreshing sign-in", first);
    const ok = await refresh();
    if (!ok) throw new Error("no_session");
    return run();
  }
}
