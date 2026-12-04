import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Boxes, Check,
  CircleHelp, FileText, Fingerprint, GitBranch, Layers3, Menu,
  Network, Quote, ScanSearch, Search, ShieldCheck, Sparkles, Workflow, X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { AuthPage } from './auth/AuthPage';
import { WorkspaceApp } from './app/WorkspaceApp';

const features = [
  { n: '01', icon: FileText, title: 'Intelligent ingestion', body: 'Bring PDFs, notes, and reports together. Preserve document structure so the details stay findable.' },
  { n: '02', icon: Search, title: 'Semantic search', body: 'Search by meaning, not just matching words. Find the passage that answers the question behind the query.' },
  { n: '03', icon: GitBranch, title: 'Hybrid retrieval', body: 'Blend semantic and full-text results, then combine their rankings with Reciprocal Rank Fusion.' },
  { n: '04', icon: ScanSearch, title: 'Optional reranking', body: 'The retrieval pipeline leaves a provider slot for reranking; it stays disabled until a suitable provider is selected.' },
  { n: '05', icon: Quote, title: 'Evidence-grounded answers', body: 'Keep supporting passages close to each answer, with document and page references to inspect.' },
  { n: '06', icon: ShieldCheck, title: 'Citation verification', body: 'Trace citations to retrieved passages and check for claims that the evidence does not support.' },
  { n: '07', icon: Boxes, title: 'Inspectable retrieval', body: 'See how a query moves through retrieval, fusion, and reranking instead of treating the result as a black box.' },
  { n: '08', icon: Workflow, title: 'RAG evaluation', body: 'Measure retrieval quality and answer faithfulness with clearly labelled, reproducible evaluations.' },
];

const pipeline = ['Upload', 'Extract', 'Chunk', 'Embed', 'Retrieve', 'Hybrid search', 'RRF', 'Rerank', 'Generate', 'Verify'];

const reveal = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' as const } },
};

function Wordmark({ light = false }: { light?: boolean }) {
  return <Link className={`wordmark${light ? ' wordmark-light' : ''}`} to="/" aria-label="SYNAPTRA home"><span className="brand-mark"><i /><i /><i /></span><span>SYNAPTRA</span></Link>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const listener = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', listener, { passive: true });
    return () => window.removeEventListener('scroll', listener);
  });
  const close = () => setOpen(false);
  return <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
    <div className="nav-wrap"><Wordmark />
      <nav className={`nav-links${open ? ' nav-open' : ''}`} aria-label="Main navigation">
        <a href="#product" onClick={close}>Product</a><a href="#features" onClick={close}>Features</a><a href="#how-it-works" onClick={close}>How it works</a><a href="#architecture" onClick={close}>RAG architecture</a><a href="#technology" onClick={close}>Technology</a>
        <Link to="/auth" className="mobile-signin" onClick={close}>Sign in</Link>
      </nav>
      <div className="nav-actions"><Link className="sign-in" to="/auth">Sign in</Link><Link className="button button-small" to="/auth">Get started <ArrowUpRight size={15} /></Link></div>
      <button className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>;
}

function NetworkArt() {
  const reduceMotion = useReducedMotion();
  const nodes = [
    { x: 15, y: 24, label: '01', cls: 'node-a' }, { x: 77, y: 18, label: '02', cls: 'node-b' },
    { x: 51, y: 49, label: 'S', cls: 'node-core' }, { x: 22, y: 77, label: '03', cls: 'node-c' },
    { x: 83, y: 75, label: '04', cls: 'node-d' }, { x: 91, y: 44, label: '05', cls: 'node-e' },
  ];
  return <div className="network-art" aria-label="Illustration of connected knowledge" role="img">
    <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
    <svg className="art-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M15 24 51 49 77 18M51 49 22 77M51 49 83 75M51 49 91 44M22 77 83 75M15 24 77 18" />
    </svg>
    {nodes.map((node, i) => <motion.div key={node.label} className={`knowledge-node ${node.cls}`} style={{ left: `${node.x}%`, top: `${node.y}%` }} animate={reduceMotion ? false : { y: [0, i % 2 ? -8 : 7, 0] }} transition={{ duration: 4 + (i % 3), repeat: Infinity, ease: 'easeInOut', delay: i * 0.18 }}>{node.label}</motion.div>)}
    <div className="art-label label-top">A connected body of knowledge</div><div className="art-label label-bottom"><span className="live-dot" /> Evidence, in context <span className="label-rule" /></div>
    <div className="art-note note-left"><BookOpen size={13} /> Knowledge library</div><div className="art-note note-right"><Network size={13} /> Connected meaning</div>
  </div>;
}

