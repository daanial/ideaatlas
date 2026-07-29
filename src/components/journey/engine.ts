import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type StopMeta = { id: string; title: string };
export type Frame = { id: string; src: string; alt: string };

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function initJourney(opts: {
  stops: StopMeta[];
  frames: Frame[];
  accent: string;
}) {
  const { stops, frames, accent } = opts;
  const reduced = reducedMotion();
  gsap.registerPlugin(ScrollTrigger);

  const sections = Array.from(
    document.querySelectorAll<HTMLElement>(".journey-stop"),
  );
  const textEls = sections.map((s) =>
    s.querySelector<HTMLElement>("[data-stop-text]"),
  );
  const path = document.querySelector<SVGPathElement>("[data-thread-path]");
  const nodes = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-thread-node]"),
  );
  const dots = Array.from(
    document.querySelectorAll<HTMLElement>("[data-thread-dot]"),
  );
  const stageImgs = Array.from(
    document.querySelectorAll<HTMLImageElement>("[data-stage-img]"),
  );
  const stage = document.querySelector<HTMLElement>(".journey-stage");
  const stopsRoot = document.querySelector<HTMLElement>(".journey-stops");

  let active = 0;

  const setStageVisible = (on: boolean) => {
    if (!stage) return;
    stage.classList.toggle("is-visible", on);
  };

  const setActive = (index: number, opts: { syncHash?: boolean } = {}) => {
    const { syncHash = true } = opts;
    active = index;
    const id = stops[index]?.id;
    if (syncHash && id && location.hash !== `#${id}`) {
      history.replaceState(null, "", `#${id}`);
    }
    nodes.forEach((btn, i) => {
      const on = i === index;
      if (on) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
      const dot = dots[i];
      if (dot) {
        dot.style.backgroundColor = on ? accent : "transparent";
        dot.style.transform = on ? "scale(1.25)" : "scale(1)";
      }
    });
    stageImgs.forEach((img, i) => {
      img.style.opacity = i === index ? "1" : "0";
      img.style.transition = reduced ? "none" : "opacity 250ms ease";
    });
    const nextImg = sections[index + 1]?.querySelector("img");
    if (nextImg?.src) {
      const link = document.createElement("link");
      link.rel = "preload";
      link.as = "image";
      link.href = nextImg.src;
      document.head.appendChild(link);
      setTimeout(() => link.remove(), 2500);
    }
  };

  const jump = (index: number) => {
    const id = stops[index]?.id;
    if (!id) return;
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    setActive(index);
    setStageVisible(true);
  };

  nodes.forEach((btn, i) => {
    btn.addEventListener("click", () => jump(i));
  });

  const onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    let next = active;
    if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      next = Math.min(stops.length - 1, active + 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      next = Math.max(0, active - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      next = 0;
    } else if (e.key === "Escape") {
      location.href = "/";
      return;
    } else return;
    jump(next);
  };
  window.addEventListener("keydown", onKey);

  if (reduced) {
    textEls.forEach((el) => {
      if (el) {
        el.style.opacity = "1";
        el.style.transform = "none";
      }
    });
    if (path) path.style.strokeDashoffset = "0";
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!hit) return;
        const idx = sections.indexOf(hit.target as HTMLElement);
        if (idx >= 0) setActive(idx);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    sections.forEach((s) => io.observe(s));
    if (stopsRoot) {
      const stageIo = new IntersectionObserver(
        ([entry]) => setStageVisible(Boolean(entry?.isIntersecting)),
        { rootMargin: "-55% 0px -20% 0px", threshold: 0 },
      );
      stageIo.observe(stopsRoot);
    }
    setActive(0, { syncHash: false });
  } else {
    textEls.forEach((el, i) => {
      if (el) gsap.set(el, { opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : 12 });
    });
    if (path) {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: stopsRoot ?? document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.4,
        },
      });
    }
    if (stopsRoot && stage) {
      ScrollTrigger.create({
        trigger: stopsRoot,
        start: "top 45%",
        end: "bottom top",
        onToggle: (self) => setStageVisible(self.isActive),
      });
      requestAnimationFrame(() => {
        const rect = stopsRoot.getBoundingClientRect();
        setStageVisible(rect.top < window.innerHeight * 0.45 && rect.bottom > 80);
      });
    }
    sections.forEach((section, index) => {
      ScrollTrigger.create({
        trigger: section,
        start: "top center",
        end: "bottom center",
        onEnter: () => {
          setActive(index);
          const el = textEls[index];
          if (el)
            gsap.to(el, {
              opacity: 1,
              y: 0,
              duration: 0.4,
              ease: "power2.out",
            });
        },
        onEnterBack: () => {
          setActive(index);
          const el = textEls[index];
          if (el)
            gsap.to(el, {
              opacity: 1,
              y: 0,
              duration: 0.4,
              ease: "power2.out",
            });
        },
      });
    });
  }

  const hash = location.hash.slice(1);
  if (hash) {
    const idx = stops.findIndex((s) => s.id === hash);
    if (idx >= 0) {
      document.getElementById(hash)?.scrollIntoView();
      setActive(idx);
      setStageVisible(true);
      ScrollTrigger.refresh();
    }
  } else {
    setActive(0, { syncHash: false });
    if (stopsRoot) {
      const rect = stopsRoot.getBoundingClientRect();
      setStageVisible(rect.top < window.innerHeight * 0.45 && rect.bottom > 80);
    }
  }
}
