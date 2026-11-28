import Link from "next/link";
import { TasteRuntime } from "@/components/taste/TasteRuntime";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import "./taste-landing.css";

const workflowDiagram = JSON.stringify({
  layout: "lanes",
  alt: "How a student search flows through Connect Tech to mentor matching, verified skill checks, and session feedback",
  ground: "dots",
  input: { label: "Skill search", meta: "Python, UI/UX" },
  core: { label: "Connect Tech", meta: "Profile & state" },
  lanes: [
    { label: "Mentor match", meta: "Can teach · rated" },
    { label: "Skill check", meta: "Server-scored" },
    { label: "Session rating", meta: "3 criteria" },
  ],
});

const campusSkills = [
  "Python",
  "TypeScript",
  "React",
  "PostgreSQL",
  "Machine learning",
  "UI/UX",
  "Algorithms",
  "Linux",
];

export default function Home() {
  return (
    <>
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/assets/ui/cards.css" />
      <link rel="stylesheet" href="/assets/motion/motion.css" />
      <link rel="stylesheet" href="/assets/backgrounds/backgrounds.css" />
      <link rel="stylesheet" href="/assets/layout/layout.css" />
      <link rel="stylesheet" href="/assets/icons/icon.css" />
      <link rel="stylesheet" href="/assets/ui/base.css" />
      <link rel="stylesheet" href="/assets/ui/checklist/fragment.css" />
      <link rel="stylesheet" href="/assets/ui/notify/fragment.css" />
      <link rel="stylesheet" href="/assets/diagrams/diagram.css" />
      <link rel="stylesheet" href="/assets/moments/counter-rolls/moment.css" />
      <TasteRuntime />

      {/*
        type: software
        deal: hero centred, nav nav-centre, close close-word, footer footer-statement, rhythm dark-band, buttons pill, mark arc, ground sage, effect grain-gradient
        moments: marquee-row in #skills
      */}

      <header className="nav nav--centre">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">
            Skip to content
          </a>
          <Link className="nav__logo" href="/">
            <span className="mark" data-mark="arc" aria-hidden="true"></span>
            Connect Tech
          </Link>
          <nav className="nav__links" aria-label="Main">
            <div className="nav__item">
              <a className="nav__link" href="#workflow">
                Peers{" "}
                <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
                  <path
                    d="M3 4.5l3 3 3-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <div className="nav__menu">
                <div className="wrap grid">
                  <div className="menu-col span-3">
                    <p className="t-label">Exchange</p>
                    <Link href="/discover">
                      Mentor directory
                      <span>Search peers by skill</span>
                    </Link>
                    <Link href="/requests">
                      Guidance requests
                      <span>Track pending and active help</span>
                    </Link>
                    <Link href="/assessments">
                      Skill assessments
                      <span>Verify what you know</span>
                    </Link>
                  </div>
                  <div className="menu-col span-3">
                    <p className="t-label">On this page</p>
                    <a href="#workflow">
                      Workflow
                      <span>Search to session feedback</span>
                    </a>
                    <a href="#skills">
                      Skill checks
                      <span>Assessments and ratings</span>
                    </a>
                    <a href="#faq">
                      Questions
                      <span>How the exchange works</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#workflow">
                Workflow
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#skills">
                Skills
              </a>
            </div>
            <div className="nav__item">
              <Link className="nav__link" href="/assessments">
                Assessments
              </Link>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#faq">
                FAQ
              </a>
            </div>
          </nav>
          <div className="nav__actions">
            <Link className="nav__link" href="/login">
              Log in
            </Link>
            <Link className="btn btn--primary" href="/discover">
              Find a peer mentor
            </Link>
            <ThemeToggle />
          </div>
          <button
            className="nav__toggle"
            type="button"
            aria-expanded="false"
            aria-label="Menu"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path
                d="M2 5h14M2 13h14"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero hero--centred" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text">
              <div className="hero__c">
                <Link className="pill" href="/discover">
                  <span>Campus skill exchange</span>
                  <span className="muted">3-step peer guidance loop</span>
                </Link>
                <h1 id="hero-h">Peer skill exchange for students</h1>
                <p className="hero__lead">
                  Find a student who can teach the skill you need, send a topic request, take verified assessments, and leave 3-part session feedback.
                </p>
                <div className="btn-row">
                  <Link className="btn btn--primary" href="/discover">
                    Find a peer mentor
                  </Link>
                  <Link className="btn btn--secondary" href="/register">
                    Share what you know
                  </Link>
                </div>
              </div>

              <div
                className="hero__window"
                data-visual=""
                data-fx="grain-gradient"
                data-fx-no-pause=""
                data-fx-seed="7"
                role="img"
                aria-label="Connect Tech peer discovery and guidance request window"
              >
                <div className="ly-piece d-win d-win--dark" aria-hidden="true">
                  <div className="d-win__bar">
                    <span className="d-win__dots">
                      <i></i>
                      <i></i>
                      <i></i>
                    </span>
                    <span>
                      <b>Aarav Shah</b> · Python
                    </span>
                    <span className="sp"></span>
                    <span>Verified · Can teach</span>
                  </div>
                  <div className="d-win__body">
                    <div className="inbox">
                      <div className="q">Search Python, React…</div>
                      <div className="t is-on">
                        <i style={{ background: "#f3c98b" }}>AS</i>
                        <b>Aarav Shah</b>
                        <time>92%</time>
                        <span>Python · Can teach</span>
                      </div>
                      <div className="t">
                        <i style={{ background: "#9fd3b5" }}>ML</i>
                        <b>Maya Lin</b>
                        <time>88%</time>
                        <span>UI/UX · Can teach</span>
                      </div>
                    </div>
                    <div className="convo">
                      <div className="d-chat" data-ly-steps="900">
                        <div className="d-msg d-msg--me">
                          Can you walk me through async Python debugging before Friday?
                          <small>Topic</small>
                        </div>
                        <div className="d-tool" data-step="">
                          Skill assessment verified · Python (92%)
                        </div>
                        <div className="d-msg d-msg--bot" data-step="">
                          Accepted. Let us step through asyncio tasks.
                          <small>Accepted · Session</small>
                        </div>
                        <div className="acts" data-step="">
                          <span>Send request</span>
                          <span>View profile</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="workflow" aria-labelledby="workflow-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="workflow-h">
                Connect Tech workflow.{" "}
                <span className="muted">From skill search to feedback.</span>
              </h2>
            </div>
            <div className="grid">
              <article className="card card--open card--row span-6 m-nolift">
                <h3 className="t-card">Peer mentor request checklist</h3>
                <p>
                  Requests move cleanly from pending to accepted or rejected, then completed with participant feedback.
                </p>
                <div className="panel">
                  <div className="stage stage--fade-b">
                    <div className="at-rise fit" style={{ "--fit-max": "380px", "--ax": "max(24px, 50% - 190px)", "--ay": "28px", "--ay-sm": "20px" } as React.CSSProperties}>
                      <div className="ui ui-panel ui-checks" data-ui="checklist">
                        <div className="ui-checks__head">
                          <div className="ui-title">Guidance loop</div>
                          <span className="ui-spacer"></span>
                          <div className="ui-meta" data-checks-count="">
                            3 of 4
                          </div>
                        </div>
                        <div className="ui-checks__bar">
                          <i data-checks-bar="" style={{ "--k": "0.75" } as React.CSSProperties}></i>
                        </div>
                        <ul className="ui-checks__list">
                          <li className="ui-check is-done">
                            <span className="ui-check__box">
                              <svg viewBox="0 0 16 16">
                                <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                              </svg>
                            </span>
                            <span className="ui-check__label">Filter peers by skill</span>
                          </li>
                          <li className="ui-check is-done">
                            <span className="ui-check__box">
                              <svg viewBox="0 0 16 16">
                                <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                              </svg>
                            </span>
                            <span className="ui-check__label">Send a topic request</span>
                          </li>
                          <li className="ui-check is-done">
                            <span className="ui-check__box">
                              <svg viewBox="0 0 16 16">
                                <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                              </svg>
                            </span>
                            <span className="ui-check__label">Complete peer session</span>
                          </li>
                          <li className="ui-check">
                            <span className="ui-check__box">
                              <svg viewBox="0 0 16 16">
                                <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                              </svg>
                            </span>
                            <span className="ui-check__label">Rate communication and knowledge</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="card card--open card--row span-6 m-nolift">
                <h3 className="t-card">Skill and rating flow</h3>
                <p>
                  Profiles link teachable skills, server-scored assessment status, and ratings from completed sessions.
                </p>
                <div className="panel" data-visual="">
                  <div
                    className="dg"
                    data-diagram={workflowDiagram}
                    data-diagram-opts='{"controls":false}'
                  ></div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section ground-inverse" id="skills" aria-labelledby="skills-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="skills-h">
                Connect Tech assessments and profiles.{" "}
                <span className="muted">Verified skills, clear states.</span>
              </h2>
            </div>
            <div className="grid">
              <article className="card card--row span-6 m-nolift">
                <h3 className="t-card">Server-scored skill assessments</h3>
                <p>
                  Take timed skill checks without exposing answers before submission so peers can trust verified badges.
                </p>
                <div className="panel panel--flush">
                  <div className="stage stage--fade-b">
                    <div
                      className="at-rise fit"
                      style={{
                        "--fit-max": "380px",
                        "--ay": "calc(100% - 210px)",
                        "--ay-sm": "20px",
                      } as React.CSSProperties}
                    >
                      <div className="ui ui-notify" data-ui="notify">
                        <ul className="ui-notify__list" data-notify-list="">
                          <li className="ui-note">
                            <span className="ui-note__ico">
                              <svg className="ui-icon" viewBox="0 0 16 16">
                                <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                              </svg>
                            </span>
                            <span className="ui-note__text">
                              <span className="ui-note__title">
                                Python assessment passed<time>now</time>
                              </span>
                              <span className="ui-note__body">Score 92% · Badge added to profile</span>
                            </span>
                          </li>
                          <li className="ui-note">
                            <span className="ui-avatar ui-note__av" data-tone="5">
                              ML
                            </span>
                            <span className="ui-note__text">
                              <span className="ui-note__title">
                                Maya Lin accepted request<time>4m</time>
                              </span>
                              <span className="ui-note__body">Topic: Figma component tokens</span>
                            </span>
                          </li>
                          <li className="ui-note">
                            <span className="ui-note__ico">
                              <svg className="ui-icon" viewBox="0 0 16 16">
                                <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                              </svg>
                            </span>
                            <span className="ui-note__text">
                              <span className="ui-note__title">
                                Session feedback saved<time>18m</time>
                              </span>
                              <span className="ui-note__body">Communication, knowledge, helpfulness</span>
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="card card--row span-6 m-nolift">
                <h3 className="t-card">Mentor profile readiness</h3>
                <p>
                  List what you are learning alongside the skills you can teach so classmates find the right mentor fast.
                </p>
                <div className="panel panel--flush">
                  <div className="stage stage--fade-b">
                    <div className="at-rise fit" style={{ "--fit-max": "380px", "--ax": "max(24px, 50% - 190px)", "--ay": "28px", "--ay-sm": "20px" } as React.CSSProperties}>
                      <div className="ui ui-panel ui-checks" data-ui="checklist" data-ui-still="">
                        <div className="ui-checks__head">
                          <div className="ui-title">Mentor profile readiness</div>
                          <span className="ui-spacer"></span>
                          <div className="ui-meta" data-checks-count="">
                            3 of 3
                          </div>
                        </div>
                        <div className="ui-checks__bar">
                          <i data-checks-bar="" style={{ "--k": "1" } as React.CSSProperties}></i>
                        </div>
                        <ul className="ui-checks__list">
                          <li className="ui-check is-done">
                            <span className="ui-check__box">
                              <svg viewBox="0 0 16 16">
                                <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                              </svg>
                            </span>
                            <span className="ui-check__label">Academic details added</span>
                          </li>
                          <li className="ui-check is-done">
                            <span className="ui-check__box">
                              <svg viewBox="0 0 16 16">
                                <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                              </svg>
                            </span>
                            <span className="ui-check__label">Can teach marked on TypeScript</span>
                          </li>
                          <li className="ui-check is-done">
                            <span className="ui-check__box">
                              <svg viewBox="0 0 16 16">
                                <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                              </svg>
                            </span>
                            <span className="ui-check__label">Assessment verified</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>

            <div className="grid" style={{ marginTop: "var(--s-6)" }} data-moment="counter-rolls">
              <div className="span-4">
                <p className="t-stat" data-count="3">3</p>
                <p className="t-small muted">Request states: pending, accepted, completed</p>
              </div>
              <div className="span-4">
                <p className="t-stat" data-count="3">3</p>
                <p className="t-small muted">Feedback criteria: communication, knowledge, helpfulness</p>
              </div>
              <div className="span-4">
                <p className="t-stat" data-count="8">8</p>
                <p className="t-small muted">Core campus tracks: Python to Linux</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="faq" aria-labelledby="faq-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="faq-h">
                Connect Tech FAQ.{" "}
                <span className="muted">How the campus exchange works.</span>
              </h2>
            </div>
            <div className="grid">
              <div className="faq span-6">
                <div className="faq__item">
                  <h3>Peer mentor discovery</h3>
                  <p>
                    Search by skill, proficiency, and teachability in the mentor directory, then open a student profile to send a topic request.
                  </p>
                </div>
                <div className="faq__item">
                  <h3>Server-scored skill assessments</h3>
                  <p>
                    Assessments are scored on the server after you submit. Correct answers stay hidden until your attempt is graded.
                  </p>
                </div>
                <div className="faq__item">
                  <h3>Peer mentor request states</h3>
                  <p>
                    Requests move from pending to accepted or rejected, and then completed once your guidance session wraps up.
                  </p>
                </div>
                <div className="faq__item">
                  <h3>Peer mentor rating criteria</h3>
                  <p>
                    After a completed session, participants rate communication, knowledge, and helpfulness for future students.
                  </p>
                </div>
              </div>
              <div className="frame frame--split span-6 start-7" data-visual="" role="img" aria-label="Connect Tech request status summary">
                <div className="stage stage--fade-b">
                  <div className="at-rise fit" style={{ "--fit-max": "360px", "--ax": "max(24px, 50% - 180px)", "--ay": "32px", "--ay-sm": "20px" } as React.CSSProperties}>
                    <div className="ui ui-panel ui-checks" data-ui="checklist" data-ui-still="">
                      <div className="ui-checks__head">
                        <div className="ui-title">Exchange rules</div>
                        <span className="ui-spacer"></span>
                        <div className="ui-meta">Verified</div>
                      </div>
                      <ul className="ui-checks__list">
                        <li className="ui-check is-done">
                          <span className="ui-check__box"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span>
                          <span className="ui-check__label">Server-side assessment grading</span>
                        </li>
                        <li className="ui-check is-done">
                          <span className="ui-check__box"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span>
                          <span className="ui-check__label">Explicit teachability per skill</span>
                        </li>
                        <li className="ui-check is-done">
                          <span className="ui-check__box"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span>
                          <span className="ui-check__label">Ratings tied to completed sessions</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer closing footer--statement" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--word">
            <div className="section-head">
              <h2 id="close-h">Ready to learn with your peers</h2>
              <Link className="btn btn--primary btn--xl" href="/discover">
                Find a peer mentor
                <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                  <path className="m-arrow__stem" d="M1 6h8" />
                  <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
                </svg>
              </Link>
            </div>
            <p className="close__word" aria-hidden="true">
              Connect Tech
            </p>
          </div>
          <div className="closing__links">
            <div className="grid">
              <div className="span-4 footer__col">
                <h3>Exchange</h3>
                <ul>
                  <li>
                    <Link href="/discover">Find a peer</Link>
                  </li>
                  <li>
                    <Link href="/assessments">Skill assessments</Link>
                  </li>
                  <li>
                    <a href="#workflow">Workflow</a>
                  </li>
                </ul>
              </div>
              <div className="span-4 footer__col">
                <h3>Account</h3>
                <ul>
                  <li>
                    <Link href="/register">Share what you know</Link>
                  </li>
                  <li>
                    <Link href="/login">Log in</Link>
                  </li>
                  <li>
                    <Link href="/dashboard">Overview</Link>
                  </li>
                </ul>
              </div>
              <div className="span-4 footer__col">
                <h3>Guidance</h3>
                <ul>
                  <li>
                    <Link href="/requests">Requests</Link>
                  </li>
                  <li>
                    <a href="#skills">Verified skills</a>
                  </li>
                  <li>
                    <a href="#faq">FAQ</a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="footer__legal">
              <span>© {new Date().getFullYear()} Connect Tech</span>
              <span>Campus peer skill exchange</span>
            </div>
          </div>
        </div>
      </footer>

      <nav className="actionbar" aria-label="Quick action">
        <Link className="btn btn--primary" href="/discover">
          Find a peer mentor
        </Link>
      </nav>
    </>
  );
}
