"use client";

import { useEffect } from "react";

export function TasteRuntime() {
  useEffect(() => {
    const root = document.documentElement;
    // These completion classes survive client-side route changes. Clear them before
    // the landing page mounts again so the new entrance and moments can run normally.
    root.classList.remove("m-enter-done", "mo-safe");
    root.classList.add("m-enter", "mo-js");
    const enterTimer = window.setTimeout(() => {
      root.classList.add("m-enter-done");
    }, 700);
    const moTimer = window.setTimeout(() => {
      root.classList.add("mo-safe");
    }, 2500);

    const scripts = [
      "/assets/system.js",
      "/assets/motion/motion.js",
      "/assets/layout/layout.js",
      "/assets/diagrams/mount.js",
      "/assets/moments/moments.js",
    ];

    // Load backgrounds.js first (classic script) if not already loaded
    if (!document.querySelector('script[src="/assets/backgrounds/backgrounds.js"]')) {
      const bg = document.createElement("script");
      bg.src = "/assets/backgrounds/backgrounds.js";
      bg.async = false;
      document.body.appendChild(bg);
    }

    for (const src of scripts) {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const s = document.createElement("script");
        s.type = "module";
        s.src = src;
        document.body.appendChild(s);
      }
    }

    return () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(moTimer);
    };
  }, []);

  return null;
}
