import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Boxes, Check,
  CircleHelp, FileText, Fingerprint, GitBranch, Layers3, Menu,
  Quote, ScanSearch, Search, ShieldCheck, Sparkles, Workflow, X,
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
        <a href="#product" onClick={close}>Product</a><a href="#features" onClick={close}>Features</a><a href="#how-it-works" onClick={close}>How it works</a><a href="#architecture" onClick={close}>RAG architecture</a>
        <Link to="/auth" className="mobile-signin" onClick={close}>Sign in</Link>
      </nav>
      <div className="nav-actions"><Link className="sign-in" to="/auth">Sign in</Link><Link className="button button-small" to="/auth">Get started <ArrowUpRight size={15} /></Link></div>
      <button className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>;
}

function WorkspaceHeroArt() {
  const reduceMotion = useReducedMotion();
  return <div className="hero-workspace-art" role="img" aria-label="SYNAPTRA workspace showing documents, intelligent search results, and cited AI answers">
    <div className="hero-workspace-window">
      <div className="hero-window-bar"><span className="hero-window-brand"><span className="brand-mark"><i /><i /><i /></span> KNOWLEDGE SPACE</span><span className="hero-window-status"><i /> PRIVATE WORKSPACE</span></div>
      <div className="hero-workspace-grid">
        <div className="hero-library-card">
          <div className="hero-panel-heading"><span>YOUR DOCUMENTS</span><span className="hero-count">03</span></div>
          <div className="hero-file"><span className="hero-file-type file-pdf">PDF</span><span className="hero-file-copy"><strong>Market research</strong><small>24 pages · Indexed</small></span><i /></div>
          <div className="hero-file"><span className="hero-file-type file-docx">DOC</span><span className="hero-file-copy"><strong>Customer interviews</strong><small>18 pages · Indexed</small></span><i /></div>
          <div className="hero-file"><span className="hero-file-type file-txt">TXT</span><span className="hero-file-copy"><strong>Product notes</strong><small>8 passages · Indexed</small></span><i /></div>
          <div className="hero-library-foot"><BookOpen size={13} /> All sources connected</div>
        </div>
        <div className="hero-search-panel">
          <div className="hero-panel-heading"><span>ASK YOUR LIBRARY</span><Sparkles size={13} /></div>
          <div className="hero-query"><Search size={15} /><span>What are the key findings in these documents?</span></div>
          <div className="hero-retrieval-steps"><span className="step-done">Documents</span><i /><span className="step-done">Evidence</span><i /><span>Answer</span></div>
          <div className="hero-result"><span className="hero-result-label">RELEVANT PASSAGE · MARKET RESEARCH</span><p>Customers value <mark>reliable onboarding</mark> and a clear path to their first result.</p><span className="hero-result-meta">Page 08 <b>High relevance</b></span></div>
        </div>
      </div>
    </div>
    <motion.div className="hero-answer-card" aria-hidden="true" animate={reduceMotion ? false : { y: [0, -6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
      <div className="hero-answer-head"><span><Sparkles size={14} /> GROUNDED ANSWER</span><span className="hero-answer-ready"><i /> Evidence checked</span></div>
      <p>The strongest findings point to a need for <mark>clear onboarding</mark>, dependable results, and faster time to value.</p>
      <div className="hero-citations"><span>[Source 01]</span><span>[Source 02]</span><small>2 passages cited</small></div>
    </motion.div>
    <div className="hero-flow-labels" aria-hidden="true"><span>DOCUMENTS</span><i /><span>RETRIEVED EVIDENCE</span><i /><span>GROUNDED ANSWER</span></div>
  </div>;
}

function Hero() {
  return <section className="hero page-shell">
    <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> THE INTELLIGENCE LAYER FOR YOUR DOCUMENTS</div>
      <h1>Your knowledge<br />deserves <em>better</em><br />answers.</h1>
      <p className="hero-lede">Transform your documents into an intelligent knowledge system. Discover relevant information, retrieve meaningful evidence, and generate answers you can trust.</p>
      <div className="hero-actions"><Link to="/auth" className="button">Explore SYNAPTRA <ArrowRight size={16} /></Link><a href="#how-it-works" className="text-link">Explore how it works <ArrowDownRight size={17} /></a></div>
      <div className="hero-footnote"><span className="tiny-stamp"><Fingerprint size={14} /></span> Built around evidence, designed for clarity</div>
    </div><WorkspaceHeroArt />
    <div className="hero-index"><span>01 / 04</span><span className="index-track"><i /></span><a href="#product">Scroll to explore <ArrowDown size={13} /></a></div>
  </section>;
}

function ProductPreview() {
  return <section className="preview-section section-pad" id="product"><div className="page-shell">
    <div className="section-heading preview-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> A CLOSER LOOK</div><h2>Answers with their<br /><em>receipts.</em></h2></div><p>A private research workspace keeps your question, answer, and source evidence together.</p></div>
    <div className="demo-label"><span className="demo-dot" /> PRODUCT PREVIEW <span>Example document workspace</span></div>
    <div className="preview-window">
      <aside className="preview-sidebar" aria-label="Example workspace navigation">
        <div className="preview-sidebar-head"><span>KNOWLEDGE LIBRARY</span><BookOpen size={14} /></div>
        <div className="library-choice selected"><span className="collection-icon"><BookOpen size={14} /></span><span>Research library<small>Example collection</small></span></div>
        <div className="sidebar-divider" />
        <div className="sidebar-caption">SAMPLE SOURCES</div>
        <div className="doc-mini"><span className="pdf-tag">PDF</span><span>Research brief<small>12 pages · indexed</small></span></div>
        <div className="doc-mini"><span className="pdf-tag doc-tag-alt">TXT</span><span>Field notes<small>8 passages · indexed</small></span></div>
        <div className="sidebar-bottom"><span className="avatar-dot">S</span><span>Private workspace<small>Evidence stays connected</small></span></div>
      </aside>
      <div className="preview-main"><div className="preview-topline"><span>RESEARCH LIBRARY <span className="slash">/</span> ASK</span><span className="preview-status">Evidence mode</span></div>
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

function FinalCTA() {
  return <section className="final-cta" id="get-started"><div className="page-shell cta-layout"><div className="cta-content"><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> YOUR NEXT QUESTION IS WAITING</div><h2>Turn your documents<br />into knowledge you<br />can <em>explore.</em></h2></div><div className="cta-action"><p>Bring your documents together. Find the evidence behind every answer.</p><Link to="/auth" className="button button-cream">Explore SYNAPTRA <ArrowUpRight size={16} /></Link><span className="cta-note">A calmer way to work with what you know.</span></div></div></section>;
}

function Footer() {
  return <footer className="site-footer"><div className="page-shell"><div className="footer-main"><div className="footer-brand"><Wordmark light /><p>An evidence-first knowledge system<br />for the questions that matter.</p></div><div className="footer-column"><span>EXPLORE</span><a href="#product">Product preview</a><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#architecture">RAG architecture</a></div><div className="footer-column"><span>FOUNDATION</span><a href="#architecture">Retrieval</a><a href="#architecture">Trust &amp; evidence</a><a href="https://github.com/rutvilandge/SYNAPTRA" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} /></a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} SYNAPTRA</span><span>Thoughtfully built for evidence-led work.</span><a href="#top">Back to top ↑</a></div></div></footer>;
}

function LandingPage() {
  return <><a className="skip-link" href="#main">Skip to content</a><div id="top"><Header /></div><main id="main"><Hero /><ProductPreview /><FeatureSection /><PipelineSection /><Architecture /><TrustSection /><FinalCTA /></main><Footer /></>;
}

function ProtectedWorkspace() {
  const { user, loading } = useAuth();
  if (loading) return <main className="auth-state">Restoring your session…</main>;
  return user ? <WorkspaceApp /> : <Navigate to="/auth" replace />;
}

export default function App() {
  return <AuthProvider><Routes><Route path="/" element={<LandingPage />} /><Route path="/auth" element={<AuthPage />} /><Route path="/app/*" element={<ProtectedWorkspace />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></AuthProvider>;
}
