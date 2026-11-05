import { Link, useNavigate, useLocation } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, LogOut, Bookmark } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from './AuthProvider';
import { supabase } from '@/integrations/supabase/client';
export function Shell({children,immersive=false}:{children:ReactNode;immersive?:boolean}) {
  const {user}=useAuth(); const nav=useNavigate(); const cache=useQueryClient(); const path=useLocation().pathname;
  const [open,setOpen]=useState(false);
  return <div className={`platform min-h-screen bg-background ${immersive?'platform-immersive':''}`}>
    <header className="platform-header"><Link to="/" className="brand">a<span className="text-primary">.</span></Link><span className="header-edition">AMBITION HAS A HOME.</span>
      <div className={`corner-navigation ${open?'is-open':''}`} onMouseEnter={()=>setOpen(true)} onMouseLeave={()=>setOpen(false)}>
        <nav id="corner-menu" aria-label="Main navigation" inert={!open}>
          <Link to="/" className={path==='/'?'text-foreground':'text-muted-foreground'}>Home</Link>
          <Link to="/explore" className={path==='/explore'?'text-foreground':'text-muted-foreground'}>Discover</Link>
          {user?<><Button variant="ghost" size="icon" asChild title="Collection"><Link to="/collection"><Bookmark/></Link></Button><Link to="/studio">My profile</Link><Button variant="ghost" size="icon" title="Sign out" onClick={async()=>{await cache.cancelQueries();cache.clear();await supabase.auth.signOut();nav({to:'/auth',replace:true});}}><LogOut/></Button></>:<Link to="/auth">Sign in <ArrowUpRight size={13}/></Link>}
        </nav><Button variant="ghost" size="icon" className="tilde-button" aria-label="Toggle navigation" aria-expanded={open} aria-controls="corner-menu" onClick={()=>setOpen(!open)}>~</Button>
      </div>
    </header>{children}<footer className="platform-footer"><Link to="/" className="footer-brand">Ambitious.</Link><span>Work in becoming.</span><span className="font-mono text-xs">INDEPENDENT BY NATURE.</span></footer>
  </div>;
}
