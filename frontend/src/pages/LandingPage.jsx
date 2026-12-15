import { useEffect, useRef, useState } from "react";
import { BookOpen, Building2, CalendarCheck2, ChevronLeft, ChevronRight, ClipboardCheck, GraduationCap, Users, Layers3, ShieldCheck, Workflow, Sparkles } from "lucide-react";
import "./pages.css";

const COPYRIGHT_YEAR = new Date().getFullYear();

const features = [
  ["Students", "Student profiles, enrollment and academic records."],
  ["Faculty", "Teaching staff and department information."],
  ["Departments", "Academic units, leadership and records."],
  ["Courses", "Course catalog, instructors and fees."],
  ["Subjects", "Subject records, instructors and marks."],
  ["Classrooms", "Room, building and class capacity details."],
  ["Enrollment", "Student course registrations and fee status."],
  ["Fees", "Student payments and fee records."],
  ["Examinations", "Exam schedules and assessment details."],
  ["Results", "Marks, grades and academic outcomes."],
  ["Library", "Book issues, returns and due dates."],
  ["Attendance", "Attendance dates and student participation."],
  ["Assignments", "Coursework, due dates and submissions."],
  ["Hostel", "Accommodation, room and resident records."],
];

const iconPaths = [
  "M4 5h16v14H4z M9 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M7 16c.8-1.6 2-2.3 4-2.3s3.2.7 4 2.3",
  "M8 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6 M16 11a3 3 0 1 0 0-6 M3 20c.4-3 2-4.5 5-4.5s4.6 1.5 5 4.5 M14 16c2.8-.2 4.7 1.1 5 4",
  "M4 20V6l8-3l8 3v14z M8 9h1 M15 9h1 M9 20v-6h6v6",
  "M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z M5 17a2 2 0 0 1 2-2h12 M9 8h6 M9 11h6",
  "M4 5h16v15H4z M8 9h8 M8 13h8 M8 17h5",
  "M3 20h18 M5 20V8l7-4l7 4v12 M9 20v-7h6v7 M8 9h.1 M16 9h.1",
  "M6 4h12v17H6z M9 8h6 M9 12h6 M9 16h4 M4 7v14",
  "M12 3v18 M17 7c-1-2-9-2-9 1s8 3 8 6-7 4-10 1 M5 5h14v14H5z",
  "M7 3h10v3h3v15H4V6h3z M8 11h8 M8 15h8 M8 18h5",
  "M4 19V5 M4 19h17 M8 15l3-4l3 2l5-7 M16 6h3v3",
  "M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h5 M3 7v10 M21 7v10",
  "M5 5h14v15H5z M8 3v4 M16 3v4 M5 9h14 M9 14l2 2l4-4",
  "M7 3h10v3h3v15H4V6h3z M8 11h8 M8 15h8 M8 18h5",
  "M4 20V6l8-3l8 3v14z M9 20v-6h6v6 M8 9h1 M15 9h1",
];

function FeatureIcon({ index }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[index]} /></svg>;
}

function Brand({ onNavigate, showSymbol = true }) {
  return <a className="brand-lockup" href="/" onClick={(event) => { event.preventDefault(); onNavigate("/"); }}>
    {showSymbol && <span className="brand-symbol" aria-hidden="true"><GraduationCap size={25} strokeWidth={1.8} /></span>}
    <span className="brand-name">Student Management System<small>COLLEGE ADMINISTRATION</small></span>
  </a>;
}

function AcademicIllustration() {
  return <div className="academic-illustration" role="img" aria-label="Academic illustration representing students, records, attendance, and departments">
    <div className="illustration-orbit" />
    <div className="illustration-core"><GraduationCap size={43} strokeWidth={1.6} /><span>ACADEMIC<br />MANAGEMENT</span></div>
    <div className="illustration-chip chip-students"><Users size={18} /><span>Students</span></div>
    <div className="illustration-chip chip-records"><BookOpen size={18} /><span>Records</span></div>
    <div className="illustration-chip chip-attendance"><CalendarCheck2 size={18} /><span>Attendance</span></div>
    <div className="illustration-chip chip-departments"><Building2 size={18} /><span>Departments</span></div>
    <div className="illustration-check"><ClipboardCheck size={17} /><span>All in one workspace</span></div>
  </div>;
}

