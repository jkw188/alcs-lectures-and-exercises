import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Search,
  ChevronLeft,
  ChevronRight,
  Check,
  Download,
  Menu,
  X,
  GraduationCap,
  Layers,
  Clock,
  Cpu,
  Network,
  Database,
  CheckCircle2,
  FileText,
  PenLine,
  Sun,
  Moon,
} from "lucide-react";
import { chapters, asset, isSectionAvailable } from "./content";
import type { Section } from "./types";
const icons = [Cpu, Database, Network];
function useSaved<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null") ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Private/full storage: session state still works. */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
const readRoute = () => {
  try {
    return decodeURIComponent(location.hash.slice(1)).split("/");
  } catch {
    return [];
  }
};
function App() {
  const [route, setRoute] = useState(readRoute);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [completed, setCompleted] = useSaved<string[]>("alcs:completed", []);
  const [notes, setNotes] = useSaved<Record<string, string>>("alcs:notes", {});
  const [dark, setDark] = useSaved("alcs:dark", false);
  const [tab, setTab] = useState("lesson");
  const chapter = chapters.find((c) => c.id === route[0]);
  const availableSections =
    chapter?.sections.filter((s) => isSectionAvailable(chapter.id, s)) ?? [];
  const section =
    availableSections.find((s) => s.id === route[1]) ?? availableSections[0];
  useEffect(() => {
    const handler = () => {
      setRoute(readRoute());
      setMobile(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    if (section) {
      setTab(section.kind);
      document.title = `${section.title} · ${chapter?.title} | ALCS`;
    } else document.title = "ALCS — Computer Science, understood.";
  }, [section, chapter]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  useEffect(() => {
    if (route[0] === "progress")
      document
        .getElementById("your-progress")
        ?.scrollIntoView({ block: "center" });
  }, [route]);
  const go = (cid: string, sid?: string) => {
    location.hash = `${cid}${sid ? "/" + sid : ""}`;
    setSearchOpen(false);
    setQuery("");
  };
  const toggle = (key: string) =>
    setCompleted((v) =>
      v.includes(key) ? v.filter((k) => k !== key) : [...v, key],
    );
  const results =
    query.trim().length > 1
      ? chapters.flatMap((c) =>
          c.sections
            .filter((s) => isSectionAvailable(c.id, s))
            .filter((s) =>
              (s.title + " " + s.text)
                .toLowerCase()
                .includes(query.toLowerCase().trim()),
            )
            .map((s) => ({ c, s })),
        )
      : [];
  const lessons = chapter?.sections.filter((s) => s.kind === "lesson") ?? [];
  const sectionKey = chapter && section ? `${chapter.id}/${section.id}` : "";
  const currentIndex =
    availableSections.findIndex((s) => s.id === section?.id);
  const lessonTotal = chapters.reduce(
    (n, c) => n + c.sections.filter((s) => s.kind === "lesson").length,
    0,
  );
  const doneTotal = chapters.reduce(
    (n, c) =>
      n +
      c.sections.filter(
        (s) => s.kind === "lesson" && completed.includes(`${c.id}/${s.id}`),
      ).length,
    0,
  );
  const progress = lessonTotal
    ? Math.round((doneTotal / lessonTotal) * 100)
    : 0;
  return (
    <>
      <a
        className="skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="header">
        <a className="brand" href="#">
          <span className="brand-icon">
            <Layers size={23} />
          </span>
          alcs<span className="brand-dot">.</span>
        </a>
        <nav className="topnav" aria-label="Main navigation">
          <a className={!chapter ? "active" : ""} href="#">
            Learning library
          </a>
          <a href="#progress">
            My progress <span>{doneTotal}</span>
          </a>
        </nav>
        <div className="header-actions">
          <button
            className="search-trigger"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={17} />
            <span>Search lessons</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            className="icon-btn"
            aria-label={dark ? "Use light theme" : "Use dark theme"}
            onClick={() => setDark((v) => !v)}
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <span className="avatar" title="Your local learning space">
            <img className="avatar-content" src={asset("logo/logo.png")} alt="JIKANG logo" />
          </span>
        </div>
      </header>
      {!chapter ? (
        <main id="main-content" tabIndex={-1} className="home">
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="live-dot" /> YOUR COMPUTER SCIENCE LEARNING
                SPACE
              </div>
              <h1>
                Big ideas.
                <br />
                Clear understanding<span>.</span>
              </h1>
              <p>
                Explore the systems behind the screen. Build your knowledge,
                practise with purpose, and make every concept click.
              </p>
              <a className="button primary" href={`#${chapters[0]?.id}`}>
                Start learning <ArrowUpRight size={19} />
              </a>
              <span className="hero-caption">
                CAMBRIDGE 9618 · AS & A LEVEL
              </span>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="art-label top-label">
                <span /> A little curiosity. A lot of possibility.
              </div>
              <div className="chip">
                <Cpu size={76} strokeWidth={1} />
                <span>
                  THINK BEYOND
                  <br />
                  THE SCREEN
                </span>
              </div>
              <div className="float-card memory">
                <Database size={20} />
                <div>
                  Memory & storage<small>Where ideas take shape</small>
                </div>
              </div>
              <div className="float-card logic">
                <Network size={20} />
                <div>
                  Logic & systems<small>Connect the dots</small>
                </div>
              </div>
              <div className="bit bit-one">01</div>
              <div className="bit bit-two">10</div>
              <span className="art-cross">+</span>
            </div>
          </section>
          <div className="overview">
            <div>
              <BookOpen />
              <strong>{chapters.length.toString().padStart(2, "0")}</strong>
              <span>chapter{chapters.length === 1 ? "" : "s"} available</span>
            </div>
            <div>
              <Layers />
              <strong>{lessonTotal}</strong>
              <span>topics to explore</span>
            </div>
            <div>
              <GraduationCap />
              <strong>AS & A</strong>
              <span>Level Computer Science</span>
            </div>
            <div className="overview-tag">
              <span className="live-dot" /> Learn at your own pace
            </div>
          </div>
          <section className="library">
            <div className="section-heading">
              <div>
                <span className="eyebrow">THE LEARNING LIBRARY</span>
                <h2>Your next discovery starts here.</h2>
                <p>
                  Detailed theory. Worked examples. Practice that makes it
                  stick.
                </p>
              </div>
              <span className="pill">
                <BookOpen size={14} /> All chapters · {chapters.length}
              </span>
            </div>
            <div className="library-layout">
              <div className="chapter-grid">
                {chapters.map((c, i) => {
                  const Icon = icons[i % icons.length];
                  const topicCount = c.sections.filter(
                    (s) => s.kind === "lesson",
                  ).length;
                  const done = c.sections.filter(
                    (s) =>
                      s.kind === "lesson" &&
                      completed.includes(`${c.id}/${s.id}`),
                  ).length;
                  return (
                    <a className="chapter-card" href={`#${c.id}`} key={c.id}>
                      <div className="card-visual">
                        <div className="card-grid" />
                        <span className="chapter-label">
                          CHAPTER {String(c.number).padStart(2, "0")}
                        </span>
                        <Icon size={80} strokeWidth={1} />
                        <span className="card-subject">
                          THE SYSTEMS BEHIND THE SCREEN
                        </span>
                        <span className="visual-arrow">
                          <ArrowUpRight />
                        </span>
                      </div>
                      <div className="card-body">
                        <div className="card-meta">
                          <span>COMPUTER SCIENCE</span>
                          <span>9618</span>
                        </div>
                        <h3>{c.title}</h3>
                        <p>
                          {c.sections
                            .filter((s) => s.kind === "lesson")
                            .slice(0, 3)
                            .map((s) => s.title.replace(/^\d+\s+/, ""))
                            .join(", ")}{" "}
                          and more.
                        </p>
                        <div className="card-stats">
                          <span>
                            <BookOpen size={14} />
                            {topicCount} topics
                          </span>
                          <span>
                            <PenLine size={14} />
                            Theory & practice
                          </span>
                        </div>
                        <div className="card-footer">
                          <span>
                            {done ? "Continue chapter" : "Explore chapter"}
                          </span>
                          <ArrowRight size={18} />
                        </div>
                      </div>
                    </a>
                  );
                })}
                <div className="coming-card">
                  <span className="coming-icon">
                    <Layers size={27} />
                  </span>
                  <span className="eyebrow">ROOM TO GROW</span>
                  <h3>
                    One chapter.
                    <br />
                    Countless connections.
                  </h3>
                  <p>
                    Your learning library grows with every new chapter. Start
                    exploring what's here today.
                  </p>
                  <span className="pill">More knowledge ahead</span>
                </div>
              </div>
              <aside className="progress-card" id="your-progress">
                <span className="eyebrow">YOUR LEARNING JOURNEY</span>
                <div
                  className="progress-ring"
                  style={{
                    background: `conic-gradient(var(--green) ${progress}%, var(--line) 0)`,
                  }}
                >
                  <div>
                    <strong>{progress}%</strong>
                    <span>completed</span>
                  </div>
                </div>
                <h3>
                  Small steps.
                  <br />
                  Lasting knowledge.
                </h3>
                <p>
                  {doneTotal} of {lessonTotal} topics completed.
                  <br />
                  Your progress is saved on this browser.
                </p>
                <div className="progress-track">
                  <span style={{ width: progress + "%" }} />
                </div>
                <a href={`#${chapters[0]?.id}`} className="text-link">
                  Keep the momentum <ArrowRight size={17} />
                </a>
              </aside>
            </div>
          </section>
          <section className="learning-strip">
            <span className="strip-icon">
              <GraduationCap size={30} />
            </span>
            <div>
              <h3>Understand it. Apply it. Make it yours.</h3>
              <p>
                Move from theory to worked examples, then put your understanding
                to the test.
              </p>
            </div>
            <span className="strip-tag">
              BUILT FOR CURIOUS MINDS <ArrowUpRight size={18} />
            </span>
          </section>
        </main>
      ) : (
        <div className="reader-layout">
          <button
            className="mobile-toggle"
            onClick={() => setMobile((v) => !v)}
          >
            <Menu size={18} />
            Chapter contents
          </button>
          <aside className={"sidebar " + (mobile ? "open" : "")}>
            <a className="back-link" href="#">
              <ChevronLeft size={16} />
              Learning library
            </a>
            <div className="sidebar-title">
              <span className="eyebrow">
                CHAPTER {String(chapter.number).padStart(2, "0")}
              </span>
              <h2>{chapter.title}</h2>
              <span>Cambridge 9618</span>
            </div>
            <div className="sidebar-progress">
              <span>
                {
                  lessons.filter((s) =>
                    completed.includes(`${chapter.id}/${s.id}`),
                  ).length
                }{" "}
                / {lessons.length} topics completed
              </span>
              <div className="progress-track">
                <span
                  style={{
                    width: `${(lessons.filter((s) => completed.includes(`${chapter.id}/${s.id}`)).length / lessons.length) * 100}%`,
                  }}
                />
              </div>
            </div>
            <nav aria-label="Chapter sections">
              {chapter.sections.map((s, i) => (
                <button
                  className={
                    "topic-link " + (s.id === section?.id ? "selected" : "")
                  }
                  key={s.id}
                  disabled={!isSectionAvailable(chapter.id, s)}
                  title={
                    isSectionAvailable(chapter.id, s)
                      ? undefined
                      : "Answers will be available after the lesson."
                  }
                  onClick={() => go(chapter.id, s.id)}
                >
                  <span
                    className={
                      "topic-number " +
                      (completed.includes(`${chapter.id}/${s.id}`)
                        ? "done"
                        : "")
                    }
                  >
                    {completed.includes(`${chapter.id}/${s.id}`) ? (
                      <Check size={13} />
                    ) : s.kind === "lesson" ? (
                      String(i + 1).padStart(2, "0")
                    ) : (
                      <FileText size={14} />
                    )}
                  </span>
                  <span>{s.title.replace(/^\d+\s+/, "")}</span>
                </button>
              ))}
            </nav>
            {chapter.sections.every((s) => isSectionAvailable(chapter.id, s)) && (
              <a className="download-link" href={asset(chapter.source)} download>
                <Download size={16} />
                Download chapter DOCX
              </a>
            )}
          </aside>
          <main className="reader-main" id="main-content" tabIndex={-1}>
            {section && (
              <>
                <div className="breadcrumbs">
                  <a href="#">Library</a>
                  <ChevronRight size={13} />
                  <span>Chapter {chapter.number}</span>
                  <ChevronRight size={13} />
                  <span>
                    {section.kind === "lesson"
                      ? "Learn"
                      : section.kind.includes("answers")
                        ? "Answers"
                        : "Practice paper"}
                  </span>
                </div>
                <div className="reader-heading">
                  <span className="eyebrow">
                    {section.kind === "lesson"
                      ? "EXPLORE THE CONCEPT"
                      : section.kind.includes("answers")
                        ? "CHECK YOUR UNDERSTANDING"
                        : "PUT IT INTO PRACTICE"}
                  </span>
                  <h1>{section.title.replace(/^\d+\s+/, "")}</h1>
                  <div className="reader-meta">
                    <span>
                      <BookOpen size={15} />
                      Chapter {chapter.number} · {chapter.title}
                    </span>
                    <span>
                      <Clock size={15} />
                      {Math.max(1, Math.ceil(section.words / 180))} min read
                    </span>
                  </div>
                </div>
                <div
                  className="reader-tabs"
                  role="group"
                  aria-label="Learning mode"
                >
                  {[
                    ["lesson", "Learn"],
                    ["paper", "Practice paper"],
                    ["answers", "Practice answers"],
                    ["paper-answers", "Paper answers"],
                  ]
                    .filter(([kind]) =>
                      chapter.sections.some((s) => s.kind === kind),
                    )
                    .map(([kind, label]) => (
                      <button
                        className={tab === kind ? "active" : ""}
                        disabled={
                          !availableSections.some((s) => s.kind === kind)
                        }
                        title={
                          availableSections.some((s) => s.kind === kind)
                            ? undefined
                            : "Answers will be available after the lesson."
                        }
                        onClick={() => {
                          const target = availableSections.find(
                            (s) => s.kind === kind,
                          );
                          if (target) go(chapter.id, target.id);
                        }}
                        key={kind}
                      >
                        {label}
                      </button>
                    ))}
                </div>
                {section.kind.includes("answers") && (
                  <div className="answer-notice">
                    <CheckCircle2 size={19} />
                    <span>
                      Compare your reasoning with the solutions and mark
                      allocations below.
                    </span>
                  </div>
                )}
                <article
                  className="lesson-content"
                  dangerouslySetInnerHTML={{ __html: resolveAssets(section) }}
                />
                {section.kind === "lesson" && (
                  <section className="notes-box">
                    <label htmlFor="notes">
                      <PenLine size={18} />
                      Make a note
                    </label>
                    <p>
                      Capture a connection, a question, or something to revisit.
                    </p>
                    <textarea
                      id="notes"
                      placeholder="Your thoughts on this topic…"
                      value={notes[sectionKey] ?? ""}
                      onChange={(e) =>
                        setNotes((v) => ({
                          ...v,
                          [sectionKey]: e.target.value,
                        }))
                      }
                    />
                    <small>Saved on this browser only.</small>
                  </section>
                )}
                <div className="lesson-bottom">
                  {section.kind === "lesson" && (
                    <button
                      className={
                        "button " +
                        (completed.includes(sectionKey)
                          ? "complete"
                          : "primary")
                      }
                      onClick={() => toggle(sectionKey)}
                    >
                      <CheckCircle2 size={18} />
                      {completed.includes(sectionKey)
                        ? "Completed · Undo"
                        : "Mark topic complete"}
                    </button>
                  )}
                  <div className="page-buttons">
                    <button
                      disabled={currentIndex === 0}
                      onClick={() =>
                        go(chapter.id, availableSections[currentIndex - 1].id)
                      }
                    >
                      <ChevronLeft size={17} />
                      Previous
                    </button>
                    <button
                      disabled={currentIndex === availableSections.length - 1}
                      onClick={() =>
                        go(chapter.id, availableSections[currentIndex + 1].id)
                      }
                    >
                      Next section
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      )}
      <footer>
        <a className="brand" href="#">
          alcs<span className="brand-dot">.</span>
        </a>
        <span>A space for understanding Computer Science.</span>
        <span>Independent learning resource · Cambridge 9618</span>
      </footer>
      {searchOpen && (
        <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
          <section
            className="search-modal"
            onKeyDown={(e) => {
              if (e.key !== "Tab") return;
              const items = Array.from(
                e.currentTarget.querySelectorAll<HTMLElement>(
                  "input,button,a,textarea",
                ),
              );
              const first = items[0],
                last = items[items.length - 1];
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last?.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first?.focus();
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Search lessons"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="search-field">
              <Search size={21} />
              <input
                autoFocus
                placeholder="Search a concept, topic or question…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button
                className="icon-btn"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
              >
                <X size={19} />
              </button>
            </div>
            <div className="search-results">
              {query.trim().length < 2 ? (
                <p>
                  Enter at least two characters to search every lesson, question
                  currently available.
                </p>
              ) : results.length ? (
                results.map(({ c, s }) => (
                  <button key={c.id + s.id} onClick={() => go(c.id, s.id)}>
                    <span className="eyebrow">
                      CHAPTER {c.number} · {s.kind.replace("-", " ")}
                    </span>
                    <strong>{s.title}</strong>
                    <span>{snippet(s.text, query)}</span>
                    <ArrowUpRight size={17} />
                  </button>
                ))
              ) : (
                <p>
                  No results for “{query}”. Try a broader term, such as memory
                  or logic.
                </p>
              )}
            </div>
            <div className="search-hint">
              Search covers available chapter content. <kbd>ESC</kbd> to close
            </div>
          </section>
        </div>
      )}
    </>
  );
}
function snippet(text: string, query: string) {
  const start = Math.max(
    0,
    text.toLowerCase().indexOf(query.toLowerCase().trim()) - 55,
  );
  return (start ? "…" : "") + text.slice(start, start + 180) + "…";
}
function resolveAssets(s: Section) {
  return s.html.replace(
    /src="(content\/[^\"]+)"/g,
    (_, p: string) => `src="${asset(p)}" loading="lazy"`,
  );
}
export default App;
