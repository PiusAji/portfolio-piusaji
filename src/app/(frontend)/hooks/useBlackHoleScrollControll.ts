import { SceneType } from "@/app/(frontend)/types/scenes.types";
import { useEffect } from "react";
import * as THREE from "three";

export const useBlackHoleScrollControl = (currentScene: SceneType) => {
  useEffect(() => {
    if (currentScene !== "blackhole") return;

    const upVectorCache = new THREE.Vector3(0, 1, 0);
    const rotationAxisCache = new THREE.Vector3(0, 0, 1);
    let lastScroll = -1;
    let checkInterval: NodeJS.Timeout | null = null;
    let found = false;

    (window as any).__scroll_control_active = true;

    const resetCamera = (obs: any, dist: number, prog: number) => {
      const tilt = 0.2 - 0.2 * prog;
      const y = dist * Math.sin(tilt);
      const z = dist * Math.cos(tilt);
      obs.position.set(0, y, z);
      obs.r = dist;
      obs.distance = dist;
      obs.direction.set(0, 0, -1);
      upVectorCache.set(0, 1, 0);
      upVectorCache.applyAxisAngle(rotationAxisCache, tilt);
      obs.up.copy(upVectorCache);
      obs.moving = false;
      obs.angularVelocity = 0;
      obs.velocity.set(0, 0, 0);
      obs.theta = 0;
      obs.lookAt(0, 0, 0);
    };

    const handleScroll = () => {
      const obs = (window as any).__blackhole_observer;
      if (!obs || !found) return;
      const maxScroll = 8000 - window.innerHeight;
      const prog =
        Math.min(Math.max(window.scrollY / maxScroll, 0), 0.35) / 0.35;
      if (Math.abs(prog - lastScroll) < 0.001) return;
      lastScroll = prog;
      const dist = 8 - 5.5 * prog;
      const tilt = 0.2 - 0.2 * prog;
      obs.position.set(0, dist * Math.sin(tilt), dist * Math.cos(tilt));
      obs.r = dist;
      obs.distance = dist;
      upVectorCache.set(0, 1, 0);
      upVectorCache.applyAxisAngle(rotationAxisCache, tilt);
      obs.up.copy(upVectorCache);
      obs.moving = false;
      obs.angularVelocity = 0;
      obs.velocity.set(0, 0, 0);
      obs.lookAt(0, 0, 0);
    };

    let att = 0;
    checkInterval = setInterval(() => {
      att++;
      const obs = (window as any).__blackhole_observer;
      if (obs?.position) {
        clearInterval(checkInterval!);
        found = true;
        const prog =
          Math.min(
            Math.max(window.scrollY / (8000 - window.innerHeight), 0),
            0.35
          ) / 0.35;
        resetCamera(obs, 8 - 5.5 * prog, prog);
        lastScroll = prog;
      } else if (att > 100) {
        clearInterval(checkInterval!);
      }
    }, 50);

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (checkInterval) clearInterval(checkInterval);
      (window as any).__scroll_control_active = false;
    };
  }, [currentScene]);
};
