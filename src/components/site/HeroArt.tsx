import { BookOpen, Check, CheckCircle2, Quote, Search } from "lucide-react";

export function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="hero-art-blob" />
      <div className="hero-art-ring" />
      <div className="hero-art-dots" />
      <span className="orbit-dot orbit-dot--one" />
      <span className="orbit-dot orbit-dot--two" />

      <div className="manuscript-card">
        <div className="manuscript-top">
          <span className="manuscript-brand">
            <i />
            RN · Manuscript workspace
          </span>
          <span className="manuscript-status">In revision</span>
        </div>
        <div className="manuscript-rule" />
        <p className="manuscript-kicker">Journal article · Environmental policy</p>
        <p className="manuscript-title">Mapping institutional trust in climate adaptation</p>
        <div className="manuscript-authors">
          <span className="avatar-stack">
            <i>AR</i>
            <i>MK</i>
            <i>+</i>
          </span>
          <span>Research team workspace</span>
        </div>

        <div className="manuscript-grid">
          <div className="manuscript-lines">
            <span style={{ width: "100%" }} />
            <span style={{ width: "93%" }} />
            <span style={{ width: "97%" }} />
            <span style={{ width: "66%" }} />
            <span style={{ width: "88%" }} />
            <span style={{ width: "74%" }} />
          </div>
          <div className="manuscript-chart">
            <div className="chart-head">
              <span>Evidence map</span>
              <span>Fig. 2</span>
            </div>
            <svg viewBox="0 0 220 104" role="presentation">
              <defs>
                <linearGradient id="rn-chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#168a86" stopOpacity="0.32" />
                  <stop offset="1" stopColor="#168a86" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g stroke="#dbe5e8" strokeWidth="1">
                <line x1="0" y1="22" x2="220" y2="22" />
                <line x1="0" y1="52" x2="220" y2="52" />
                <line x1="0" y1="82" x2="220" y2="82" />
              </g>
              <path d="M0 82 C22 80 30 66 50 68 C72 70 80 48 104 52 C128 56 134 34 158 38 C180 42 194 20 220 16 L220 100 L0 100 Z" fill="url(#rn-chart-fill)" />
              <path d="M0 82 C22 80 30 66 50 68 C72 70 80 48 104 52 C128 56 134 34 158 38 C180 42 194 20 220 16" fill="none" stroke="#0f7c82" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="50" cy="68" r="3.4" fill="#fff" stroke="#0f7c82" strokeWidth="2" />
              <circle cx="104" cy="52" r="3.4" fill="#fff" stroke="#0f7c82" strokeWidth="2" />
              <circle cx="158" cy="38" r="3.4" fill="#fff" stroke="#0f7c82" strokeWidth="2" />
              <circle cx="202" cy="20" r="4.4" fill="#e0ad64" stroke="#fff" strokeWidth="2" />
            </svg>
            <div className="chart-legend">
              <span><i className="legend-dot legend-dot--teal" /> Synthesis</span>
              <span><i className="legend-dot legend-dot--gold" /> Gap</span>
            </div>
          </div>
        </div>

        <div className="manuscript-steps">
          <div className="mstep is-done">
            <span><Check size={10} strokeWidth={3} /></span>Idea
          </div>
          <i className="mstep-line is-done" />
          <div className="mstep is-done">
            <span><Check size={10} strokeWidth={3} /></span>Evidence
          </div>
          <i className="mstep-line is-active" />
          <div className="mstep is-current">
            <span>3</span>Draft
          </div>
          <i className="mstep-line" />
          <div className="mstep">
            <span>4</span>Submit
          </div>
        </div>
      </div>

      <div className="float-card float-card--question">
        <span className="float-icon float-icon--teal"><Search size={15} /></span>
        <div>
          <small>Research question</small>
          <strong>Sharpened &amp; scoped</strong>
        </div>
        <span className="float-tick"><Check size={11} strokeWidth={3} /></span>
      </div>

      <div className="float-card float-card--milestone">
        <div className="float-card-head">
          <span className="float-icon float-icon--navy"><CheckCircle2 size={16} /></span>
          <div>
            <small>Milestone 02</small>
            <strong>Literature synthesis</strong>
          </div>
        </div>
        <div className="float-progress"><span /></div>
        <div className="float-meta"><span>Reviewed by you</span><span>78%</span></div>
      </div>

      <div className="float-card float-card--outlet">
        <span className="float-icon float-icon--gold"><BookOpen size={16} /></span>
        <div>
          <small>Journal fit</small>
          <strong>Shortlist ready</strong>
        </div>
      </div>

      <div className="float-quote">
        <Quote size={15} />
        <span>Clear argument. Consistent references.</span>
      </div>
    </div>
  );
}
