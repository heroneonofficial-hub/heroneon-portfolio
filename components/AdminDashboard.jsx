"use client";

import { useEffect, useState } from 'react';
import { supabase, SKIN_BUCKET } from '@/lib/supabase';
import { Upload, LogOut, Trash2, Pencil, X, Image as ImageIcon, RefreshCw } from 'lucide-react';

const emptyForm = { name: '', description: '', category: 'Other', downloadable: true };

export default function AdminDashboard() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) { setChecking(false); return; }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setChecking(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session) loadItems(); }, [session]);

  async function loadItems() {
    if (!supabase) return;
    setError('');
    const { data, error: fetchError } = await supabase.from('skins').select('*').order('created_at', { ascending: false });
    if (fetchError) setError(fetchError.message);
    else setItems(data || []);
  }

  async function signIn(event) {
    event.preventDefault(); setBusy(true); setLoginError('');
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) setLoginError(authError.message);
    setBusy(false);
  }

  async function signOut() { await supabase.auth.signOut(); setSession(null); }

  function resetForm() { setForm(emptyForm); setFile(null); setEditing(null); const picker = document.getElementById('skin-png'); if (picker) picker.value = ''; }

  async function saveSkin(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      let imagePath = editing?.image_path;
      if (!editing && !file) throw new Error('Choose a Minecraft skin PNG first.');
      if (file) {
        if (file.type !== 'image/png') throw new Error('Please upload a PNG image.');
        if (file.size > 5 * 1024 * 1024) throw new Error('The PNG must be 5 MB or smaller.');
        imagePath = `${crypto.randomUUID()}.png`;
        const { error: uploadError } = await supabase.storage.from(SKIN_BUCKET).upload(imagePath, file, { contentType: 'image/png', upsert: false });
        if (uploadError) throw uploadError;
      }
      const record = { name: form.name.trim(), description: form.description.trim(), category: form.category.trim() || 'Other', image_path: imagePath, published: true, downloadable: form.downloadable };
      if (!record.name) throw new Error('Enter a name for this skin.');
      const result = editing
        ? await supabase.from('skins').update(record).eq('id', editing.id)
        : await supabase.from('skins').insert(record);
      if (result.error) {
        if (file && imagePath) await supabase.storage.from(SKIN_BUCKET).remove([imagePath]);
        throw result.error;
      }
      if (editing && file && editing.image_path) await supabase.storage.from(SKIN_BUCKET).remove([editing.image_path]);
      setNotice(editing ? 'Skin updated successfully.' : 'Skin published to your gallery.');
      resetForm(); await loadItems();
    } catch (err) { setError(err.message || 'Something went wrong.'); }
    finally { setBusy(false); }
  }

  function startEdit(item) { setEditing(item); setForm({ name: item.name, description: item.description || '', category: item.category || 'Other', downloadable: item.downloadable !== false }); setFile(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  async function deleteSkin(item) {
    if (!window.confirm(`Delete “${item.name}”? This cannot be undone.`)) return;
    setBusy(true); setError(''); setNotice('');
    const { error: rowError } = await supabase.from('skins').delete().eq('id', item.id);
    if (rowError) setError(rowError.message);
    else {
      const { error: fileError } = await supabase.storage.from(SKIN_BUCKET).remove([item.image_path]);
      if (fileError) setError(`Skin record deleted, but image cleanup failed: ${fileError.message}`);
      else setNotice('Skin deleted.');
      await loadItems();
    }
    setBusy(false);
  }

  if (!supabase) return <main className="admin-shell"><section className="admin-card"><h1>Supabase not configured</h1><p>Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to Vercel, then redeploy.</p></section></main>;
  if (checking) return <main className="admin-shell"><section className="admin-card"><p>Checking your admin session…</p></section></main>;
  if (!session) return <main className="admin-shell"><form className="admin-card admin-login" onSubmit={signIn}><span className="eyebrow">PRIVATE ACCESS</span><h1>SKIN VAULT <em>ADMIN</em></h1><p>Sign in to manage your Minecraft skin collection.</p><label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" required /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /></label>{loginError && <p className="admin-error">{loginError}</p>}<button className="button button-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button><a className="admin-back" href="/skins">← Back to Skin Vault</a></form></main>;

  return <main className="admin-shell"><div className="admin-wrap"><header className="admin-header"><div><span className="eyebrow">HERONEON CONTROL ROOM</span><h1>SKIN VAULT <em>ADMIN</em></h1><p>Upload and manage the skins shown in your public gallery.</p></div><button className="button button-ghost" onClick={signOut}><LogOut size={16}/> Sign out</button></header>
    <section className="admin-card"><div className="admin-section-title"><div><span className="eyebrow">COLLECTION MANAGER</span><h2>{editing ? 'Edit skin' : 'Add a new skin'}</h2></div></div><form className="admin-form" onSubmit={saveSkin}><label>Skin name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sapphire Knight" maxLength={80} required /></label><label>Description <span>(optional)</span><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="A short description of this skin…" rows={3} maxLength={500}/></label><label>Category<input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Fantasy, PvP, Casual…" maxLength={40}/></label><label className="admin-file-label"><ImageIcon size={18}/><span>{file ? file.name : editing ? 'Choose a replacement PNG (optional)' : 'Choose Minecraft skin PNG'}</span><input id="skin-png" type="file" accept="image/png,.png" onChange={e => setFile(e.target.files?.[0] || null)} /></label><p className="admin-help">PNG only · Maximum 5 MB · Recommended Minecraft skin size: 64×64 or 64×32</p><label className="admin-download-toggle"><input type="checkbox" checked={form.downloadable} onChange={e => setForm({ ...form, downloadable: e.target.checked })} /><span><strong>Allow PNG downloads</strong><small>When checked, visitors can download this skin. Turn it off for commissioned skins that should only be previewed.</small></span></label><div className="admin-actions"><button className="button button-primary" disabled={busy}><Upload size={16}/>{busy ? 'Saving…' : editing ? 'Save changes' : 'Publish skin'}</button>{editing && <button type="button" className="button button-ghost" onClick={resetForm}><X size={16}/> Cancel edit</button>}</div></form>{notice && <p className="admin-success">{notice}</p>}{error && <p className="admin-error">{error}</p>}</section>
    <section className="admin-card admin-list-card"><div className="admin-section-title"><div><span className="eyebrow">YOUR COLLECTION</span><h2>{items.length} {items.length === 1 ? 'skin' : 'skins'}</h2></div><button className="button button-ghost" onClick={loadItems}><RefreshCw size={15}/> Refresh</button></div>{items.length ? <div className="admin-skin-list">{items.map(item => { const { data } = supabase.storage.from(SKIN_BUCKET).getPublicUrl(item.image_path); return <article className="admin-skin-row" key={item.id}><img src={data.publicUrl} alt=""/><div className="admin-skin-meta"><strong>{item.name}</strong><span>{item.category || 'Other'} · {item.published ? 'Published' : 'Draft'} · {item.downloadable === false ? 'Downloads off' : 'Downloads on'}</span></div><button className="admin-icon-button" onClick={() => startEdit(item)} aria-label={`Edit ${item.name}`}><Pencil size={17}/></button><button className="admin-icon-button danger" onClick={() => deleteSkin(item)} aria-label={`Delete ${item.name}`} disabled={busy}><Trash2 size={17}/></button></article>; })}</div> : <p className="admin-empty">No skins yet. Upload your first PNG above.</p>}</section><a className="admin-back" href="/skins">← View public gallery</a></div></main>;
}