function Hero() {
  return <section className="hero page-shell">
    <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> THE INTELLIGENCE LAYER FOR YOUR DOCUMENTS</div>
      <h1>Your knowledge<br />deserves <em>better</em><br />answers.</h1>
      <p className="hero-lede">Transform your documents into an intelligent knowledge system. Discover relevant information, retrieve meaningful evidence, and generate answers you can trust.</p>
      <div className="hero-actions"><Link to="/auth" className="button">Explore SYNAPTRA <ArrowRight size={16} /></Link><a href="#how-it-works" className="text-link">Explore how it works <ArrowDownRight size={17} /></a></div>
      <div className="hero-footnote"><span className="tiny-stamp"><Fingerprint size={14} /></span> Built around evidence, designed for clarity</div>
    </div><NetworkArt />
    <div className="hero-index"><span>01 / 04</span><span className="index-track"><i /></span><a href="#product">Scroll to explore <ArrowDown size={13} /></a></div>
  </section>;
}

function ProductPreview() {
  return <section className="preview-section section-pad" id="product"><div className="page-shell">
    <div className="section-heading preview-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> A CLOSER LOOK</div><h2>Answers with their<br /><em>receipts.</em></h2></div><p>A private research workspace keeps your question, answer, and source evidence together.</p></div>
    <div className="demo-label"><span className="demo-dot" /> YOUR WORKSPACE <span>Sign in to view your own indexed documents and live citations</span></div>
    <div className="preview-window"><div className="preview-main"><div className="preview-topline"><span>PRIVATE LIBRARY <span className="slash">/</span> ASK</span><span className="preview-status">Evidence mode</span></div>
      <div className="question-block"><span className="question-label">YOUR QUESTION</span><p>Ask a question about the documents in your workspace.</p></div>
      <div className="answer-block"><div className="answer-title"><span className="answer-icon"><Sparkles size={14} /></span><span>GROUNDED ANSWER</span></div><p>Answers are generated from retrieved passages in your own indexed documents. Each citation links back to its source passage so you can inspect the evidence.</p><p className="answer-secondary">Upload a PDF, DOCX, or TXT file to get started.</p>
        <div className="citation-list"><div className="citation-card"><span className="citation-number">↳</span><span className="citation-info"><strong>Source passages appear here</strong><small>Document, page, and claim verification</small></span></div></div>
        <div className="answer-foot"><span><ShieldCheck size={14} /> Inspectable source evidence</span><span>Workspace data</span></div>
      </div><div className="preview-input"><span>Sign in to ask about your sources…</span><Link to="/auth" aria-label="Open workspace"><ArrowUpRight size={16} /></Link></div>
    </div></div>
  </div></section>;
}
function FeatureSection() {
  return <section id="features" className="features-section section-pad"><div className="page-shell"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> WHAT’S UNDER THE SURFACE</div><h2>Retrieval, made<br /><em>thoughtful.</em></h2></div><p>Every answer is the end of a process you can understand. Each part is designed to make useful knowledge easier to find and easier to trust.</p></div>
    <div className="feature-grid">{features.map(({ n, icon: Icon, title, body }, i) => <motion.article className="feature-card" key={n} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} transition={{ delay: i * 0.04 }}><div className="feature-card-top"><span className="feature-icon"><Icon size={19} strokeWidth={1.5} /></span><span className="feature-number">{n}</span></div><h3>{title}</h3><p>{body}</p><span className="feature-rule" /></motion.article>)}</div>
  </div></section>;
}

