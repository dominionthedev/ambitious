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

- PRISM uses separate public homepage, discovery, world and project routes; creator management and collections live under the authenticated layout so public showcases remain shareable.
- Cloud world/product data uses authenticated server functions for writes and a publishable public client for reads; visitor collections are private under RLS.
- The original DominionDev showcase is a read-only built-in world, not an unclaimed user account; new worlds are owned through profiles.
- Use semantic Catppuccin accent classes and deterministic artwork for project surfaces, with PRISM photography reserved for the homepage brand.
