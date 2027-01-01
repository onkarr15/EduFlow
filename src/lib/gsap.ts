"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let isRegistered = false;

/**
 * Registers GSAP plugins once on the client.
 * Prepared for landing-page hero choreography and scroll-linked timelines.
 */
export function registerGsapPlugins() {
  if (typeof window === "undefined" || isRegistered) return gsap;
  gsap.registerPlugin(ScrollTrigger);
  isRegistered = true;
  return gsap;
}

/**
 * Checks whether the user prefers reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap, ScrollTrigger };
