/* eslint-disable @typescript-eslint/no-explicit-any -- API JSON includes Prisma's nested JSON metrics and citation records. */
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { BookOpen, FileText, MessageSquare, Search, FlaskConical, Activity, Settings, LogOut, Plus, Trash2, Upload, Send, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { useAuth } from '../auth/AuthContext';

type Workspace = { id: string; name: string; role: string; _count?: { documents: number; conversations: number } };
type Doc = { id: string; name: string; status: string; pageCount: number | null; _count: { chunks: number }; error?: string | null };
type Passage = { id: string; content: string; score?: number; documentName?: string; pageNumber?: number | null; verified?: boolean; claim?: string };
type Panel = 'overview' | 'library' | 'chat' | 'search' | 'evaluations' | 'activity' | 'settings';
const nav: { id: Panel; label: string; icon: typeof BookOpen }[] = [
  { id: 'overview', label: 'Overview', icon: Activity }, { id: 'library', label: 'Knowledge library', icon: BookOpen },
  { id: 'chat', label: 'AI research chat', icon: MessageSquare }, { id: 'search', label: 'Search explorer', icon: Search },
  { id: 'evaluations', label: 'Evaluations', icon: FlaskConical }, { id: 'activity', label: 'Activity', icon: FileText }, { id: 'settings', label: 'Settings', icon: Settings },
];
const box: React.CSSProperties = { background: '#fff', border: '1px solid #f1dde3', borderRadius: 14, padding: 22, marginBottom: 16 };
const field: React.CSSProperties = { display: 'block', width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 8, border: '1px solid #f1dde3', margin: '8px 0 14px', font: 'inherit' };
const button: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, border: 0, borderRadius: 8, padding: '11px 15px', background: '#bc6684', color: '#fff', font: 'inherit', cursor: 'pointer' };

