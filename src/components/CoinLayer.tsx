"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/gsap";

/**
 * A dark buckme coin rendered with three.js. It falls and spins through the
 * AccountSteps section and lands in the `.coin-slot` of Benefits.
 *
 * The canvas is sticky inside its absolutely positioned wrapper, so it covers
 * the viewport only while the two sections are on screen. Rendering pauses
 * whenever the wrapper is out of view.
 */

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const bounceOut = (t: number) => {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Paints one coin face: dark field, engraved rings, text band and the purple mark. */
function paintFace(logo: HTMLImageElement, font: string, glowOnly: boolean) {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const mid = S / 2;

  if (glowOnly) {
    g.fillStyle = "#000";
    g.fillRect(0, 0, S, S);
  } else {
    const bg = g.createRadialGradient(mid * 0.8, mid * 0.7, 40, mid, mid, mid);
    bg.addColorStop(0, "#2a1a45");
    bg.addColorStop(0.55, "#170d2a");
    bg.addColorStop(1, "#0e0719");
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);

    // fine engraved rings
    g.lineWidth = 1.2;
    for (let r = 60; r < 330; r += 9) {
      g.strokeStyle = `rgba(207,168,255,${0.035 + (r % 27 === 0 ? 0.03 : 0)})`;
      g.beginPath();
      g.arc(mid, mid, r, 0, Math.PI * 2);
      g.stroke();
    }
    // text band borders
    g.strokeStyle = "rgba(207,168,255,0.22)";
    g.lineWidth = 3;
    for (const r of [350, 440]) {
      g.beginPath();
      g.arc(mid, mid, r, 0, Math.PI * 2);
      g.stroke();
    }

    // text around the band
    const words = "BUCKME  •  O BANCO DE VICE CITY  •  LEONIDA  •  ";
    g.font = `600 40px ${font}`;
    g.fillStyle = "rgba(228,210,255,0.55)";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const chars = [...words.repeat(2)];
    const step = (Math.PI * 2) / chars.length;
    chars.forEach((ch, i) => {
      const a = i * step - Math.PI / 2;
      g.save();
      g.translate(mid + Math.cos(a) * 395, mid + Math.sin(a) * 395);
      g.rotate(a + Math.PI / 2);
      g.fillText(ch, 0, 0);
      g.restore();
    });
  }

  // purple mark: tint the logo through source-in
  const mark = document.createElement("canvas");
  const mh = 400;
  const mw = (logo.width / logo.height) * mh;
  mark.width = Math.ceil(mw);
  mark.height = mh;
  const m = mark.getContext("2d")!;
  m.drawImage(logo, 0, 0, mw, mh);
  m.globalCompositeOperation = "source-in";
  const tint = m.createLinearGradient(0, 0, mw, mh);
  tint.addColorStop(0, glowOnly ? "#8f4dff" : "#cfa8ff");
  tint.addColorStop(1, glowOnly ? "#5b21b6" : "#8b4dff");
  m.fillStyle = tint;
  m.fillRect(0, 0, mw, mh);
  g.drawImage(mark, mid - mw / 2, mid - mh / 2 + 6);

  return c;
}

/** Vertical stripes for the reeded edge, used as a bump map. */
function paintEdge() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 8;
  const g = c.getContext("2d")!;
  for (let x = 0; x < c.width; x += 8) {
    g.fillStyle = "#fff";
    g.fillRect(x, 0, 4, 8);
    g.fillStyle = "#000";
    g.fillRect(x + 4, 0, 4, 8);
  }
  return c;
}