function PipelineSection() {
  return <section className="pipeline-section section-pad" id="how-it-works"><div className="page-shell"><div className="pipeline-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> FROM FILE TO FINDING</div><h2>A considered path<br />from <em>source to insight.</em></h2></div><p>See each transformation between the documents you bring and the evidence you receive.</p></div>
    <div className="pipeline"><div className="pipeline-rail" />{pipeline.map((step, i) => <div className={`pipeline-step${i === 9 ? ' step-last' : ''}`} key={step}><span className="step-node">{i === 9 ? <Check size={13} /> : String(i + 1).padStart(2, '0')}</span><span className="step-name">{step}</span>{i < pipeline.length - 1 && <ArrowRight className="step-arrow" size={14} />}</div>)}</div>
    <div className="pipeline-note"><span className="pipeline-note-mark"><ArrowDownRight size={16} /></span><p><strong>Inspectable at every stage.</strong> Follow the query through semantic and keyword search, ranking, context assembly, and citation checks.</p><a className="text-link" href="#architecture">Explore the architecture <ArrowRight size={15} /></a></div>
  </div></section>;
}

function Architecture() {
  const stages = ['Query processing', 'Semantic + keyword retrieval', 'Reciprocal Rank Fusion', 'Cross-encoder reranking', 'Context construction', 'LLM generation', 'Citation verification'];
  return <section className="architecture-section section-pad" id="architecture"><div className="page-shell"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE SYSTEM, IN VIEW</div><h2>Evidence has<br /><em>a journey.</em></h2></div><p>A grounded answer depends on how well every step connects. Here’s the shape of that path, from documents in to evidence out.</p></div>
    <div className="architecture-board"><div className="architecture-ingest"><div className="arch-lane-label">01 <span>DOCUMENT INGESTION</span></div><div className="ingest-flow"><div className="arch-source"><FileText /><span>Documents<small>PDF · DOCX · TXT</small></span></div><ArrowRight /><div className="arch-process"><span>Extract &amp; chunk</span><small>Structure-aware passages</small></div><ArrowRight /><div className="arch-process"><span>Generate embeddings</span><small>Semantic representation</small></div><ArrowRight /><div className="arch-database"><Layers3 /><span>PostgreSQL <small>+ pgvector</small></span></div></div></div>
      <div className="arch-connector"><span className="connector-dot" /><span /><span className="connector-dot" /></div>
      <div className="architecture-retrieve"><div className="arch-lane-label">02 <span>QUESTION &amp; RETRIEVAL</span></div><div className="retrieve-flow"><div className="query-card"><span className="query-icon"><CircleHelp size={16} /></span><span>Your question<small>Natural-language query</small></span></div><div className="query-stages">{stages.map((stage, i) => <div className="query-stage" key={stage}><span className="stage-index">{String(i + 1).padStart(2, '0')}</span><span>{stage}</span>{i === 1 && <span className="stage-merge">semantic + keyword</span>}</div>)}</div><div className="grounded-result"><span className="result-check"><Check size={16} /></span><span>Grounded answer<small>With source-linked evidence</small></span><ArrowUpRight size={16} /></div></div></div>
      <div className="arch-board-foot"><span><span className="live-dot" /> Each handoff is traceable</span><span>SYNAPTRA retrieval architecture</span></div>
    </div>
  </div></section>;
}