function CampusIllustration() {
  const windows = Array.from({ length: 10 }, (_, index) => index);
  return <div className="campus-scene" role="img" aria-label="Illustration of a college campus with academic buildings, trees, and student records">
    <svg className="campus-architecture" viewBox="0 0 620 430" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="campus-wall" x1="310" y1="100" x2="310" y2="342" gradientUnits="userSpaceOnUse"><stop stopColor="#fff"/><stop offset="1" stopColor="#DCCCF0"/></linearGradient>
        <linearGradient id="campus-roof" x1="310" y1="64" x2="310" y2="177" gradientUnits="userSpaceOnUse"><stop stopColor="#A782D3"/><stop offset="1" stopColor="#62458F"/></linearGradient>
        <linearGradient id="campus-glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#DCCBFA"/><stop offset="1" stopColor="#8663B2"/></linearGradient>
        <linearGradient id="campus-path" x1="310" y1="308" x2="310" y2="430" gradientUnits="userSpaceOnUse"><stop stopColor="#fff"/><stop offset="1" stopColor="#E7DCF3"/></linearGradient>
        <filter id="campus-shadow" x="40" y="40" width="540" height="380" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="12"/></filter>
      </defs>
      <ellipse cx="310" cy="349" rx="229" ry="34" fill="#49316F" fillOpacity=".16" filter="url(#campus-shadow)"/>
      <path d="M46 347h528" stroke="#C8B5DD" strokeWidth="2" strokeLinecap="round"/>
      <path d="M265 324h90l71 106H194l71-106Z" fill="url(#campus-path)" stroke="#D2C0E5" strokeWidth="2"/>
      <path d="M288 325h44l26 105h-96l26-105Z" fill="#D6AF58" fillOpacity=".18"/>
      <path d="M84 225h138v119H84z" fill="url(#campus-wall)" stroke="#BCA6D3" strokeWidth="2"/>
      <path d="m75 226 78-56 78 56H75Z" fill="url(#campus-roof)"/>
      <path d="M397 225h138v119H397z" fill="url(#campus-wall)" stroke="#BCA6D3" strokeWidth="2"/>
      <path d="m388 226 78-56 78 56H388Z" fill="url(#campus-roof)"/>
      <path d="M193 177h234v168H193z" fill="url(#campus-wall)" stroke="#B59BCC" strokeWidth="2"/>
      <path d="m180 180 130-104 130 104H180Z" fill="url(#campus-roof)" stroke="#62458F" strokeWidth="2"/>
      <path d="M291 80h38v-22h-38z" fill="#F7F2FD" stroke="#8663B2" strokeWidth="2"/>
      <path d="M305 43h10v15h-10z" fill="#D6AF58"/>
      <path d="M277 117h66v32h-66z" fill="#F7F2FD" stroke="#D3C0E5" strokeWidth="2"/>
      <path d="M310 117v32" stroke="#B59BCC" strokeWidth="2"/>
      <path d="M208 185h204" stroke="#D6AF58" strokeWidth="3"/>
      {windows.map((index) => {
        const x = 211 + (index % 5) * 40;
        const y = index < 5 ? 205 : 255;
        return <g key={index}><rect x={x} y={y} width="20" height="28" rx="4" fill="url(#campus-glass)" stroke="#B59BCC"/><path d={`M${x + 10} ${y}v28`} stroke="#F9F5FF" strokeOpacity=".8"/></g>;
      })}
      <path d="M289 274h42v71h-42z" fill="#62458F"/><path d="M296 281h28v64h-28z" fill="url(#campus-glass)"/><circle cx="319" cy="314" r="2" fill="#F2D47F"/>
      {[105,143,181,409,447,485].map((x) => <g key={x}><rect x={x} y="250" width="21" height="31" rx="4" fill="url(#campus-glass)" stroke="#B59BCC"/><path d={`M${x + 10.5} 250v31`} stroke="#fff" strokeOpacity=".8"/></g>)}
      <path d="M93 285h120M406 285h120" stroke="#D6AF58" strokeOpacity=".75" strokeWidth="2"/>
      {[55,125,495,565].map((x, index) => <g key={x} transform={`translate(${x} ${index % 2 ? 288 : 278})`}><path d="M0 64h42" stroke="#916E46" strokeWidth="5" strokeLinecap="round"/><path d="M21 59V30" stroke="#916E46" strokeWidth="6" strokeLinecap="round"/><circle cx="21" cy="21" r="20" fill="#8DBB9A"/><circle cx="9" cy="31" r="13" fill="#A7CBAE"/><circle cx="33" cy="31" r="13" fill="#77A987"/></g>)}
      <path d="M58 350c30-10 56-10 79 0M483 350c30-10 56-10 79 0" stroke="#79A987" strokeWidth="5" strokeLinecap="round"/>
      <path d="M52 365h43m430 0h43" stroke="#D6AF58" strokeWidth="3" strokeLinecap="round"/>
    </svg>
    <div className="campus-float campus-book"><BookOpen size={25} /><span>LEARN</span></div>
    <div className="campus-float campus-record"><ClipboardCheck size={23} /><span>STUDENT RECORD</span><i /></div>
    <span className="campus-spark spark-one" /><span className="campus-spark spark-two" /><span className="campus-spark spark-three" />
  </div>;
}

