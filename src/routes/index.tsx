import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { Shell } from '@/components/platform/Shell';
import { Button } from '@/components/ui/button';
import { meta } from '@/lib/prism';
import { AmbientSurface } from '@/components/platform/AmbientSurface';

export const Route = createFileRoute('/')({
  head: () => meta('Work in becoming', 'Ambitious is a home for creators, their projects, ideas and what comes next.'),
  component: Home,
});

function Home() {
  return <Shell immersive>
    <main>
    <section className="ambitious-hero">
      <AmbientSurface />
      <div className="ambitious-hero-copy">
        <p className="ambitious-kicker">FOR THE RESTLESS. THE MAKERS. THE NOT-YET.</p>
        <h1>Ambitious<span>.</span></h1>
        <h2>Never just a finished thing.</h2>
        <p>Your work. Your ideas. Everything you’re becoming.</p>
        <div className="ambitious-actions">
          <Button asChild variant="signature" size="lg"><Link to="/auth">Make your presence <ArrowUpRight/></Link></Button>
          <Button asChild variant="signature" size="lg"><Link to="/explore">Find your people <ArrowUpRight/></Link></Button>
        </div>
      </div>
      <div className="ambitious-hero-foot"><span>A LITTLE LESS ORDINARY.</span><Button asChild variant="ghost" size="icon" title="Continue down the page"><a href="#becoming"><ArrowDown/></a></Button><span>ALWAYS IN BECOMING</span></div>
    </section>
    <section id="becoming" className="becoming-band">
      <div className="becoming-heading"><p className="ambitious-kicker">01 / WORK IN BECOMING</p><span className="ambitious-kicker">THERE’S A PERSON BEHIND IT.</span></div>
      <div className="becoming-intro"><h2>Some things are built.<br/>Others are <em>becoming.</em></h2><p>A project you’re proud of. A theory you can’t shake. Something still taking shape.<br/><br/>They belong here. So do you.</p></div>
      <div className="becoming-words" aria-label="Projects, ideas, experiments, and what comes next"><span>Projects</span><span>Ideas</span><span>Experiments</span><span>What’s next <ArrowUpRight/></span></div>
    </section>
    <section className="ambitious-end"><p className="ambitious-kicker">NOT JUST WHAT YOU MAKE. WHAT MAKES YOU.</p><h2>Leave your <em>signature.</em></h2><Button asChild variant="signature" size="lg"><Link to="/auth">Start with you <ArrowUpRight/></Link></Button></section>
    </main>
  </Shell>;
}
