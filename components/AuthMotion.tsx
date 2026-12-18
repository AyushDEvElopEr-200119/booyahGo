"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/**
 * Motion for the auth pages: video intro zoom + pointer parallax, headline word
 * reveal, staggered form entrance. Nothing runs for reduced motion (the CSS only
 * hides animated elements under prefers-reduced-motion: no-preference).
 */
export default function AuthMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ease = "power3.out";

      // Video: slow zoom-out on load (the footage itself provides the movement)
      gsap.fromTo(".au-photo-img", { scale: 1.18 }, { scale: 1.04, duration: 2.6, ease: "power2.out" });

      // Story side
      const story = gsap.timeline({ defaults: { ease }, delay: .2 });
      story
        .to(".au-pill", { autoAlpha: 1, y: 0, duration: .6 })
        .fromTo(".au-title .au-w > span", { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 1.1, stagger: .07, ease: "expo.out" }, "-=.3")
        .to(".au-lead", { autoAlpha: 1, y: 0, duration: .8 }, "-=.75")
        .to(".au-points li", { autoAlpha: 1, y: 0, duration: .6, stagger: .1 }, "-=.55");

      // Form side
      gsap.timeline({ defaults: { ease }, delay: .35 })
        .to(".au-top", { autoAlpha: 1, y: 0, duration: .6 })
        .to(".au .auth-form > *", { autoAlpha: 1, y: 0, duration: .7, stagger: .06 }, "-=.3")
        .to(".au .auth-legal", { autoAlpha: 1, y: 0, duration: .6 }, "-=.3");

      // Pointer parallax on the photo
      const panel = root.current?.querySelector<HTMLElement>(".au-photo");
      if (panel && window.matchMedia("(pointer: fine)").matches) {
        const x = gsap.quickTo(".au-photo-img", "x", { duration: 1.2, ease: "power3" });
        const y = gsap.quickTo(".au-photo-img", "y", { duration: 1.2, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = panel.getBoundingClientRect();
          x(((e.clientX - r.left) / r.width - .5) * -24);
          y(((e.clientY - r.top) / r.height - .5) * -24);
        };
        const leave = () => { x(0); y(0); };
        panel.addEventListener("pointermove", move);
        panel.addEventListener("pointerleave", leave);
        return () => { panel.removeEventListener("pointermove", move); panel.removeEventListener("pointerleave", leave); };
      }
    });

    // Reduced motion: hold the video on its poster frame instead of looping
    mm.add("(prefers-reduced-motion: reduce)", () => {
      const video = root.current?.querySelector<HTMLVideoElement>(".au-video");
      if (!video) return;
      video.removeAttribute("autoplay");
      video.pause();
      return () => { video.play().catch(() => {}); };
    });
  }, { scope: root });

  return <div className="au" ref={root}>{children}</div>;
}