function TrustSection() {
  return <section className="trust-section section-pad"><div className="page-shell trust-layout"><div className="trust-copy"><div className="eyebrow"><span className="eyebrow-line" /> TRUST, WITH CONTEXT</div><h2>Confidence comes<br />from <em>seeing why.</em></h2><p>Useful answers should make their supporting evidence easy to examine. SYNAPTRA is being designed to show its work, so you can decide what to trust.</p><a className="text-link" href="#product">See the evidence preview <ArrowRight size={15} /></a></div><div className="trust-list"><div><span className="trust-index">01</span><span><strong>Answers grounded in retrieved documents</strong><small>Responses use the passages returned for your question.</small></span><Check size={17} /></div><div><span className="trust-index">02</span><span><strong>Source-linked citations</strong><small>Trace a claim to its document and page reference.</small></span><Check size={17} /></div><div><span className="trust-index">03</span><span><strong>Evidence you can inspect</strong><small>Open cited passages and read the context yourself.</small></span><Check size={17} /></div><div><span className="trust-index">04</span><span><strong>Checks for unsupported claims</strong><small>Surface where an answer reaches beyond retrieved evidence.</small></span><Check size={17} /></div><div><span className="trust-index">05</span><span><strong>Retrieval quality you can evaluate</strong><small>Measure system behaviour with explicit evaluation runs.</small></span><Check size={17} /></div></div></div></section>;
}

function Technology() {
  const stack = ['React', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'pgvector', 'Prisma', 'Gemini embeddings', 'Groq', 'Vercel'];
  return <section className="technology-section section-pad" id="technology"><div className="page-shell tech-layout"><div><div className="eyebrow"><span className="eyebrow-line" /> THE MATERIALS</div><h2>Built on a<br /><em>considered stack.</em></h2><p>Modern tools, selected for a dependable foundation across the interface, retrieval layer, and deployment.</p></div><div className="tech-list">{stack.map((tech, i) => <div key={tech}><span>{String(i + 1).padStart(2, '0')}</span><strong>{tech}</strong><ArrowUpRight size={14} /></div>)}</div></div></section>;
}

function FinalCTA() {
  return <section className="final-cta" id="get-started"><div className="cta-ornament cta-ornament-one" /><div className="cta-ornament cta-ornament-two" /><div className="page-shell cta-content"><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> YOUR NEXT QUESTION IS WAITING</div><h2>Turn your documents<br />into knowledge you<br />can <em>explore.</em></h2><p>A more considered way to find the signal in everything you know.</p><Link to="/auth" className="button button-cream">Get started <ArrowUpRight size={16} /></Link><span className="cta-note">Bring your documents. Keep the evidence close.</span></div></section>;
}

function Footer() {
  return <footer className="site-footer"><div className="page-shell"><div className="footer-main"><div className="footer-brand"><Wordmark light /><p>An evidence-first knowledge system<br />for the questions that matter.</p></div><div className="footer-column"><span>EXPLORE</span><a href="#product">Product preview</a><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#architecture">RAG architecture</a></div><div className="footer-column"><span>FOUNDATION</span><a href="#technology">Technology</a><a href="#technology">Retrieval</a><a href="#technology">Trust &amp; evidence</a><a href="https://github.com/rutvilandge/SYNAPTRA" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} /></a></div><div className="footer-signoff"><span className="footer-sigil">S.</span><span>KNOWLEDGE, CONNECTED.</span></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} SYNAPTRA</span><span>Thoughtfully built for evidence-led work.</span><a href="#top">Back to top ↑</a></div></div></footer>;
}

function LandingPage() {
  return <><a className="skip-link" href="#main">Skip to content</a><div id="top"><Header /></div><main id="main"><Hero /><ProductPreview /><FeatureSection /><PipelineSection /><Architecture /><TrustSection /><Technology /><FinalCTA /></main><Footer /></>;
}

function ProtectedWorkspace() {
  const { user, loading } = useAuth();
  if (loading) return <main className="auth-state">Restoring your session…</main>;
  return user ? <WorkspaceApp /> : <Navigate to="/auth" replace />;
}

export default function App() {
  return <AuthProvider><Routes><Route path="/" element={<LandingPage />} /><Route path="/auth" element={<AuthPage />} /><Route path="/app/*" element={<ProtectedWorkspace />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></AuthProvider>;
}
