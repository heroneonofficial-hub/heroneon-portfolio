"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, ArrowLeft, ArrowRight, Search, X, Rotate3D, Shirt } from "lucide-react";
import SkinViewer3D from "@/components/SkinViewer3D";
import { supabase, SKIN_BUCKET } from "@/lib/supabase";

export default function SkinGallery() {
  const [skins, setSkins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let alive = true;
    async function loadSkins() {
      if (!supabase) { setLoadError("The skin gallery is being configured. Please check back soon."); setLoading(false); return; }
      const { data, error } = await supabase.from("skins").select("id,name,description,category,image_path,created_at,downloadable").eq("published", true).order("created_at", { ascending: false });
      if (!alive) return;
      if (error) setLoadError("The skin collection couldn't be loaded. Please try again later.");
      else {
        setSkins((data || []).map(skin => {
          const { data: publicData } = supabase.storage.from(SKIN_BUCKET).getPublicUrl(skin.image_path);
          return { ...skin, image: publicData.publicUrl };
        }));
      }
      setLoading(false);
    }
    loadSkins();
    return () => { alive = false; };
  }, []);

  const filtered = useMemo(() => skins.filter((skin) =>
    `${skin.name} ${skin.description || ""} ${skin.category || ""}`.toLowerCase().includes(query.toLowerCase())
  ), [skins, query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  function updateQuery(value) { setQuery(value); setPage(1); }

  return (
    <main className="skins-page">
      <section className="skins-hero section-wrap">
        <div className="eyebrow"><span className="status-dot" /> THE HERONEON COLLECTION</div>
        <h1>SKIN <em>VAULT</em><span className="title-dot">.</span></h1>
        <p>Explore the Minecraft skins I've created. Pick one to inspect it in 3D and download its original PNG.</p>
        <div className="skins-hero-meta"><span><Shirt size={15} /> {skins.length} SKINS</span><span><Rotate3D size={15} /> INTERACTIVE 3D PREVIEWS</span></div>
      </section>

      <section className="skin-gallery-section section-wrap">
        <div className="skin-toolbar">
          <div className="skin-search"><Search size={18} /><input value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="Search skins by name..." aria-label="Search skins by name" /></div>
          <label className="skin-page-size">Show <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}><option value={20}>20</option><option value={50}>50</option><option value={100}>100</option></select> per page</label>
        </div>

        {loading ? <div className="skins-empty"><span className="eyebrow">LOADING COLLECTION</span><h2>Opening the vault…</h2></div> : loadError ? <div className="skins-empty"><span className="eyebrow">TEMPORARILY UNAVAILABLE</span><h2>Couldn't load the vault.</h2><p>{loadError}</p></div> : visible.length > 0 ? (
          <>
            <div className="skin-grid">
              {visible.map((skin) => (
                <button className="skin-card" key={skin.id} onClick={() => setSelected(skin)}>
                  <div className="skin-card-art"><SkinViewer3D skin={skin} className="skin-card-3d" interactive={false} width={260} height={220} /><span className="skin-card-open"><Rotate3D size={15} /> VIEW 3D</span></div>
                  <div className="skin-card-info"><span>{skin.category || "MINECRAFT SKIN"}</span><h2>{skin.name}</h2></div>
                </button>
              ))}
            </div>
            <div className="skin-pagination"><span>Showing {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}</span><div><button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label="Previous page"><ArrowLeft size={17} /></button><b>{page} / {totalPages}</b><button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} aria-label="Next page"><ArrowRight size={17} /></button></div></div>
          </>
        ) : (
          <div className="skins-empty"><div className="skins-empty-icon"><Shirt size={30} /></div><span className="eyebrow">{query ? "NO MATCHES FOUND" : "YOUR COLLECTION STARTS HERE"}</span><h2>{query ? "No skins found." : "The vault is waiting."}</h2><p>{query ? "Try another skin name or clear your search." : "No Minecraft skins have been published yet. Sign in to the admin dashboard to upload your first skin."}</p>{query && <button className="button button-ghost" onClick={() => updateQuery("")}>Clear search</button>}</div>
        )}
      </section>

      {selected && <div className="skin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        <section className="skin-modal" role="dialog" aria-modal="true" aria-labelledby="skin-modal-title">
          <button className="skin-modal-close" onClick={() => setSelected(null)} aria-label="Close preview"><X size={20} /></button>
          <div className="skin-modal-preview"><SkinViewer3D skin={selected} /></div>
          <div className="skin-modal-details"><span className="eyebrow orange">{selected.category || "MINECRAFT SKIN"}</span><h2 id="skin-modal-title">{selected.name}</h2><p>{selected.description || "A Minecraft skin from the Heroneon collection."}</p><div className="skin-modal-hint"><Rotate3D size={16} /> Drag to rotate · Scroll to zoom</div>{selected.downloadable !== false ? <a className="button button-primary" href={selected.image} download><ArrowDownToLine size={17} /> Download PNG</a> : <p className="skin-download-disabled">Download unavailable for this commissioned skin.</p>}</div>
        </section>
      </div>}
    </main>
  );
}
