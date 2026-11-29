import { groupThousands, parseFigure } from './count';

/** What the page asks of the motion layer once GSAP has loaded. */
export interface Motion {
  /** Rows leave, `change` swaps the list, the new rows come in. */
  swapSkills(change: () => void, afterRender: (done: () => void) => void): void;
  /** Bring in the achievements that a job's "see all" just added. */
  revealBullets(list: Element | null, from: number): void;
  /** Finish every running reveal now, so Angular can swap the language under it. */
  settle(): void;
  refresh(): void;
  destroy(): void;
}

interface Finishable {
  progress(value: number): unknown;
}

const EASE = 'expo.out';
const DESKTOP = '(min-width: 901px)';

export async function startMotion(root: HTMLElement): Promise<Motion> {
  const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('gsap/SplitText'),
  ]);
  gsap.registerPlugin(ScrollTrigger, SplitText);
  await document.fonts?.ready;

  const html = document.documentElement;
  const q = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
  const one = (selector: string) => root.querySelector<HTMLElement>(selector);
  const running = new Set<Finishable>();

  /**
   * Line-by-line rise for a heading Angular owns. SplitText rewrites innerHTML, which would cut
   * Angular's binding, so the split happens on a throwaway copy laid over the real text.
   */
  function revealLines(el: HTMLElement, delay = 0) {
    const ghost = document.createElement('span');
    ghost.className = 'ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = el.textContent ?? '';
    el.classList.add('ghosting');
    el.append(ghost);
    gsap.set(el, { autoAlpha: 1 });
    const split = SplitText.create(ghost, { type: 'lines', mask: 'lines', aria: 'none' });
    const tween = gsap.from(split.lines, {
      yPercent: 110,
      duration: 1.1,
      ease: EASE,
      stagger: 0.09,
      delay,
      onComplete: () => {
        split.revert();
        ghost.remove();
        el.classList.remove('ghosting');
        running.delete(tween);
      },
    });
    running.add(tween);
    return tween;
  }

  /** Count a figure up from zero, writing into Angular's own text node so bindings survive. */
  const originals = new WeakMap<Text, { shown: string; value: string }>();
  function textOf(el: HTMLElement): Text | null {
    return Array.from(el.childNodes).find((n): n is Text => n.nodeType === Node.TEXT_NODE) ?? null;
  }
  function zero(el: HTMLElement) {
    const node = textOf(el);
    const figure = node && parseFigure(node.nodeValue ?? '');
    if (!node || !figure) return;
    const shown = figure.prefix + '0' + figure.suffix;
    originals.set(node, { shown, value: node.nodeValue ?? '' });
    node.nodeValue = shown;
  }
  function countUp(el: HTMLElement, duration: number) {
    const node = textOf(el);
    if (!node) return gsap.timeline();
    const saved = originals.get(node);
    // If Angular rewrote the node (language switch) since it was zeroed, its text is the truth.
    const value = saved && node.nodeValue === saved.shown ? saved.value : (node.nodeValue ?? '');
    const figure = parseFigure(value);
    if (!figure) return gsap.timeline();
    const counter = { n: 0 };
    const tween = gsap.to(counter, {
      n: figure.value,
      duration,
      ease: 'power3.out',
      onUpdate: () => {
        node.nodeValue = figure.prefix + groupThousands(counter.n) + figure.suffix;
      },
      onComplete: () => {
        node.nodeValue = value;
        running.delete(tween);
      },
    });
    running.add(tween);
    return tween;
  }

  const mm = gsap.matchMedia();
  const ctx = gsap.context(() => {
    // Intro: the sheet is drafted, rule first, then the title rises line by line.
    const nav = one('.nav');
    const heroParts = q('.hero-text > *');
    const portrait = one('.hero .portrait');
    const h1 = one('.hero h1');
    gsap.set([nav, ...heroParts, portrait], { autoAlpha: 0 });
    html.classList.remove('motion');

    const intro = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => running.delete(intro) });
    running.add(intro);
    intro
      .fromTo(nav, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0)
      .fromTo('.hero .available', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.15)
      .fromTo(
        '.hero-text .rule',
        { autoAlpha: 1, scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 1.3 },
        0.2,
      )
      .fromTo(
        portrait,
        { autoAlpha: 1, clipPath: 'inset(100% -12px -12px -12px)' },
        { clipPath: 'inset(-12px -12px -12px -12px)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' },
        0.25,
      )
      .fromTo(
        '.hero .lead, .hero .actions',
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 },
        0.75,
      );
    if (h1) intro.add(revealLines(h1), 0.35);

    // Reading progress along the nav's bottom keyline.
    gsap.to('.nav .progress', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });

    // The 500 000 figure counts up while its dimension line is drawn.
    const fig = one('.fig-value');
    if (fig) {
      zero(fig);
      gsap.set('.figure-strip .dim', { scaleX: 0 });
      ScrollTrigger.create({
        trigger: '.figure-strip',
        start: 'top 85%',
        once: true,
        onEnter: () => {
          countUp(fig, 2.4);
          gsap.to('.figure-strip .dim', { scaleX: 1, duration: 2.4, ease: 'power3.out' });
        },
      });
    }

    // Section titles rise when they arrive; the lead beside them follows.
    for (const head of q('.sheet .head')) {
      const h2 = head.querySelector<HTMLElement>('h2');
      const lead = head.querySelector<HTMLElement>('p');
      gsap.set([h2, lead], { autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: head,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          if (h2) revealLines(h2);
          gsap.fromTo(lead, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.2, ease: EASE });
        },
      });
    }

    // Rows of the registers come in as they are reached.
    const rows = [
      '#experiencia .register-head',
      '#experiencia .job',
      '#habilidades .filters',
      '#habilidades .skills',
      '#habilidades .also',
      '#habilidades .extras > div',
      '#formacion li',
      '#formacion .aside',
      '#contacto .cell',
    ];
    const batchTargets = q(rows.join(','));
    gsap.set(batchTargets, { autoAlpha: 0 });
    ScrollTrigger.batch(batchTargets, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) =>
        gsap.fromTo(batch, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: EASE }),
    });

    // Measures under the drawing count up together.
    const measures = q('#conecta-t .measure');
    const measureNums = q('#conecta-t .measure .num');
    measureNums.forEach(zero);
    gsap.set(measures, { autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: '#conecta-t .measures',
      start: 'top 90%',
      once: true,
      onEnter: () => {
        gsap.fromTo(measures, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: EASE });
        measureNums.forEach((n, i) => countUp(n, 1.6 + i * 0.15));
      },
    });
  }, root);

  // The CONECTA-T flow is drawn left to right (top to bottom on narrow screens),
  // then a packet runs along each wire while the drawing is on screen.
  mm.add({ desktop: DESKTOP, narrow: '(max-width: 900px)' }, (context) => {
    const desktop = Boolean(context.conditions?.['desktop']);
    const axis = desktop ? 'scaleX' : 'scaleY';
    const flow = one('#conecta-t .flow');
    if (!flow) return;
    const parts = Array.from(flow.children) as HTMLElement[];
    const wires = parts.filter((p) => p.classList.contains('wire'));
    const nodes = q('#conecta-t .node');
    gsap.set(nodes, { autoAlpha: 0 });
    gsap.set(wires, { [axis]: 0, transformOrigin: desktop ? 'left center' : 'center top' });

    const build = gsap.timeline({ paused: true });
    for (const part of parts) {
      if (part.classList.contains('wire')) {
        build.to(part, { [axis]: 1, duration: 0.45, ease: 'power2.inOut' });
      } else {
        const targets = part.classList.contains('split') ? Array.from(part.children) : part;
        build.fromTo(targets, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, ease: EASE }, '-=0.1');
      }
    }

    const packets = wires.map((w) => w.querySelector<HTMLElement>('.packet')).filter((p): p is HTMLElement => !!p);
    const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.8 });
    packets.forEach((packet) => {
      const wire = packet.parentElement as HTMLElement;
      const travel = desktop ? { x: () => wire.clientWidth - 6 } : { y: () => wire.clientHeight - 6 };
      loop
        .set(packet, { x: 0, y: 0, autoAlpha: 1 })
        .to(packet, { ...travel, duration: 0.5, ease: 'power1.inOut' })
        .set(packet, { autoAlpha: 0 });
    });

    ScrollTrigger.create({
      trigger: '#conecta-t .drawing',
      start: 'top 75%',
      once: true,
      onEnter: () => {
        build.play();
        build.eventCallback('onComplete', () => {
          ScrollTrigger.create({
            trigger: '#conecta-t .drawing',
            start: 'top bottom',
            end: 'bottom top',
            onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
          });
          loop.play();
        });
      },
    });
  }, root);

  // Desktop only: the portrait drifts a little slower than the page, and the hero buttons lean
  // toward a fine pointer.
  mm.add(DESKTOP, () => {
    gsap.to('.hero .portrait', {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  }, root);
  mm.add('(pointer: fine)', () => {
    const offs: (() => void)[] = [];
    for (const btn of q('.hero .actions .btn, #contacto .btn')) {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
      const move = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerleave', leave);
      offs.push(() => {
        btn.removeEventListener('pointermove', move);
        btn.removeEventListener('pointerleave', leave);
      });
    }
    return () => offs.forEach((off) => off());
  }, root);

  return {
    swapSkills(change, afterRender) {
      const rows = q('#habilidades .skill, #habilidades .also');
      gsap.killTweensOf(rows);
      gsap.to(rows, {
        autoAlpha: 0,
        y: -8,
        duration: 0.18,
        stagger: 0.015,
        ease: 'power2.in',
        onComplete: () => {
          change();
          afterRender(() => {
            gsap.fromTo(
              q('#habilidades .skill, #habilidades .also'),
              { autoAlpha: 0, y: 14 },
              { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out', onComplete: () => ScrollTrigger.refresh() },
            );
          });
        },
      });
    },
    revealBullets(list, from) {
      if (list) {
        const added = Array.from(list.children).slice(from);
        gsap.fromTo(added, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out' });
      }
      ScrollTrigger.refresh();
    },
    settle() {
      for (const anim of [...running]) anim.progress(1);
      running.clear();
    },
    refresh() {
      ScrollTrigger.refresh();
    },
    destroy() {
      mm.revert();
      ctx.revert();
    },
  };
}