export function WorkspaceApp() {
  const { user, signOut, updateProfile } = useAuth();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspaceId, setWorkspaceId] = useState(localStorage.getItem('synaptra.workspace') ?? '');
  const [panel, setPanel] = useState<Panel>('overview');
  const [docs, setDocs] = useState<Doc[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const current = workspaces.find((w) => w.id === workspaceId) ?? workspaces[0];
  const path = current ? `/workspaces/${current.id}` : '';
  const refreshWorkspaces = useCallback(async () => {
    try { const r = await apiRequest<{ workspaces: Workspace[] }>('/workspaces'); setWorkspaces(r.workspaces); if (!r.workspaces.some((w) => w.id === workspaceId)) setWorkspaceId(r.workspaces[0]?.id ?? ''); }
    catch (e) { setError((e as Error).message); }
  }, [workspaceId]);
  useEffect(() => { void refreshWorkspaces(); }, [refreshWorkspaces]);
  useEffect(() => { if (!current) return; localStorage.setItem('synaptra.workspace', current.id); apiRequest<{ documents: Doc[] }>(`${path}/documents`).then((r) => setDocs(r.documents)).catch((e) => setError((e as Error).message)); }, [path, reload, current]);
  async function createWorkspace(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setError(''); try { const form = new FormData(event.currentTarget); const r = await apiRequest<{ workspace: Workspace }>('/workspaces', { method: 'POST', body: JSON.stringify({ name: form.get('name') }) }); setWorkspaces((old) => [r.workspace, ...old]); setWorkspaceId(r.workspace.id); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } }
  async function act(work: () => Promise<unknown>) { setBusy(true); setError(''); try { await work(); setReload((n) => n + 1); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } }
  async function handleSignOut() { setError(''); try { await signOut(); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not sign out. Please try again.'); } }
  return <div style={{ minHeight: '100vh', background: '#fff5f7', color: '#292329', fontFamily: 'Inter, system-ui, sans-serif' }}>
    <aside style={{ position: 'fixed', inset: '0 auto 0 0', width: 245, padding: 22, background: '#292329', color: '#fff', display: 'flex', flexDirection: 'column', zIndex: 2 }}>
      <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 800, letterSpacing: 2, margin: '4px 0 30px' }}>◈ SYNAPTRA</Link>
      {current && <select aria-label="Workspace" style={{ ...field, background: '#3d2932', color: '#fff', borderColor: '#67424f' }} value={current.id} onChange={(e) => setWorkspaceId(e.target.value)}>{workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>}
      <nav style={{ display: 'grid', gap: 5 }}>{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setPanel(id)} style={{ ...button, justifyContent: 'flex-start', background: panel === id ? '#704354' : 'transparent', color: '#fff5f7' }}><Icon size={17} />{label}</button>)}</nav>
      <div style={{ marginTop: 'auto', borderTop: '1px solid #67424f', paddingTop: 16, fontSize: 13 }}><div style={{ marginBottom: 12, overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || user?.email}</div><button onClick={() => void handleSignOut()} style={{ ...button, padding: '8px 10px', background: 'transparent' }}><LogOut size={16} /> Sign out</button></div>
    </aside>
    <main style={{ marginLeft: 290, padding: '38px clamp(18px, 5vw, 70px)', maxWidth: 1100 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}><div><div style={{ color: '#777078', fontSize: 12, letterSpacing: 1.5 }}>PRIVATE KNOWLEDGE WORKSPACE</div><h1 style={{ margin: '8px 0', fontSize: 32 }}>{current?.name ?? 'Create your workspace'}</h1></div><div style={{ color: '#777078' }}>{user?.email}</div></header>
      {error && <div role="alert" style={{ ...box, borderColor: '#e8a1b2', color: '#bc6684' }}>{error}<button onClick={() => setError('')} style={{ marginLeft: 12 }}>Dismiss</button></div>}
      {!current ? <form onSubmit={(e) => void createWorkspace(e)} style={box}><h2>Start your workspace</h2><p>Your documents and research remain private to this workspace.</p><label>Workspace name<input name="name" required maxLength={80} style={field} placeholder="My research" /></label><button style={button} disabled={busy}><Plus size={16} /> Create workspace</button></form> : <>
        {panel === 'overview' && <Overview path={path} docs={docs} />}
        {panel === 'library' && <section style={box}><h2>Knowledge library</h2><p>Upload PDF, DOCX, or TXT. Files are parsed, chunked, embedded, and indexed for this workspace.</p><form onSubmit={(e) => { e.preventDefault(); const file = (e.currentTarget.elements.namedItem('file') as HTMLInputElement).files?.[0]; if (!file) return; const body = new FormData(); body.append('file', file); void act(async () => { await apiRequest(`${path}/documents`, { method: 'POST', body }); (e.currentTarget as HTMLFormElement | null)?.reset?.(); }); }}><input name="file" type="file" accept=".pdf,.docx,.txt,application/pdf,text/plain" required style={{ ...field, background: '#fff5f7' }} /><button style={button} disabled={busy}><Upload size={16} /> Upload and index</button></form><div style={{ marginTop: 24 }}>{docs.map((d) => <div key={d.id} style={{ borderTop: '1px solid #ece9e5', padding: '16px 0', display: 'flex', justifyContent: 'space-between', gap: 12 }}><div><strong>{d.name}</strong><div style={{ color: '#777078', fontSize: 13, marginTop: 4 }}>{d.status} · {d._count.chunks} passages{d.pageCount ? ` · ${d.pageCount} pages` : ''}{d.error ? ` · ${d.error}` : ''}</div></div><div style={{ display: 'flex', gap: 8 }}><button onClick={() => void act(() => apiRequest(`${path}/documents/${d.id}/retry`, { method: 'POST' }))} style={{ ...button, background: '#d77f99' }}>Retry</button><button aria-label={`Delete ${d.name}`} onClick={() => void act(() => apiRequest(`${path}/documents/${d.id}`, { method: 'DELETE' }))} style={{ ...button, background: '#bc6684' }}><Trash2 size={15} /></button></div></div>)}{!docs.length && <p>No documents yet. Upload a file to enable search and grounded answers.</p>}</div></section>}
        {panel === 'chat' && <Chat path={path} docs={docs} />}
        {panel === 'search' && <SearchPanel path={path} docs={docs} />}
        {panel === 'evaluations' && <Evaluations path={path} docs={docs} />}
        {panel === 'activity' && <ActivityPanel path={path} />}
        {panel === 'settings' && <section style={box}><h2>Workspace settings</h2><form onSubmit={(e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get('name')); void act(async () => { await apiRequest(`${path}`, { method: 'PATCH', body: JSON.stringify({ name }) }); await refreshWorkspaces(); }); }}><label>Workspace name<input name="name" defaultValue={current.name} maxLength={80} style={field} /></label><button style={button} disabled={busy}>Save workspace</button></form><hr style={{ border: 0, borderTop: '1px solid #f1dde3', margin: '24px 0' }} /><form onSubmit={(e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get('name')); void act(() => updateProfile(name)); }}><label>Profile name<input name="name" defaultValue={user?.name} maxLength={100} style={field} /></label><button style={button}>Update profile</button></form><h3>Workspace members</h3><Members path={path} /></section>}
      </>}
    </main>
  </div>;
}