function ModuleCarousel() {
  const cardsPerPage = 7;
  const pageCount = Math.ceil(features.length / cardsPerPage);
  const [page, setPage] = useState(0);
  const windowRef = useRef(null);

  function navigatePage(nextPage) {
    setPage(nextPage);
    windowRef.current?.scrollTo({ left: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return <div className="module-carousel" role="region" aria-label="Campus operations modules">
    <div className="feature-pages-window" ref={windowRef}>
      <div className="feature-pages-track" style={{ transform: `translateX(-${page * 50}%)` }} aria-live="polite">
        {Array.from({ length: pageCount }, (_, pageIndex) => {
          const firstFeature = pageIndex * cardsPerPage;
          return <div className="feature-page" key={pageIndex} aria-hidden={page !== pageIndex} aria-label={`Module group ${pageIndex + 1} of ${pageCount}`}>
            {features.slice(firstFeature, firstFeature + cardsPerPage).map(([title, description], index) => {
              const featureIndex = firstFeature + index;
              return <article className="feature-mini-card" key={`${pageIndex}-${title}`}>
                <span className="feature-mini-number">{String(featureIndex + 1).padStart(2, "0")}</span>
                <span className="feature-mini-icon"><FeatureIcon index={featureIndex} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>;
            })}
          </div>;
        })}
      </div>
    </div>
    <div className="feature-carousel-controls">
      <button type="button" aria-label="Show previous seven modules" onClick={() => navigatePage((page + pageCount - 1) % pageCount)}><ChevronLeft size={18} /><span>Previous</span></button>
      <span aria-live="polite">0{page + 1} <i>/</i> 0{pageCount}</span>
      <button type="button" aria-label="Show next seven modules" onClick={() => navigatePage((page + 1) % pageCount)}><span>Next</span><ChevronRight size={18} /></button>
    </div>
  </div>;
}

export default function LandingPage({ onNavigate }) {
  useEffect(() => {
    const elements = document.querySelectorAll(".reveal-on-scroll");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return <div className="site-page">
    <header className="site-header"><Brand onNavigate={onNavigate} />
      <nav className="site-nav" aria-label="Main navigation"><a href="#home">Home</a><a href="#features">Features</a><a href="#about">About</a><a href="#contact">Contact</a><button className="nav-login" onClick={() => onNavigate("/login")}>Login</button></nav>
      <div className="header-actions"><button className="button button-accent button-small" onClick={() => onNavigate("/login")}>Get started</button></div>
    </header>
    <main>
      <section className="hero" id="home"><div className="hero-copy"><div className="academic-board"><div className="academic-motifs" aria-hidden="true"><span><BookOpen size={25} /></span><span><GraduationCap size={29} /></span><i /><i /><i /></div><span className="eyebrow"><i /> STUDENT MANAGEMENT SYSTEM</span><h1>College Academic<br /><span>Records</span></h1><p>A centralized academic workspace for student records, departments, faculty, courses, attendance and performance—organized for quick review and everyday management.</p><div className="hero-buttons"><button className="button button-accent" onClick={() => onNavigate("/login")}>Get started <span aria-hidden="true">&#8599;</span></button><a className="button button-accent explore-modules-button" href="#features">Explore Modules</a></div></div><div className="hero-trust"><span className="trust-mark" aria-hidden="true">&#10003;</span>Student and academic records, together</div></div><div className="hero-campus-visual"><CampusIllustration /></div></section>
      <section className="intro-section reveal-on-scroll" id="about"><div className="section-kicker">ABOUT OUR COLLEGE <span>01 / SARASWATI COLLEGE OF ENGINEERING</span></div><div className="college-intro-grid"><div className="college-copy"><h2>Saraswati College<br /><span>of Engineering.</span></h2><p>Based in Kharghar, Navi Mumbai, Saraswati College of Engineering supports a community of learners through technical education, campus life and academic programmes.</p><a href="https://engineering.saraswatikharghar.edu.in/" target="_blank" rel="noreferrer">Explore the college <span aria-hidden="true">↗</span></a></div><figure className="college-photo-card"><img src="/images/saraswati-campus.webp" alt="Saraswati College of Engineering campus in Kharghar" loading="lazy" /><figcaption>Saraswati College of Engineering · Kharghar · <a href="https://engineering.saraswatikharghar.edu.in/photo-gallery/" target="_blank" rel="noreferrer">Official college gallery</a></figcaption></figure></div></section>
      <section className="system-info-section reveal-on-scroll" aria-label="About this system"><div className="section-kicker">BUILT FOR ACADEMIC ADMINISTRATION <span>02 / THE SYSTEM</span></div><div className="system-info-grid"><article><span><Layers3 size={21} /></span><h3>About the system</h3><p>A college project that brings essential student and academic records into one organized workspace.</p></article><article><span><Workflow size={21} /></span><h3>Academic management</h3><p>Related records across students, departments, courses and attendance are easy to review and maintain.</p></article><article><span><ShieldCheck size={21} /></span><h3>Key features</h3><p>Search records, review details, and use the existing create, edit and delete tools in each module.</p></article><article><span><Sparkles size={21} /></span><h3>Why choose this system</h3><p>A clear dashboard and focused modules help keep routine administration straightforward.</p></article></div></section>
      <section className="feature-section reveal-on-scroll" id="features"><div className="feature-heading"><div><span className="eyebrow">CORE CAPABILITIES</span><h2>Campus operations,<br /><span>in one workspace.</span></h2></div><p>Fourteen connected modules for the records and workflows that support your college.</p></div><ModuleCarousel /></section>
      <section className="platform-section reveal-on-scroll" id="preview"><div className="platform-copy"><span className="eyebrow">A CLEAR VIEW OF YOUR COLLEGE</span><h2>Details where<br />you <span>need them.</span></h2><p>Move from a clear dashboard overview into student, faculty, course and other academic records.</p><button className="button button-accent" onClick={() => onNavigate("/login")}>Open the dashboard <span aria-hidden="true">&#8599;</span></button></div><div className="platform-visual"><AcademicIllustration /></div></section>
      <section className="about-band reveal-on-scroll"><span className="eyebrow">OUR PURPOSE</span><p>A practical college project focused on making the essential records of campus administration easier to access and manage.</p></section>
      <section className="closing-section reveal-on-scroll" id="contact"><div><span className="eyebrow">STUDENT MANAGEMENT SYSTEM</span><h2>Ready to take a<br />closer look?</h2></div><button className="button button-white" onClick={() => onNavigate("/login")}>Login to your workspace <span aria-hidden="true">&#8599;</span></button><i className="closing-shape" aria-hidden="true" /></section>
    </main>
    <footer className="site-footer"><div className="footer-top"><Brand onNavigate={onNavigate} showSymbol={false} /><p>College records and academic operations, in one place.</p><nav aria-label="Footer navigation"><a href="#home">Home</a><a href="#features">Features</a><a href="#about">About</a><a href="#contact">Contact</a><button onClick={() => onNavigate("/login")}>Login</button></nav></div><div className="footer-bottom"><span className="footer-credit"><GraduationCap size={16} aria-hidden="true" /> Copyright {COPYRIGHT_YEAR} Varsha Shinde</span><a href="#home">Back to top</a></div></footer>
  </div>;
}
