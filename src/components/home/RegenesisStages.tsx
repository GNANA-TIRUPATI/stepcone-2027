import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Cpu, Layers, Leaf, Rocket } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../../animations/gsapConfig';

const STAGES = [
  {
    key: 'DISCOVER',
    no: '01',
    icon: Compass,
    subtitle: 'Foundational inquiry & problem framing',
    summary:
      'Identify high-impact engineering challenges across computing, healthcare, mobility, and rural infrastructure through research papers and technical quizzes.',
    tracks: 'National Paper Contest · Techno-Quiz & Cipher Hunt',
  },
  {
    key: 'DESIGN',
    no: '02',
    icon: Layers,
    subtitle: 'Systems architecture & sustainable blueprints',
    summary:
      'Translate discovery into resilient mechanical, civil, and autonomous robotic architectures with lifecycle and safety awareness.',
    tracks: 'Autonomous Robotics & Drone Voyage · Regenerative CAD Expo',
  },
  {
    key: 'DEVELOP',
    no: '03',
    icon: Cpu,
    subtitle: 'Rapid engineering, AI & IoT implementation',
    summary:
      'Build working codebases, embedded edge AI pipelines, and full-stack digital systems in high-intensity hackathons and guided lab workshops.',
    tracks: 'Regenesis 24-Hour Hackathon · Edge AI & Industrial IoT Workshop',
  },
  {
    key: 'DECARBONIZE',
    no: '04',
    icon: Leaf,
    subtitle: 'Clean energy, circularity & low-carbon systems',
    summary:
      'Re-engineer power grids, chemical processes, and industrial workflows to measurably cut carbon intensity and accelerate energy transition.',
    tracks: 'Decarbonize: Clean Energy & Smart Grid',
  },
  {
    key: 'DELIVER',
    no: '05',
    icon: Rocket,
    subtitle: 'Validated prototypes & venture execution',
    summary:
      'Demonstrate production-ready hardware/software prototypes and scalable startup ventures to academic juries, mentors, and industry peers.',
    tracks: 'Project Design Contest (PDC) · Start-Ur-Up Venture Pitch',
  },
] as const;

export function RegenesisStages() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.stage-reveal', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const current = STAGES[activeIndex];
  const ActiveIcon = current.icon;

  return (
    <section ref={sectionRef} className="flagship" aria-labelledby="regenesis-heading">
      <div className="sx-in">
        <div className="flagship-stage stage-reveal">
          <p className="flagship-eyebrow">Theme Architecture · Genesis to Regenesis</p>
          <h2 id="regenesis-heading" className="flagship-title">
            Five Stages from <span className="g">Origin</span> to <span className="r">Renewal</span>
          </h2>

          <div className="stage-stepper" role="tablist" aria-label="Genesis to Regenesis Stages">
            {STAGES.map((stage, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={stage.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`stage-node ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className="stage-node-num">STAGE {stage.no}</span>
                  <span className="stage-node-name">{stage.key}</span>
                  <span className="stage-node-sub">{stage.subtitle}</span>
                </button>
              );
            })}
          </div>

          <div className="stage-detail-card" role="tabpanel" aria-label={current.key}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '12px',
                    display: 'grid',
                    placeItems: 'center',
                    background: 'var(--t-olive-soft)',
                    border: '1px solid var(--t-olive-line)',
                    color: 'var(--t-olive-dark)',
                  }}
                >
                  <ActiveIcon size={20} />
                </span>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--t-blue)', letterSpacing: '0.08em' }}>
                    STAGE {current.no} OF 05
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>{current.key}</h3>
                </div>
              </div>
              <p style={{ margin: '0 0 12px', color: 'var(--t-text-2)', lineHeight: 1.65 }}>
                {current.summary}
              </p>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--t-olive-dark)', fontWeight: 700 }}>
                Aligned Tracks: {current.tracks}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
              <Link
                to={`/events?stage=${current.key}`}
                className="btn-pill btn-pill--solid"
              >
                Filter {current.key} Events <ArrowRight size={16} />
              </Link>
              <Link to="/register" className="btn-pill btn-pill--line">
                Register a Team
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
