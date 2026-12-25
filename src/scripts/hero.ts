import gsap from "gsap";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduced) {
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

  tl.from("[data-hero-eyebrow]", {
    y: 16,
    opacity: 0,
    duration: 0.6,
    delay: 0.15,
    clearProps: "transform",
  })
    .from(
      "[data-hero-line]",
      {
        yPercent: 110,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        clearProps: "transform",
      },
      "-=0.35"
    )
    .from(
      "[data-hero-role]",
      {
        y: 18,
        opacity: 0,
        duration: 0.65,
        clearProps: "transform",
      },
      "-=0.45"
    )
    .from(
      "[data-hero-meta]",
      {
        y: 14,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        clearProps: "transform",
      },
      "-=0.35"
    )
    .from(
      "[data-hero-portrait]",
      {
        opacity: 0,
        scale: 0.96,
        duration: 0.8,
        clearProps: "transform",
      },
      0.2
    );
}