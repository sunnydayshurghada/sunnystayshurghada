import { describe, expect, it, vi } from "vitest";
import { resolveAccessState, withSessionRetry } from "../src/lib/access-state";

describe("access gate: a failed check is not a missing permission", () => {
  it("shows an error, not 'no access', when the check fails", () => {
    expect(resolveAccessState({ isLoading: false, isError: true, granted: undefined })).toBe("error");
  });

  it("shows 'no access' only when the check answered that the account is not a host", () => {
    expect(resolveAccessState({ isLoading: false, isError: false, granted: false })).toBe("denied");
  });

  it("lets a host in", () => {
    expect(resolveAccessState({ isLoading: false, isError: false, granted: true })).toBe("granted");
  });

  it("stays in loading while the check runs", () => {
    expect(resolveAccessState({ isLoading: true, isError: false, granted: undefined })).toBe("loading");
  });
});

describe("access gate: sign-in is refreshed once before giving up", () => {
  it("retries once after a successful refresh", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const run = vi.fn().mockRejectedValueOnce(new Error("Unauthorized")).mockResolvedValueOnce("ok");
    const refresh = vi.fn().mockResolvedValue(true);
    await expect(withSessionRetry(run, refresh)).resolves.toBe("ok");
    expect(run).toHaveBeenCalledTimes(2);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("fails with no_session when the sign-in cannot be refreshed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const run = vi.fn().mockRejectedValue(new Error("Unauthorized"));
    await expect(withSessionRetry(run, async () => false)).rejects.toThrow("no_session");
    expect(run).toHaveBeenCalledTimes(1);
  });
});