function Overview({ path, docs }: { path: string; docs: Doc[] }) {
  const [data, setData] = useState<any>();
  useEffect(() => { apiRequest<{ overview: any }>(`${path}/overview`).then((r) => setData(r.overview)).catch(() => undefined); }, [path]);
  return <><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(175px,1fr))', gap: 14, marginBottom: 18 }}>{[['Documents', data?.documentCount ?? docs.length], ['Indexed passages', docs.reduce((n,d) => n + d._count.chunks, 0)], ['Conversations', data?.recentConversations?.length ?? 0], ['Completed evaluations', data?.recentEvaluations?.length ?? 0]].map(([label, value]) => <div key={String(label)} style={box}><div style={{ color: '#777078', fontSize: 13 }}>{label}</div><strong style={{ display: 'block', fontSize: 30, marginTop: 10 }}>{value}</strong></div>)}</div><div style={box}><h2>Recent activity</h2>{data?.recentActivity?.length ? data.recentActivity.map((a: any) => <p key={a.id} style={{ borderTop: '1px solid #eee', paddingTop: 10 }}>{a.action.replaceAll('.', ' ')} <small style={{ color: '#777078' }}>{new Date(a.createdAt).toLocaleString()}</small></p>) : <p>Your workspace activity will appear here as documents are indexed and questions are asked.</p>}</div></>;
}

function Chat({ path, docs }: { path: string; docs: Doc[] }) {
  const [question, setQuestion] = useState(''); const [answer, setAnswer] = useState<any>(); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function submit(e: FormEvent) { e.preventDefault(); setBusy(true); setError(''); try { const r = await apiRequest<any>(`${path}/chat`, { method: 'POST', body: JSON.stringify({ question }) }); setAnswer(r); setQuestion(''); } catch (x) { setError((x as Error).message); } finally { setBusy(false); } }
  return <section style={box}><h2>AI research chat</h2><p>Answers are grounded in indexed documents; citations include a support check.</p>{!docs.length && <p>Upload and index a document first.</p>}<form onSubmit={(e) => void submit(e)}><textarea required value={question} onChange={(e) => setQuestion(e.target.value)} style={{ ...field, minHeight: 100 }} placeholder="Ask a question about your sources" /><button disabled={busy || !docs.length} style={button}>{busy ? <LoaderCircle size={16} /> : <Send size={16} />} Ask</button></form>{error && <p role="alert">{error}</p>}{answer && <div style={{ marginTop: 24 }}><h3>Answer</h3><p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{answer.answer.content}</p><p style={{ color: '#777078' }}>{answer.insufficientEvidence ? 'Evidence could not be verified sufficiently.' : 'Evidence check completed.'}{answer.corrected ? ' Corrective retrieval was used.' : ''}</p><h3>Sources</h3>{answer.answer.citations.map((c: any) => <div key={c.id} style={{ ...box, marginBottom: 8 }}><strong>{c.documentChunk.document.name}</strong> · {c.verified ? 'Claim supported' : 'Support not verified'}<p>{c.claim}</p><blockquote>{c.documentChunk.content}</blockquote></div>)}</div>}</section>;
}

function SearchPanel({ path, docs }: { path: string; docs: Doc[] }) {
  const [query, setQuery] = useState(''); const [results, setResults] = useState<Passage[]>([]); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function search(e: FormEvent) { e.preventDefault(); setBusy(true); setError(''); try { const r = await apiRequest<{ results: Passage[] }>(`${path}/search`, { method: 'POST', body: JSON.stringify({ query, topK: 10 }) }); setResults(r.results); } catch (x) { setError((x as Error).message); } finally { setBusy(false); } }
  return <section style={box}><h2>Hybrid search explorer</h2><form onSubmit={(e) => void search(e)}><input value={query} onChange={(e) => setQuery(e.target.value)} required style={field} placeholder="Search by meaning or keywords" /><button disabled={busy || !docs.length} style={button}><Search size={16} /> Search</button></form>{error && <p role="alert">{error}</p>}{results.map((p) => <article key={p.id} style={{ borderTop: '1px solid #eee', padding: 16 }}><strong>{p.documentName ?? 'Source document'}{p.pageNumber ? ` · page ${p.pageNumber}` : ''}</strong><p>{p.content}</p><small>Hybrid retrieval score {p.score?.toFixed(4)}</small></article>)}</section>;
}

