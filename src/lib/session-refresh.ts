import { supabase } from "@/integrations/supabase/client";

/** Refreshes the browser sign-in; false when no usable sign-in is left. */
export async function refreshSignIn(): Promise<boolean> {
  try {
    const { data, error } = await supabase.auth.refreshSession();
    return !error && Boolean(data.session?.access_token);
  } catch {
    return false;
  }
}
