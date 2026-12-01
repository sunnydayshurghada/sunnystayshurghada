<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Protected areas (admin, owner, staff) must keep "check failed" separate from "no permission": gate on `resolveAccessState` and wrap the access call in `withSessionRetry` (`src/lib/access-state.ts`). Why: a transient auth/network failure once showed hosts a false "no access" page.
