ALTER TABLE public.worlds DROP CONSTRAINT worlds_accent_check;
ALTER TABLE public.worlds ADD CONSTRAINT worlds_accent_check CHECK (accent = ANY (ARRAY['cyan','rose','amber','violet','verdant','azure','mauve','peach','teal','sky','pink','green','yellow','red','lavender']));
ALTER TABLE public.products DROP CONSTRAINT products_accent_check;
ALTER TABLE public.products ADD CONSTRAINT products_accent_check CHECK (accent = ANY (ARRAY['cyan','rose','amber','violet','verdant','azure','mauve','peach','teal','sky','pink','green','yellow','red','lavender']));
ALTER TABLE public.worlds DROP CONSTRAINT worlds_handle_check;
ALTER TABLE public.worlds ADD CONSTRAINT worlds_handle_check CHECK (handle ~ '^[a-z0-9][a-z0-9-]{2,29}$');
ALTER TABLE public.worlds ALTER COLUMN accent SET DEFAULT 'cyan';
ALTER TABLE public.products ALTER COLUMN accent SET DEFAULT 'cyan';