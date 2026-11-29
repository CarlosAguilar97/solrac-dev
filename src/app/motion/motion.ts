import { groupThousands, parseFigure } from './count';
import { startField } from './field';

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
const SCRAMBLE = 'abcdefghijklmnopqrstuvwxyz0123456789<>/_';

export async function startMotion(root: HTMLElement): Promise<Motion> {
  const [{ gsap }, { ScrollTrigger }, { ScrambleTextPlugin }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('gsap/ScrambleTextPlugin'),
  ]);
  gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);
  await document.fonts?.ready;

  const html = document.documentElement;
  const q = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
  const one = (selector: string) => root.querySelector<HTMLElement>(selector);
  const running = new Set<Finishable>();
  const cleanups: (() => void)[] = [];

  /**
   * The heading decodes from noise. ScrambleText writes text into its target, which would cut
   * Angular's binding, so it writes into a throwaway copy laid over the real (transparent) text.
   */
  function decode(el: HTMLElement, delay = 0) {
    const text = el.textContent ?? '';
    const ghost = document.createElement('span');
    ghost.className = 'ghost';
    ghost.setAttribute('aria-hidden', 'true');
    el.classList.add('ghosting');
    el.append(ghost);
    gsap.set(el, { autoAlpha: 1 });
    const tween = gsap.to(ghost, {
      duration: Math.min(1.8, 0.5 + text.length * 0.022),
      delay,
      ease: 'none',
      scrambleText: { text, chars: SCRAMBLE, revealDelay: 0.2, speed: 0.7 },
      onComplete: () => {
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
    if (!node) return;
    const saved = originals.get(node);
    // If Angular rewrote the node (language switch) since it was zeroed, its text is the truth.
    const value = saved && node.nodeValue === saved.shown ? saved.value : (node.nodeValue ?? '');
    const figure = parseFigure(value);
    if (!figure) return;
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
  }

  // The hero's dot field, drawn in the page's own neon.
  const canvas = one('.hero .field') as HTMLCanvasElement | null;
  if (canvas) {
    const css = getComputedStyle(html);
    const stop = startField(canvas, {
      dot: css.getPropertyValue('--color-ink-2').trim() || '#cfe',
      hot: css.getPropertyValue('--color-neon').trim() || '#5f9',
    });
    canvas.classList.add('is-live');
    cleanups.push(stop);
  }

  // Each glass card keeps a spotlight under the pointer.
  const spotlight = (e: PointerEvent) => {
    const card = (e.target as Element | null)?.closest?.<HTMLElement>('.glow-card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  root.addEventListener('pointermove', spotlight, { passive: true });
  cleanups.push(() => root.removeEventListener('pointermove', spotlight));

  const mm = gsap.matchMedia();
  const ctx = gsap.context(() => {
    // Intro: the nav lands, the headline decodes, the portrait is scanned in.
    const nav = one('.nav-pill');
    const heroParts = q('.hero-text > *');
    const portrait = one('.hero .portrait');
    const ticker = one('.hero .ticker');
    const h1 = one('.hero h1');
    gsap.set([nav, ...heroParts, portrait, ticker], { autoAlpha: 0 });
    html.classList.remove('motion');

    const intro = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => running.delete(intro) });
    running.add(intro);
    intro
      .fromTo(nav, { autoAlpha: 0, y: -24, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1 }, 0)
      .fromTo('.hero .available', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.15)
      .fromTo(
        portrait,
        { autoAlpha: 1, clipPath: 'inset(50% 50% 50% 50% round 18px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' },
        0.2,
      )
      .from('.hero .corner', { scale: 2.4, autoAlpha: 0, duration: 0.9, stagger: 0.06 }, 1.1)
      .fromTo('.hero .role-line', { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.8 }, 0.9)
      .fromTo(
        '.hero .lead, .hero .actions',
        { autoAlpha: 0, y: 20 },
        { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 },
        1.0,
      )
      .fromTo(ticker, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 1.3);
    if (h1) intro.add(decode(h1), 0.3);

    // Reading progress along the bottom of the nav pill.
    gsap.to('.nav .progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    // The 500 000 figure counts up while its dimension line is drawn.
    const fig = one('.fig-value');
    if (fig) {
      zero(fig);
      gsap.set('.figure-strip .dim', { scaleX: 0 });
      ScrollTrigger.create({
        trigger: '.figure-strip',
        start: 'top 80%',
        once: true,
        onEnter: () => {
          countUp(fig, 2.6);
          gsap.to('.figure-strip .dim', { scaleX: 1, duration: 2.6, ease: 'power3.out' });
        },
      });
    }

    // Section titles decode when they arrive; the index and the lead follow.
    for (const head of q('.sheet .head')) {
      const h2 = head.querySelector<HTMLElement>('h2');
      const rest = Array.from(head.querySelectorAll<HTMLElement>('.idx, p'));
      gsap.set([h2, ...rest], { autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: head,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          if (h2) decode(h2);
          gsap.fromTo(rest, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: EASE });
        },
      });
    }

    // Cards land as they are reached.
    const cards = q(
      [
        '#experiencia .job',
        '#habilidades .filters',
        '#habilidades .skill',
        '#habilidades .also',
        '#habilidades .extras > div',
        '#formacion li',
        '#formacion .aside',
        '#contacto .cell',
      ].join(','),
    );
    gsap.set(cards, { autoAlpha: 0 });
    ScrollTrigger.batch(cards, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.fromTo(
          // Rows the skill filter has taken over are its to animate.
          batch.filter((el) => !(el as HTMLElement).dataset['owned']),
          { autoAlpha: 0, y: 48, scale: 0.97 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 1, stagger: 0.08, ease: EASE, clearProps: 'scale' },
        ),
    });

    // The experience line fills as you read down it.
    gsap.fromTo(
      '#experiencia .timeline-fill',
      { scaleY: 0 },
      { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#experiencia .timeline', start: 'top 70%', end: 'bottom 60%', scrub: 0.4 } },
    );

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
        gsap.fromTo(measures, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: EASE });
        measureNums.forEach((n, i) => countUp(n, 1.6 + i * 0.15));
      },
    });
  }, root);

  // The CONECTA-T flow is drawn wire by wire (top to bottom on narrow screens), then a packet of
  // light runs along each wire while the drawing is on screen.
  mm.add(
    { desktop: DESKTOP, narrow: '(max-width: 900px)' },
    (context) => {
      const desktop = Boolean(context.conditions?.['desktop']);
      const axis = desktop ? 'scaleX' : 'scaleY';
      const flow = one('#conecta-t .flow');
      if (!flow) return;
      const parts = Array.from(flow.children) as HTMLElement[];
      const wires = parts.filter((p) => p.classList.contains('wire'));
      gsap.set(q('#conecta-t .node'), { autoAlpha: 0 });
      gsap.set(wires, { [axis]: 0, transformOrigin: desktop ? 'left center' : 'center top' });

      const build = gsap.timeline({ paused: true });
      for (const part of parts) {
        if (part.classList.contains('wire')) {
          build.to(part, { [axis]: 1, duration: 0.32, ease: 'power2.inOut' });
        } else {
          const targets = part.classList.contains('split') ? Array.from(part.children) : part;
          build.fromTo(
            targets,
            { autoAlpha: 0, y: 24, scale: 0.94 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.1, ease: 'back.out(1.6)' },
            '-=0.12',
          );
        }
      }

      const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.5 });
      for (const wire of wires) {
        const packet = wire.querySelector<HTMLElement>('.packet');
        if (!packet) continue;
        const travel = desktop ? { x: () => wire.clientWidth - 8 } : { y: () => wire.clientHeight - 8 };
        loop
          .set(packet, { x: 0, y: 0, autoAlpha: 1 })
          .to(packet, { ...travel, duration: 0.45, ease: 'power1.inOut' })
          .set(packet, { autoAlpha: 0 });
      }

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
    },
    root,
  );

  // Desktop: depth. The portrait drifts and tilts toward the pointer, the aura drifts.
  mm.add(
    DESKTOP,
    () => {
      gsap.to('.hero .portrait', {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('.hero .aura', {
        yPercent: 25,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    root,
  );

  // Fine pointer: the trailing ring, magnetic buttons and the tilting portrait.
  mm.add(
    '(pointer: fine)',
    () => {
      const offs: (() => void)[] = [];
      const listen = <K extends keyof HTMLElementEventMap>(
        target: HTMLElement | Document,
        type: K,
        fn: (e: HTMLElementEventMap[K]) => void,
      ) => {
        target.addEventListener(type, fn as EventListener, { passive: true });
        offs.push(() => target.removeEventListener(type, fn as EventListener));
      };

      const ring = one('.cursor');
      if (ring) {
        const xTo = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' });
        const yTo = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });
        listen(document, 'pointermove', (e) => {
          ring.classList.add('is-on');
          xTo(e.clientX);
          yTo(e.clientY);
          const hot = (e.target as Element | null)?.closest?.('a, button, .glow-card');
          ring.classList.toggle('is-hot', !!hot);
        });
        listen(document, 'pointerleave', () => ring.classList.remove('is-on'));
      }

      for (const btn of q('.hero .actions .btn, #contacto .btn')) {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
        listen(btn, 'pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
        });
        listen(btn, 'pointerleave', () => {
          xTo(0);
          yTo(0);
        });
      }

      const frame = one('.hero .frame');
      if (frame) {
        const rx = gsap.quickTo(frame, 'rotationX', { duration: 0.6, ease: 'power3' });
        const ry = gsap.quickTo(frame, 'rotationY', { duration: 0.6, ease: 'power3' });
        listen(frame, 'pointermove', (e) => {
          const r = frame.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 14);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
        });
        listen(frame, 'pointerleave', () => {
          rx(0);
          ry(0);
        });
      }
      return () => offs.forEach((off) => off());
    },
    root,
  );

  return {
    swapSkills(change, afterRender) {
      const rows = q('#habilidades .skill, #habilidades .also');
      // From here the filter owns these rows, so a pending scroll reveal must leave them alone.
      const own = (els: HTMLElement[]) => els.forEach((el) => (el.dataset['owned'] = '1'));
      own(rows);
      gsap.killTweensOf(rows);
      gsap.to(rows, {
        autoAlpha: 0,
        y: -10,
        scale: 0.98,
        duration: 0.18,
        stagger: 0.012,
        ease: 'power2.in',
        onComplete: () => {
          change();
          afterRender(() => {
            const next = q('#habilidades .skill, #habilidades .also');
            own(next);
            gsap.fromTo(
              next,
              { autoAlpha: 0, y: 18, scale: 0.97 },
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.5,
                stagger: 0.05,
                ease: 'power3.out',
                onComplete: () => ScrollTrigger.refresh(),
              },
            );
          });
        },
      });
    },
    revealBullets(list, from) {
      if (list) {
        const added = Array.from(list.children).slice(from);
        gsap.fromTo(added, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out' });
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
      cleanups.forEach((stop) => stop());
      mm.revert();
      ctx.revert();
    },
  };
}
