import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { AmbientSurface } from "./AmbientSurface";
import { BrandMark } from "./BrandMark";
import { Reveal } from "./Reveal";

const pursuitTypes = [
  "Projects",
  "Products",
  "Theories",
  "Writing",
  "Experiments",
  "Goals",
  "Ideas",
];

const stages = ["Idea", "Building", "Preview", "Beta", "Released"];

export function Homepage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="ambitious-home">
      <header className="amb-header">
        <Link to="/" className="amb-wordmark" aria-label="Ambitious home">
          <BrandMark className="amb-logo" />
          <span>ambitious</span>
        </Link>
        <p className="amb-header-note">For everything you’re becoming.</p>
        <div className="amb-navigation">
          <nav
            id="amb-menu"
            className={`amb-menu ${menuOpen ? "is-open" : ""}`}
            aria-label="Main navigation"
          >
            <a href="#idea" onClick={() => setMenuOpen(false)}>The idea</a>
            <Link to="/explore" onClick={() => setMenuOpen(false)}>Explore</Link>
            <Link to="/auth" onClick={() => setMenuOpen(false)}>Sign in</Link>
            <Link className="amb-menu-cta" to="/auth" onClick={() => setMenuOpen(false)}>
              Start your Atelier <ArrowUpRight />
            </Link>
          </nav>
          <button
            type="button"
            className="amb-menu-trigger"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="amb-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            ~
          </button>
        </div>
      </header>

      <section className="amb-hero" aria-labelledby="amb-hero-title">
        <AmbientSurface />
        <div className="amb-hero-coordinate amb-hero-coordinate-left">
          AMBITIOUS.LAND <span>/</span> EST. 2026
        </div>
        <div className="amb-hero-coordinate amb-hero-coordinate-right">
          A HOME FOR WORK IN MOTION
        </div>

        <div className="amb-hero-layout">
          <div className="amb-hero-copy">
            <p className="amb-kicker amb-enter amb-enter-one">
              <span className="amb-kicker-line" /> MAKE IT. SHARE IT. KEEP GOING.
            </p>
            <h1 id="amb-hero-title" className="amb-enter amb-enter-two">
              Give ambition
              <em>a place to live.</em>
            </h1>
            <p className="amb-hero-intro amb-enter amb-enter-three">
              One beautifully yours Atelier for projects, products, theories and
              ideas—from the first spark to whatever comes next.
            </p>
            <div className="amb-hero-actions amb-enter amb-enter-four">
              <Link to="/auth" className="amb-primary-action">
                Start your Atelier <ArrowUpRight />
              </Link>
              <Link to="/explore" className="amb-text-action">
                Explore pursuits <ArrowUpRight />
              </Link>
            </div>
          </div>

          <div className="amb-specimen-wrap amb-enter amb-enter-three">
            <span className="amb-specimen-caption">AN ATELIER, TAKING SHAPE</span>
            <section className="amb-specimen" aria-label="Example Atelier layout">
              <div className="amb-specimen-topline">
                <span>ATELIER / YOUR HANDLE</span>
                <span className="amb-live-label"><i /> LIVE</span>
              </div>
              <div className="amb-specimen-identity">
                <BrandMark className="amb-specimen-mark" />
                <div>
                  <strong>your atelier</strong>
                  <span>Maker of things that matter.</span>
                </div>
              </div>
              <div className="amb-specimen-pursuit">
                <div className="amb-specimen-label">
                  <span>LATEST PURSUIT</span>
                  <span>01</span>
                </div>
                <h2>Your next thing,<br />beautifully in progress.</h2>
                <div className="amb-specimen-tags">
                  <span>PRODUCT</span><span>BETA</span>
                </div>
              </div>
              <div className="amb-specimen-next">
                <span>NEXT MILESTONE</span>
                <strong>Your release. Your timeline.</strong>
                <span className="amb-milestone-line"><i /></span>
              </div>
              <div className="amb-specimen-footer">
                <span>Follow</span><span>Mark useful</span><span>Subscribe</span>
              </div>
            </section>
            <span className="amb-specimen-note">Not a mockup of your work. A place for it.</span>
          </div>
        </div>

        <a className="amb-scroll-cue" href="#idea">
          <span>SEE HOW IT FITS TOGETHER</span><ArrowDown />
        </a>
      </section>

      <section id="idea" className="amb-section amb-idea-section">
        <Reveal>
          <div className="amb-section-intro">
            <div>
              <p className="amb-section-index">01 / THE IDEA</p>
              <h2>Not a portfolio.<br /><em>A living Atelier.</em></h2>
            </div>
            <p>
              A portfolio says what you finished. Your Atelier shows what you’re
              making, where it’s going, and why someone should follow along.
            </p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="amb-pursuit-anatomy">
            <div className="amb-pursuit-definition">
              <p className="amb-small-label">THE THING YOU’RE MAKING</p>
              <h3>Pursuit<span>.</span></h3>
              <p className="amb-pronunciation">/pərˈsuːt/ — noun</p>
              <p className="amb-definition-copy">
                Something you’re building, testing, writing, proving or bringing
                to life. One name, without shrinking the work to one format.
              </p>
              <div className="amb-pursuit-types">
                {pursuitTypes.map((type, index) => (
                  <span key={type}><small>{String(index + 1).padStart(2, "0")}</small>{type}</span>
                ))}
              </div>
            </div>
            <div className="amb-pursuit-life">
              <p className="amb-small-label">EVERY PURSUIT HAS A LIFE</p>
              <div className="amb-stage-line">
                {stages.map((stage, index) => (
                  <div key={stage} className="amb-stage">
                    <span className={index === 3 ? "is-current" : ""}>{stage}</span>
                    {index < stages.length - 1 && <i />}
                  </div>
                ))}
              </div>
              <div className="amb-life-grid">
                <article>
                  <span>01</span><h4>Timeline</h4>
                  <p>Turn plans, milestones and progress into a path people can follow.</p>
                </article>
                <article>
                  <span>02</span><h4>Updates</h4>
                  <p>Share the build notes, decisions and small steps behind the work.</p>
                </article>
                <article>
                  <span>03</span><h4>Release</h4>
                  <p>Give a beta, early access or launch its moment—and its countdown.</p>
                </article>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="amb-section amb-identity-section">
        <Reveal>
          <div className="amb-section-intro amb-identity-intro">
            <div>
              <p className="amb-section-index">02 / THE IDENTITY</p>
              <h2>Your brand is not<br /><em>a coat of paint.</em></h2>
            </div>
            <p>
              Ambitious has its own atmosphere. You don’t have to inherit it.
              Bring a complete identity, then use our design kit to make it real.
            </p>
          </div>
        </Reveal>

        <div className="amb-brand-composition">
          <Reveal className="amb-brand-board-wrap">
            <div className="amb-brand-board">
              <div className="amb-brand-board-top">
                <BrandMark className="amb-board-mark" />
                <span>AMBITIOUS / DEFAULT ATMOSPHERE</span>
                <span>001</span>
              </div>
              <div className="amb-brand-letter">Aa</div>
              <div className="amb-brand-board-bottom">
                <div><i className="amb-swatch-cyan" /><span>Blooming cyan</span></div>
                <div><i className="amb-swatch-rose" /><span>Light streak</span></div>
                <span>CURLED / TACTILE / ALIVE</span>
              </div>
            </div>
          </Reveal>
          <div className="amb-kit-list">
            <Reveal delay={80}>
              <article className="amb-kit-card">
                <span className="amb-kit-number">01</span>
                <div><h3>Brand kit</h3><p>Your mark, colour, type, iconography and motion. A complete visual system that belongs to you.</p></div>
                <ArrowUpRight />
              </article>
            </Reveal>
            <Reveal delay={160}>
              <article className="amb-kit-card">
                <span className="amb-kit-number">02</span>
                <div><h3>Design kit</h3><p>Layouts, components, templates and interactions that turn your identity into a working Atelier.</p></div>
                <ArrowUpRight />
              </article>
            </Reveal>
            <Reveal delay={240}>
              <p className="amb-kit-principle">Ambitious supplies the tools.<br /><em>Your brand sets the rules.</em></p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="amb-section amb-interest-section">
        <Reveal>
          <div className="amb-interest-heading">
            <p className="amb-section-index">03 / THE MOMENTUM</p>
            <h2>Good work<br /><em>gathers people.</em></h2>
          </div>
        </Reveal>
        <div className="amb-interest-list">
          {[
            ["Follow a pursuit", "Stay close as an idea becomes something real."],
            ["Mark it useful", "Show makers what genuinely resonates—not just what gets clicks."],
            ["Subscribe to a maker", "Hear about releases, updates and the next thing they begin."],
          ].map(([title, copy], index) => (
            <Reveal key={title} delay={index * 80}>
              <article className="amb-interest-row">
                <span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p><ArrowUpRight />
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="amb-final-cta">
        <div className="amb-final-light" aria-hidden="true" />
        <Reveal>
          <p className="amb-small-label">YOUR ATELIER IS WAITING</p>
          <h2>What are you<br /><em>making?</em></h2>
          <Link to="/auth" className="amb-primary-action">
            Begin on Ambitious <ArrowUpRight />
          </Link>
        </Reveal>
      </section>

      <footer className="amb-footer">
        <Link to="/" className="amb-wordmark"><BrandMark className="amb-logo" /><span>ambitious</span></Link>
        <p>A place for the work.<br />And everything it’s becoming.</p>
        <span>AMBITIOUS.LAND © 2026</span>
      </footer>
    </main>
  );
}