function Evaluations({ path, docs }: { path: string; docs: Doc[] }) {
  const [name, setName] = useState('Baseline evaluation'); const [question, setQuestion] = useState(''); const [expectedAnswer, setExpectedAnswer] = useState(''); const [datasetId, setDatasetId] = useState(''); const [datasets, setDatasets] = useState<any[]>([]); const [run, setRun] = useState<any>(); const [error, setError] = useState('');
  const load = () => apiRequest<{ datasets: any[] }>(`${path}/evaluations/datasets`).then((r) => setDatasets(r.datasets)).catch((e) => setError(e.message)); useEffect(() => { void load(); }, [path]);
  async function create(e: FormEvent) { e.preventDefault(); setError(''); try { const r = await apiRequest<any>(`${path}/evaluations/datasets`, { method: 'POST', body: JSON.stringify({ name, items: [{ question, expectedAnswer, expectedDocumentIds: [] }] }) }); setDatasetId(r.dataset.id); await load(); } catch (x) { setError((x as Error).message); } }
  async function execute() { if (!datasetId) return; setError(''); try { const r = await apiRequest<any>(`${path}/evaluations/datasets/${datasetId}/run`, { method: 'POST' }); setRun(r.run); await load(); } catch (x) { setError((x as Error).message); } }
  return <section style={box}><h2>Evaluation studio</h2><p>Build a small question set, run it against your documents, and inspect retrieval and citation metrics.</p>{!docs.length && <p>Index documents before running an evaluation.</p>}<form onSubmit={(e) => void create(e)}><label>Dataset name<input value={name} onChange={(e) => setName(e.target.value)} style={field} /></label><label>Evaluation question<textarea required value={question} onChange={(e) => setQuestion(e.target.value)} style={field} /></label><label>Reference answer (optional)<textarea value={expectedAnswer} onChange={(e) => setExpectedAnswer(e.target.value)} style={field} /></label><button disabled={!docs.length} style={button}>Save dataset</button></form>{datasets.length > 0 && <div style={{ marginTop: 20 }}><select value={datasetId || datasets[0].id} onChange={(e) => setDatasetId(e.target.value)} style={field}>{datasets.map((d) => <option key={d.id} value={d.id}>{d.name} · {d._count.items} questions</option>)}</select><button disabled={!docs.length} onClick={() => void execute()} style={button}>Run evaluation</button></div>}{error && <p role="alert">{error}</p>}{run && <pre style={{ whiteSpace: 'pre-wrap', background: '#fff5f7', padding: 16, borderRadius: 8 }}>{JSON.stringify(run.metrics, null, 2)}</pre>}</section>;
}

function ActivityPanel({ path }: { path: string }) { const [items, setItems] = useState<any[]>([]); useEffect(() => { apiRequest<{ activity: any[] }>(`${path}/activity`).then((r) => setItems(r.activity)).catch(() => setItems([])); }, [path]); return <section style={box}><h2>Workspace activity</h2>{items.length ? items.map((a) => <p key={a.id} style={{ borderTop: '1px solid #eee', paddingTop: 12 }}>{a.action.replaceAll('.', ' ')} · {new Date(a.createdAt).toLocaleString()}</p>) : <p>No activity has been recorded yet.</p>}</section>; }
function Members({ path }: { path: string }) { const [members, setMembers] = useState<any[]>([]); const [email, setEmail] = useState(''); const [error, setError] = useState(''); const load = () => apiRequest<{ members: any[] }>(`${path}/members`).then((r) => setMembers(r.members)).catch((e) => setError(e.message)); useEffect(() => { void load(); }, [path]); return <div>{error && <p>{error}</p>}{members.map((m) => <p key={m.user.id}>{m.user.displayName || m.user.email} · {m.role}</p>)}<form onSubmit={(e) => { e.preventDefault(); void apiRequest(`${path}/members`, { method: 'POST', body: JSON.stringify({ email }) }).then(() => { setEmail(''); void load(); }).catch((x) => setError(x.message)); }}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Existing user email" style={field} /><button style={button}>Add member</button></form></div>; }
