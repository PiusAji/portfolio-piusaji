"use client";

import { useEffect } from "react";

export default function MarsScrollController() {
  useEffect(() => {
    console.log("🔴 Mars surface scroll controller active");

    // Camera is controlled by scroll progress passed as prop from MultiScenePortfolio

    return () => {
      console.log("🧹 Mars surface scroll controller cleanup");
    };
  }, []);

  return null;
}
