ALTER TABLE public.worlds
  ADD COLUMN template TEXT NOT NULL DEFAULT 'atmosphere',
  ADD COLUMN logo_url TEXT NOT NULL DEFAULT '',
  ADD COLUMN motion TEXT NOT NULL DEFAULT 'slow';

ALTER TABLE public.products
  ADD COLUMN kind TEXT NOT NULL DEFAULT 'project',
  ADD COLUMN stage TEXT NOT NULL DEFAULT 'building',
  ADD COLUMN release_at TIMESTAMPTZ,
  ADD COLUMN milestone_label TEXT NOT NULL DEFAULT '',
  ADD COLUMN preview_url TEXT NOT NULL DEFAULT '',
  ADD COLUMN logo_url TEXT NOT NULL DEFAULT '';

COMMENT ON COLUMN public.worlds.template IS 'Atelier design template: atmosphere, editorial, or minimal.';
COMMENT ON COLUMN public.worlds.logo_url IS 'Optional creator-owned Atelier logo URL.';
COMMENT ON COLUMN public.worlds.motion IS 'Atelier motion preference: slow or reduced.';
COMMENT ON COLUMN public.products.kind IS 'Pursuit type: project, product, theory, writing, experiment, goal, or idea.';
COMMENT ON COLUMN public.products.stage IS 'Pursuit lifecycle: idea, building, preview, beta, or released.';
COMMENT ON COLUMN public.products.release_at IS 'Optional upcoming release date used for the public countdown.';
COMMENT ON COLUMN public.products.milestone_label IS 'Optional label for the next milestone or release.';
COMMENT ON COLUMN public.products.preview_url IS 'Optional public preview, early-access, or beta URL.';
COMMENT ON COLUMN public.products.logo_url IS 'Optional Pursuit-owned logo URL.';