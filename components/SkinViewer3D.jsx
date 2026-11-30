"use client";

import { useEffect, useRef, useState } from "react";

export default function SkinViewer3D({ skin, className = "" }) {
  const canvasRef = useRef(null);
  const viewerRef = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let viewer;

    async function createViewer() {
      try {
        const skinview3d = await import("skinview3d");
        if (!active || !canvasRef.current) return;
        viewer = new skinview3d.SkinViewer({
          canvas: canvasRef.current,
          width: 420,
          height: 520,
          skin: skin.image
        });
        viewer.controls.enableRotate = true;
        viewer.controls.enableZoom = true;
        viewer.controls.enablePan = false;
        viewer.animation = new skinview3d.IdleAnimation();
        viewerRef.current = viewer;
      } catch (err) {
        console.error("Could not load Minecraft skin preview:", err);
        if (active) setError(true);
      }
    }

    createViewer();
    return () => {
      active = false;
      if (viewer) viewer.dispose();
      viewerRef.current = null;
    };
  }, [skin.image]);

  return (
    <div className={`skin-viewer-canvas ${className}`}>
      <canvas ref={canvasRef} aria-label={`Interactive 3D preview of ${skin.name}`} />
      {error && <p className="skin-viewer-error">The 3D preview couldn't load. Please check the skin PNG.</p>}
    </div>
  );
}
