import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function MotionEffects() {
  const haloRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    // 1. Lenis silky smooth scrolling synced with GSAP ScrollTrigger
    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // 2. GSAP ScrollTrigger editorial entrance & nutrition bar motion
    const ctx = gsap.context(() => {
      gsap.from('.hero-copy > *', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-media-frame', {
        scale: 0.94,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('.hero-media-img', {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-editorial',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.utils.toArray<HTMLElement>('.section-head, .recipes-header, .nutrition-top').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.science-media-card, .shop-visual, .recipe-photo-wrap').forEach((el) => {
        gsap.from(el, {
          y: 30,
          scale: 0.97,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      });

      gsap.from('.benefit-row', {
        x: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.benefits-list',
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('.stat-block', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.stats-strip',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from('.dv-fill', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.9,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.nutrition-table',
          start: 'top 84%',
          once: true,
        },
      });
    });

    // 3. Opposite-direction cursor parallax + delicate desktop cursor halo
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) {
      return () => {
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    }

    const parallaxNodes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-cursor-parallax]')
    ).map((el) => ({
      el,
      strength: Number(el.dataset.cursorParallax || '0'),
      xTo: gsap.quickTo(el, 'x', { duration: 0.75, ease: 'power3.out' }),
      yTo: gsap.quickTo(el, 'y', { duration: 0.75, ease: 'power3.out' }),
    }));

    const halo = haloRef.current;
    const haloX = halo ? gsap.quickTo(halo, 'x', { duration: 0.28, ease: 'power3.out' }) : null;
    const haloY = halo ? gsap.quickTo(halo, 'y', { duration: 0.28, ease: 'power3.out' }) : null;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      for (const node of parallaxNodes) {
        node.xTo(nx * node.strength);
        node.yTo(ny * (node.strength * 0.6));
      }

      if (halo && haloX && haloY) {
        if (!halo.classList.contains('is-visible')) halo.classList.add('is-visible');
        haloX(e.clientX);
        haloY(e.clientY);
      }
    };

    const onPointerOver = (e: PointerEvent) => {
      if (!halo) return;
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, input, [role="tab"], [role="radio"]');
      halo.classList.toggle('is-active', Boolean(interactive));
    };

    const onPointerLeave = () => {
      if (halo) halo.classList.remove('is-visible', 'is-active');
      for (const node of parallaxNodes) {
        node.xTo(0);
        node.yTo(0);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <div ref={haloRef} className="cursor-halo" aria-hidden="true" />;
}
