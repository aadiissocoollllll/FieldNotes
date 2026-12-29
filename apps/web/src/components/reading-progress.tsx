"use client";

import { useEffect, useState } from "react";

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const article = document.querySelector(".public-article");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const height = Math.max(article.scrollHeight - window.innerHeight, 1);
      const passed = Math.min(Math.max(-rect.top, 0), height);
      setProgress((passed / height) * 100);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return <div className="reading-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>;
}
