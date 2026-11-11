import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Bookmark, LogOut } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BrandMark } from "@/components/ambitious/BrandMark";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthProvider";

export function Shell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const path = useLocation().pathname;
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <div className="ambitious-home platform min-h-screen">
      <header className="platform-header">
        <Link to="/" className="amb-wordmark" aria-label="Ambitious home" onClick={close}>
          <BrandMark className="amb-logo" /><span>ambitious</span>
        </Link>
        <div className="amb-navigation">
          <nav id="platform-menu" className={`amb-menu ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
            <Link to="/explore" className={path === "/explore" ? "is-current" : ""} onClick={close}>Explore</Link>
            {user ? (
              <>
                <Link to="/collection" className="platform-menu-icon" aria-label="Your library" onClick={close}><Bookmark size={15} /> Library</Link>
                <Link to="/atelier" className="amb-menu-cta" onClick={close}>My Atelier <ArrowUpRight /></Link>
                <button type="button" className="platform-sign-out" title="Sign out" aria-label="Sign out" onClick={async () => {
                  await cache.cancelQueries();
                  cache.clear();
                  await supabase.auth.signOut();
                  close();
                  navigate({ to: "/auth", replace: true });
                }}><LogOut size={16} /></button>
              </>
            ) : (
              <>
                <Link to="/auth" onClick={close}>Sign in</Link>
                <Link className="amb-menu-cta" to="/auth" onClick={close}>Start your Atelier <ArrowUpRight /></Link>
              </>
            )}
          </nav>
          <button type="button" className="amb-menu-trigger" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="platform-menu" onClick={() => setMenuOpen((open) => !open)}>~</button>
        </div>
      </header>
      {children}
      <footer className="amb-footer platform-footer">
        <Link to="/" className="amb-wordmark"><BrandMark className="amb-logo" /><span>ambitious</span></Link>
        <p>A place for the work.<br />And everything it’s becoming.</p>
        <span>AMBITIOUS.LAND © 2026</span>
      </footer>
    </div>
  );
}