export default function CoinLayer() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrap.current!;
    const canvas = canvasRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const [THREE, { RoomEnvironment }, logo] = await Promise.all([
        import("three"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
        loadImage("/img/logo-mark.png"),
        document.fonts?.ready,
      ]);
      if (disposed) return;

      const font = getComputedStyle(document.body).fontFamily || "sans-serif";

      /* ---------- renderer / scene ---------- */
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.55;
      pmrem.dispose();

      const FOV = 30;
      const CAM_Z = 12;
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
      camera.position.set(0, 0, CAM_Z);

      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(-4, 5, 6);
      const rim = new THREE.DirectionalLight(0x8b4dff, 6);
      rim.position.set(5, -2, -4);
      const fill = new THREE.PointLight(0xa463ff, 18, 20);
      fill.position.set(3, 2, 5);
      scene.add(key, rim, fill, new THREE.AmbientLight(0x2a1650, 1.2));

      /* ---------- coin ---------- */
      const R = 1;
      const T = 0.15;
      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      const faceTex = new THREE.CanvasTexture(paintFace(logo, font, false));
      faceTex.colorSpace = THREE.SRGBColorSpace;
      faceTex.anisotropy = maxAniso;
      const glowTex = new THREE.CanvasTexture(paintFace(logo, font, true));
      glowTex.colorSpace = THREE.SRGBColorSpace;
      const edgeTex = new THREE.CanvasTexture(paintEdge());
      edgeTex.wrapS = THREE.RepeatWrapping;
      edgeTex.repeat.set(1, 1);

      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        metalness: 0.75,
        roughness: 0.38,
        emissive: new THREE.Color(0x9b5cff),
        emissiveMap: glowTex,
        emissiveIntensity: 0.55,
      });
      const metal = new THREE.MeshStandardMaterial({ color: 0x1c1030, metalness: 1, roughness: 0.28 });
      const edgeMat = new THREE.MeshStandardMaterial({
        color: 0x1a0f2e,
        metalness: 1,
        roughness: 0.32,
        bumpMap: edgeTex,
        bumpScale: 1.4,
      });

      const geos: { dispose(): void }[] = [];
      const keep = <G extends { dispose(): void }>(g: G) => (geos.push(g), g);

      const coin = new THREE.Group();
      const body = new THREE.Mesh(keep(new THREE.CylinderGeometry(R, R, T, 128, 1, true)), edgeMat);
      body.rotation.x = Math.PI / 2;
      coin.add(body);

      const faceGeo = keep(new THREE.CircleGeometry(R * 0.93, 128));
      const front = new THREE.Mesh(faceGeo, faceMat);
      front.position.z = T / 2 - 0.012;
      const back = new THREE.Mesh(faceGeo, faceMat);
      back.position.z = -T / 2 + 0.012;
      back.rotation.y = Math.PI;
      coin.add(front, back);

      // raised bevelled rims on both faces
      const rimGeo = keep(new THREE.TorusGeometry(R * 0.955, 0.05, 24, 160));
      for (const z of [T / 2 - 0.01, -T / 2 + 0.01]) {
        const ring = new THREE.Mesh(rimGeo, metal);
        ring.position.z = z;
        coin.add(ring);
      }
      scene.add(coin);

      // soft contact shadow for when the coin sits on the track
      const sc = document.createElement("canvas");
      sc.width = sc.height = 128;
      const sg = sc.getContext("2d")!;
      const grad = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "rgba(0,0,0,0.9)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      sg.fillStyle = grad;
      sg.fillRect(0, 0, 128, 128);
      const shadowTex = new THREE.CanvasTexture(sc);
      const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0 });
      const shadow = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), shadowMat);
      scene.add(shadow);
      await renderer.compileAsync(scene, camera);
      if (disposed) return;

      /* ---------- sizing ---------- */
      let W = 0;
      let H = 0;
      const resize = () => {
        const box = canvas.getBoundingClientRect();
        W = box.width;
        H = box.height;
        const dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 1.5 : 1.75);
        renderer.setPixelRatio(dpr);
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      /* ---------- scroll progress ---------- */
      // drop: the coin falls onto the track as the account section arrives
      // roll: the section is pinned and the coin rolls across the three steps
      // b:    from the end of the track into the benefits slot
      const slot = document.querySelector<HTMLElement>(".coin-slot");
      const track = document.querySelector<HTMLElement>(".coin-track");
      const conta = document.querySelector<HTMLElement>("#conta") ?? wrapper;
      const full = reduce ? 1 : 0;
      const progress = { d: full, r: full, b: full, sd: full, sr: full, sb: full };
      const triggers = [
        ScrollTrigger.create({ trigger: conta, start: "top 75%", end: "top top", onUpdate: (self) => (progress.d = self.progress) }),
        ScrollTrigger.create({ trigger: conta, start: "top top", end: "bottom bottom", onUpdate: (self) => (progress.r = self.progress) }),
        ScrollTrigger.create({
          trigger: conta,
          start: "bottom bottom",
          endTrigger: slot ?? wrapper,
          end: "center 55%",
          onUpdate: (self) => (progress.b = self.progress),
        }),
      ];
      ScrollTrigger.refresh();
      if (!reduce) {
        progress.d = progress.sd = triggers[0].progress;
        progress.r = progress.sr = triggers[1].progress;
        progress.b = progress.sb = triggers[2].progress;
      }

      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const onPointer = (e: PointerEvent) => {
        pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      /* ---------- frame ---------- */
      const timer = new THREE.Timer();
      timer.connect(document);

      let pinnedY = H * 0.5;
      const frame = () => {
        timer.update();
        const t = timer.getElapsed();
        const dt = Math.min(timer.getDelta(), 0.05);

        const k = 1 - Math.exp(-dt * 7);
        progress.sd += (progress.d - progress.sd) * k;
        progress.sr += (progress.r - progress.sr) * k;
        progress.sb += (progress.b - progress.sb) * k;
        const pd = clamp01(progress.sd);
        const pr = clamp01(progress.sr);
        const pb = clamp01(progress.sb);
        pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 4));
        pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 4));

        const cBox = canvas.getBoundingClientRect();
        const minWH = Math.min(W, H);
        const TAU = Math.PI * 2;

        // on the track (desktop): drop with a bounce, then roll on its edge from step 1 to step 3.
        // without the track (phones, tablets) it waits above the screen and only drops in phase B.
        const hasTrack = !!track && track.offsetWidth > 0;
        let ax = W * 0.5;
        let ay = -H * 0.3;
        let aSize = minWH * 0.3;
        let roll = 0;
        let ground = H;
        if (hasTrack) {
          const tr = track!.getBoundingClientRect();
          const col = tr.width / 3;
          aSize = Math.min(tr.height * 0.94, col * 0.62);
          ground = tr.bottom - cBox.top;
          const restY = ground - aSize / 2;
          const x0 = tr.left - cBox.left + col / 2;
          const x1 = tr.right - cBox.left - col / 2;
          ax = lerp(x0, x1, pr);
          ay = lerp(-aSize, restY, bounceOut(pd));
          // once the pin releases, keep the take-off point fixed on screen instead of riding up with the section
          if (pb <= 0.001) pinnedY = ay;
          else ay = Math.max(ay, pinnedY);
          roll = -(ax - x0) / (aSize / 2); // radians rolled: distance / radius
        }

        // phase B: into the benefits slot (kept on screen while the slot is below the fold)
        let tx = W * 0.5;
        let ty = H * 0.5;
        let tSize = minWH * 0.4;
        if (slot) {
          const sl = slot.getBoundingClientRect();
          tx = sl.left + sl.width / 2 - cBox.left;
          ty = sl.top + sl.height / 2 - cBox.top;
          tSize = Math.min(sl.width, sl.height);
        }
        ty = Math.min(ty, H * 0.62);

        const eb = easeInOut(pb);
        const x = lerp(ax, tx, eb);
        const y = lerp(ay, ty, eb);
        const size = lerp(aSize, tSize, pb * pb);

        // pixels -> world units at z = 0
        const visH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
        const unit = visH / H;
        const idle = THREE.MathUtils.smoothstep(pb, 0.75, 1);
        const bob = Math.sin(t * 1.4) * 0.04 * idle;
        coin.position.set((x - W / 2) * unit, -(y - H / 2) * unit + bob, 0);
        coin.scale.setScalar((size / 2) * unit);

        // spins are whole turns, and the roll angle eases to the nearest upright, so it lands facing the viewer
        const air = (1 - pd) + pb * (1 - pb) * 4; // how "in the air" it is
        coin.rotation.y = TAU * (2 * pd + 2 * pb) + idle * (Math.sin(t * 0.7) * 0.28 + pointer.x * 0.35);
        coin.rotation.x = Math.min(1, air) * 0.4 + idle * pointer.y * 0.25;
        coin.rotation.z = lerp(roll, Math.round(roll / TAU) * TAU, eb);

        // contact shadow on the track
        const lift = Math.max(0, ground - (y + size / 2));
        shadow.position.set((x - W / 2) * unit, -(ground - H / 2) * unit, -0.6);
        shadow.scale.set(size * 0.95 * unit, size * 0.16 * unit, 1);
        shadowMat.opacity = hasTrack ? 0.7 * clamp01(1 - lift / (H * 0.35)) * (1 - eb) : 0;

        coin.visible = y + size > -20 && y - size < H + 20;
        renderer.render(scene, camera);
      };

      /* ---------- run only while visible ---------- */
      let running = false;
      const setRunning = (on: boolean) => {
        if (on === running) return;
        running = on;
        renderer.setAnimationLoop(on ? frame : null);
      };
      const io = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting), { rootMargin: "100px 0px" });
      io.observe(wrapper);

      cleanup = () => {
        setRunning(false);
        io.disconnect();
        ro.disconnect();
        triggers.forEach((tr) => tr.kill());
        timer.dispose();
        window.removeEventListener("pointermove", onPointer);
        geos.forEach((g) => g.dispose());
        [faceMat, metal, edgeMat, shadowMat].forEach((m) => m.dispose());
        [faceTex, glowTex, edgeTex, shadowTex].forEach((tx) => tx.dispose());
        envRT.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0 z-0" aria-hidden>
      <canvas ref={canvasRef} className="sticky top-0 block h-[100svh] w-full" />
    </div>
  );
}
