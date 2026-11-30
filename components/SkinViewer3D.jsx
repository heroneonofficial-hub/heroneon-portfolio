"use client";

import { useEffect, useRef, useState } from "react";

export default function SkinViewer3D({ skin, className = "", interactive = true, width = 420, height = 520 }) {
  const canvasRef = useRef(null);
  const viewerRef = useRef(null);
  const hostRef = useRef(null);
  const [error, setError] = useState(false);
  const [inView, setInView] = useState(interactive);

  // Only create card previews while they are near the viewport. This avoids
  // creating dozens of WebGL contexts for a large skin collection.
  useEffect(() => {
    if (interactive || !hostRef.current || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    }, { rootMargin: "180px" });
    observer.observe(hostRef.current);
    return () => observer.disconnect();
  }, [interactive]);

  useEffect(() => {
    if (!inView) return;
    let active = true;
    let viewer;

    async function createViewer() {
      try {
        const skinview3d = await import("skinview3d");
        if (!active || !canvasRef.current) return;
        viewer = new skinview3d.SkinViewer({
          canvas: canvasRef.current,
          width,
          height,
          skin: skin.image
        });
        viewer.controls.enableRotate = interactive;
        viewer.controls.enableZoom = interactive;
        viewer.controls.enablePan = false;
        if (interactive) {
          viewer.animation = new skinview3d.IdleAnimation();
        } else {
          // Static three-quarter pose for the gallery card.
          viewer.playerObject.rotation.y = -0.38;
          viewer.zoom = 0.88;
        }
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
  }, [skin.image, interactive, width, height, inView]);

  return (
    <div ref={hostRef} className={`skin-viewer-canvas ${className}`}>
      {inView && <canvas ref={canvasRef} aria-label={`${interactive ? "Interactive 3D" : "3D"} preview of ${skin.name}`} />}
      {error && <p className="skin-viewer-error">The 3D preview couldn't load. Please check the skin PNG.</p>}
    </div>
  );
}
