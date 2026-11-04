import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowUpRight, ArrowDown, MoveUpRight, Fingerprint, Layers, Check, Circle } from 'lucide-react';
import { Shell } from '@/components/platform/Shell';
import { Button } from '@/components/ui/button';
import { meta } from '@/lib/prism';
import surface from '@/assets/ambitious-surface.jpg';

export const Route = createFileRoute('/')({
  head: () => meta('Work in becoming', 'Ambitious is a home for creators, their projects, ideas and what comes next.'),
  component: Home,
});

function Home() {
  const [view, setView] = useState<'identity' | 'work' | 'progress'>('identity');
  return <Shell>
    <section className="ambitious-hero">
      <div className="ambitious-material" aria-hidden="true"><img src={surface} alt="" width={1920} height={1024}/></div>
      <div className="ambitious-hero-copy">
        <p className="ambitious-kicker"><span/> FOR THE THINGS YOU HAVEN’T BUILT YET. AND THE ONES YOU HAVE.</p>
        <h1>Ambitious<span>.</span></h1>
        <h2>Good work.<br/>An unmistakable presence.</h2>
        <p>A home for what you make, what you imagine,<br className="hidden sm:block"/> and everything you’re becoming.</p>
        <div className="ambitious-actions">
          <Button asChild size="lg"><Link to="/auth">Make your presence <ArrowUpRight/></Link></Button>
          <Button asChild variant="ghost" size="lg"><Link to="/explore">Discover creators <ArrowUpRight/></Link></Button>
        </div>
      </div>
      <div className="ambitious-hero-foot"><span>INDEPENDENT MINDS. SHARED POSSIBILITIES.</span><Button asChild variant="ghost" size="icon" title="See the Ambitious design study"><a href="#identity"><ArrowDown/></a></Button><span>ALWAYS IN BECOMING / 001</span></div>
    </section>

    <section id="identity" className="ambitious-study">
      <div className="study-heading"><p className="ambitious-kicker">01 / AN IDENTITY IN THE MAKING</p><span className="study-label">AMBITION, GIVEN FORM <MoveUpRight size={15}/></span></div>
      <div className="study-intro"><h2>More than finished work.<br/><em>The shape of what’s next.</em></h2><p>The project. The possibility. The person behind it.<br/>A presence that grows with you.</p></div>
      <div className="study-profile">
        <div className="study-avatar" aria-hidden="true">a.</div>
        <div><h3>Ambitious</h3><p>An independent idea, taking shape.</p></div>
        <span className="study-status"><span/> Design study</span>
      </div>
      <div className="study-tabs" role="tablist" aria-label="Ambitious design study">
        {(['identity','work','progress'] as const).map(v => <Button key={v} role="tab" aria-selected={view===v} aria-controls={`study-${v}`} id={`tab-${v}`} variant="ghost" className={view===v?'study-tab active':'study-tab'} onClick={()=>setView(v)}>{v==='identity'?<Fingerprint size={16}/>:v==='work'?<Layers size={16}/>:<Circle size={16}/>} {v==='identity'?'Identity':v==='work'?'The work':'In progress'}</Button>)}
      </div>
      <div role="tabpanel" id={`study-${view}`} aria-labelledby={`tab-${view}`} className="study-panel" key={view}>
        {view==='identity'?<div className="identity-layout"><div className="identity-wordmark"><span className="ambitious-kicker">A SIGNATURE, NOT A TEMPLATE.</span><p>Ambitious.</p></div><div className="identity-details"><div><span className="ambitious-kicker">01 / CHARACTER</span><h4>Expressive. Intentional. Alive.</h4></div><div className="identity-swatches"><span className="swatch-carbon" title="Carbon"/><span className="swatch-cyan" title="Blooming cyan"/><span className="swatch-rose" title="Rose streak · HSL 330°"/><span className="swatch-paper" title="Soft white"/></div><p>Carbon / Bloom / Rose / Light</p></div></div>:view==='work'?<div className="study-work"><img src={surface} alt="Cyan light passing through a textured surface with rose streaks" width={1920} height={1024} loading="lazy"/><div><span className="ambitious-kicker">AMBITION / 001</span><h4>A presence for the things we make.</h4><p>Ambitious · Brand & product exploration</p><span className="study-status">In development</span></div></div>:<div className="study-timeline"><div><Check/><span>Purpose</span><p>A home for work and possibility.</p><span>Defined</span></div><div className="current"><Circle/><span>Identity</span><p>Light, material, colour and character.</p><span>In review</span></div><div><Circle/><span>Experience</span><p>Creator profiles and the work within them.</p><span>Up next</span></div></div>}
      </div>
    </section>
    <section className="ambitious-end"><p className="ambitious-kicker">THE NEXT CHAPTER IS YOURS.</p><h2>Leave your <em>signature.</em></h2><Button asChild variant="outline" size="lg"><Link to="/auth">Start with you <ArrowUpRight/></Link></Button></section>
  </Shell>;
}
