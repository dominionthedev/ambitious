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

- Keep public showcase surfaces (landing, discovery, creator profile, work page) public and shareable; put creator management and visitor-private saves under the authenticated layout.
- Route writes through authenticated server functions and public reads through a publishable client; keep visitor-saved items private under row-level security.
- Platform content is creator-owned. Never seed a built-in personal showcase or inject a specific person's repositories or designs as default platform content.
- Derive visual identity from theme tokens and the brand/design-kit layers, never from hardcoded palette utilities; generate work artwork deterministically from the work's own identity.
- Database tables keep their original internal names (worlds = Ateliers, products = Pursuits); app code and copy use Atelier/Pursuit vocabulary. Why: renaming live tables would break the running app.
