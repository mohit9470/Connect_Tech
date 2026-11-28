"use client";

import { useEffect } from "react";

export function TasteRuntime() {
  useEffect(() => {
    document.documentElement.classList.add("m-enter", "mo-js");
    const enterTimer = window.setTimeout(() => {
      document.documentElement.classList.add("m-enter-done");
    }, 700);
    const moTimer = window.setTimeout(() => {
      document.documentElement.classList.add("mo-safe");
    }, 2500);

    const scripts = [
      "/assets/system.js",
      "/assets/motion/motion.js",
      "/assets/layout/layout.js",
      "/assets/diagrams/mount.js",
      "/assets/moments/moments.js",
    ];

    const appended: HTMLScriptElement[] = [];

    // Load backgrounds.js first (classic script) if not already loaded
    if (!document.querySelector('script[src="/assets/backgrounds/backgrounds.js"]')) {
      const bg = document.createElement("script");
      bg.src = "/assets/backgrounds/backgrounds.js";
      bg.async = false;
      document.body.appendChild(bg);
      appended.push(bg);
    }

    for (const src of scripts) {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const s = document.createElement("script");
        s.type = "module";
        s.src = src;
        document.body.appendChild(s);
        appended.push(s);
      }
    }

    return () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(moTimer);
      for (const s of appended) {
        s.remove();
      }
    };
  }, []);

  return null;
}
