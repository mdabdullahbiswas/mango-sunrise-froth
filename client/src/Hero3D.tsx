import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/**
 * Real-time 3D hero: a mango sunrise drink built from modeled parts —
 * lathe-turned glass, juice, whipped froth, a striped straw, a mango
 * slice fan, mint leaves, orbiting mango cubes and rising bubbles.
 * The whole scene floats, slowly rotates, and tilts toward the pointer.
 * Falls back (via onFail) to the photo hero if WebGL is unavailable.
 */
export function Hero3D({ onFail, dark = false }: { onFail: () => void; dark?: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const failRef = useRef(onFail);
  failRef.current = onFail;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      failRef.current();
      return;
    }

    let disposed = false;
    let raf = 0;
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => { disposables.push(d); return d; };

    try {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = dark ? 1.18 : 1.0;
      mount.appendChild(renderer.domElement);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = dark ? 0.9 : 0.5;

      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
      camera.position.set(0.6, 2.6, 8.6);
      camera.lookAt(0, 1.45, 0);

      // ---- Lights: key, fill, rim ----
      scene.add(new THREE.HemisphereLight(0xfff6d9, 0xd98a00, dark ? 0.6 : 0.35));
      const key = new THREE.DirectionalLight(0xffffff, dark ? 2.1 : 1.8);
      key.position.set(4, 7, 5);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xffe9b0, dark ? 0.95 : 0.7);
      fill.position.set(-5, 3, 4);
      scene.add(fill);
      const rim = new THREE.PointLight(0xff6a00, dark ? 30 : 18, 20);
      rim.position.set(-3.5, 3.5, -3.5);
      scene.add(rim);

      const root = new THREE.Group();
      scene.add(root);
      const spin = new THREE.Group();
      root.add(spin);

      // ---- Podium disc + gold ring + soft blob shadow ----
      const podium = new THREE.Mesh(
        track(new THREE.CylinderGeometry(1.28, 1.38, 0.14, 48)),
        track(new THREE.MeshStandardMaterial({ color: dark ? 0x4a3608 : 0x201500, roughness: 0.35, metalness: 0.15 })),
      );
      podium.position.y = -0.07;
      spin.add(podium);
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(1.33, 0.035, 12, 64)),
        track(new THREE.MeshStandardMaterial({ color: 0xffc400, roughness: 0.25, metalness: 0.85 })),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.0;
      spin.add(ring);

      const shadowCanvas = document.createElement("canvas");
      shadowCanvas.width = shadowCanvas.height = 256;
      const sctx = shadowCanvas.getContext("2d");
      if (sctx) {
        const g = sctx.createRadialGradient(128, 128, 10, 128, 128, 128);
        g.addColorStop(0, "rgba(32,21,0,0.5)");
        g.addColorStop(0.6, "rgba(32,21,0,0.22)");
        g.addColorStop(1, "rgba(32,21,0,0)");
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 256, 256);
      }
      const shadowTex = track(new THREE.CanvasTexture(shadowCanvas));
      const shadow = new THREE.Mesh(
        track(new THREE.PlaneGeometry(3.6, 3.6)),
        track(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = -0.16;
      spin.add(shadow);

      const drink = new THREE.Group();
      spin.add(drink);

      // ---- Juice (lathe) ----
      const juicePts: THREE.Vector2[] = [
        new THREE.Vector2(0.0, 0.10),
        new THREE.Vector2(0.50, 0.10),
        new THREE.Vector2(0.585, 0.16),
        new THREE.Vector2(0.625, 0.55),
        new THREE.Vector2(0.685, 1.45),
        new THREE.Vector2(0.725, 2.26),
        new THREE.Vector2(0.0, 2.30),
      ];
      const juice = new THREE.Mesh(
        track(new THREE.LatheGeometry(juicePts, 48)),
        track(new THREE.MeshPhysicalMaterial({
          color: 0xff8a00, roughness: 0.28, metalness: 0,
          clearcoat: 0.35, clearcoatRoughness: 0.3,
          emissive: 0xb35c00, emissiveIntensity: 0.18,
        })),
      );
      drink.add(juice);

      // ---- Glass (lathe, physical transmission) ----
      const glassPts: THREE.Vector2[] = [
        new THREE.Vector2(0.0, 0.03),
        new THREE.Vector2(0.54, 0.03),
        new THREE.Vector2(0.615, 0.09),
        new THREE.Vector2(0.655, 0.55),
        new THREE.Vector2(0.715, 1.45),
        new THREE.Vector2(0.765, 2.45),
        new THREE.Vector2(0.78, 2.62),
      ];
      const glass = new THREE.Mesh(
        track(new THREE.LatheGeometry(glassPts, 48)),
        track(new THREE.MeshPhysicalMaterial({
          color: 0xffffff, roughness: 0.06, metalness: 0,
          transmission: 1, thickness: 0.35, ior: 1.45,
          transparent: true, side: THREE.DoubleSide,
          clearcoat: 1, clearcoatRoughness: 0.08,
        })),
      );
      drink.add(glass);

      // ---- Whipped froth: clustered spheres + dome ----
      const frothMat = track(new THREE.MeshStandardMaterial({ color: 0xfff3d0, roughness: 0.55, metalness: 0 }));
      const froth = new THREE.Group();
      const dome = new THREE.Mesh(track(new THREE.SphereGeometry(0.62, 32, 24)), frothMat);
      dome.scale.set(1, 0.62, 1);
      dome.position.y = 2.52;
      froth.add(dome);
      const puffSpots: [number, number, number, number][] = [
        [0.42, 2.46, 0.18, 0.34], [-0.4, 2.48, -0.12, 0.3], [0.1, 2.52, 0.44, 0.3],
        [-0.16, 2.5, 0.4, 0.26], [0.3, 2.48, -0.4, 0.28], [-0.34, 2.46, -0.36, 0.26],
        [0.05, 2.7, 0.02, 0.3], [0.22, 2.64, -0.2, 0.22],
      ];
      for (const [x, y, z, r] of puffSpots) {
        const puff = new THREE.Mesh(track(new THREE.SphereGeometry(r, 24, 18)), frothMat);
        puff.position.set(x, y, z);
        puff.scale.y = 0.82;
        froth.add(puff);
      }
      drink.add(froth);

      // ---- Mango cubes resting on the froth ----
      const cubeGeo = track(new RoundedBoxGeometry(0.3, 0.3, 0.3, 3, 0.07));
      const cubeMats = [0xff9d00, 0xfb8500, 0xffb703].map((c) =>
        track(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 })),
      );
      const topCubes: [number, number, number][] = [[0.34, 2.86, 0.16], [-0.28, 2.82, -0.2], [0.02, 2.94, -0.3]];
      topCubes.forEach(([x, y, z], i) => {
        const cube = new THREE.Mesh(cubeGeo, cubeMats[i % cubeMats.length]);
        cube.position.set(x, y, z);
        cube.rotation.set(i * 0.7, i * 1.1, i * 0.4);
        drink.add(cube);
      });

      // ---- Striped straw (tube along a bent curve) ----
      const strawCanvas = document.createElement("canvas");
      strawCanvas.width = strawCanvas.height = 128;
      const stx = strawCanvas.getContext("2d");
      if (stx) {
        stx.fillStyle = "#ffffff";
        stx.fillRect(0, 0, 128, 128);
        stx.fillStyle = "#ff6a00";
        for (let i = -2; i < 6; i++) {
          stx.save();
          stx.translate(i * 32, 0);
          stx.rotate(Math.PI / 4);
          stx.fillRect(0, -40, 15, 260);
          stx.restore();
        }
      }
      const strawTex = track(new THREE.CanvasTexture(strawCanvas));
      strawTex.wrapS = strawTex.wrapT = THREE.RepeatWrapping;
      strawTex.repeat.set(3, 1);
      const strawCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.18, 2.05, -0.08),
        new THREE.Vector3(-0.1, 2.9, -0.05),
        new THREE.Vector3(0.08, 3.55, 0.02),
        new THREE.Vector3(0.34, 3.95, 0.08),
      ]);
      const straw = new THREE.Mesh(
        track(new THREE.TubeGeometry(strawCurve, 32, 0.095, 16, false)),
        track(new THREE.MeshStandardMaterial({ map: strawTex, roughness: 0.35 })),
      );
      drink.add(straw);

      // ---- Mango slice fan on the rim ----
      const slice = new THREE.Group();
      const sliceOuter = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.52, 0.52, 0.13, 32, 1, false, 0, Math.PI)),
        track(new THREE.MeshPhysicalMaterial({ color: 0xfb8500, roughness: 0.35, clearcoat: 0.5 })),
      );
      const sliceInner = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.44, 0.44, 0.145, 32, 1, false, 0, Math.PI)),
        track(new THREE.MeshPhysicalMaterial({ color: 0xffc53d, roughness: 0.4, clearcoat: 0.4 })),
      );
      slice.add(sliceOuter, sliceInner);
      slice.position.set(0.78, 2.62, -0.18);
      slice.rotation.set(0.5, 0.4, -0.9);
      drink.add(slice);

      // ---- Mint leaves ----
      const leafShape = new THREE.Shape();
      leafShape.moveTo(0, 0);
      leafShape.bezierCurveTo(0.16, 0.1, 0.2, 0.3, 0, 0.46);
      leafShape.bezierCurveTo(-0.2, 0.3, -0.16, 0.1, 0, 0);
      const leafGeo = track(new THREE.ExtrudeGeometry(leafShape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 }));
      const leafMat = track(new THREE.MeshStandardMaterial({ color: 0x2e8b3a, roughness: 0.5 }));
      const leaf1 = new THREE.Mesh(leafGeo, leafMat);
      leaf1.position.set(-0.42, 2.62, 0.28);
      leaf1.rotation.set(-0.7, 0.3, 0.7);
      const leaf2 = new THREE.Mesh(leafGeo, leafMat);
      leaf2.position.set(-0.2, 2.66, 0.4);
      leaf2.rotation.set(-0.9, -0.4, 0.2);
      leaf2.scale.setScalar(0.8);
      drink.add(leaf1, leaf2);

      // ---- Orbiting mango cubes ----
      const orbit = new THREE.Group();
      spin.add(orbit);
      const orbiters: THREE.Mesh[] = [];
      for (let i = 0; i < 6; i++) {
        const cube = new THREE.Mesh(cubeGeo, cubeMats[i % cubeMats.length]);
        const angle = (i / 6) * Math.PI * 2;
        const radius = 1.55 + (i % 2) * 0.3;
        cube.position.set(Math.cos(angle) * radius, 0.7 + (i % 3) * 0.75, Math.sin(angle) * radius);
        cube.rotation.set(i * 0.9, i * 1.3, i * 0.5);
        cube.scale.setScalar(0.8 + (i % 3) * 0.18);
        orbit.add(cube);
        orbiters.push(cube);
      }

      // ---- Rising bubbles inside the juice ----
      const BUBBLES = 70;
      const bPos = new Float32Array(BUBBLES * 3);
      const bSpeed = new Float32Array(BUBBLES);
      for (let i = 0; i < BUBBLES; i++) {
        const r = Math.sqrt(Math.random()) * 0.55;
        const a = Math.random() * Math.PI * 2;
        bPos[i * 3] = Math.cos(a) * r;
        bPos[i * 3 + 1] = 0.2 + Math.random() * 2.0;
        bPos[i * 3 + 2] = Math.sin(a) * r;
        bSpeed[i] = 0.25 + Math.random() * 0.5;
      }
      const bubbleGeo = track(new THREE.BufferGeometry());
      bubbleGeo.setAttribute("position", new THREE.BufferAttribute(bPos, 3));
      const spriteCanvas = document.createElement("canvas");
      spriteCanvas.width = spriteCanvas.height = 64;
      const spx = spriteCanvas.getContext("2d");
      if (spx) {
        const g = spx.createRadialGradient(32, 32, 2, 32, 32, 30);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.5, "rgba(255,248,225,0.55)");
        g.addColorStop(1, "rgba(255,248,225,0)");
        spx.fillStyle = g;
        spx.fillRect(0, 0, 64, 64);
      }
      const spriteTex = track(new THREE.CanvasTexture(spriteCanvas));
      const bubbles = new THREE.Points(bubbleGeo, track(new THREE.PointsMaterial({
        size: 0.085, map: spriteTex, transparent: true, opacity: 0.55,
        color: 0xfff8e1, depthWrite: false,
      })));
      drink.add(bubbles);

      // ---- Sparkles drifting around the drink ----
      const SPARKS = 26;
      const sPos = new Float32Array(SPARKS * 3);
      for (let i = 0; i < SPARKS; i++) {
        const r = 1.5 + Math.random() * 1.3;
        const a = Math.random() * Math.PI * 2;
        sPos[i * 3] = Math.cos(a) * r;
        sPos[i * 3 + 1] = Math.random() * 3.6;
        sPos[i * 3 + 2] = Math.sin(a) * r;
      }
      const sparkGeo = track(new THREE.BufferGeometry());
      sparkGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
      const sparks = new THREE.Points(sparkGeo, track(new THREE.PointsMaterial({
        size: 0.17, map: spriteTex, transparent: true, opacity: dark ? 1 : 0.85,
        color: 0xffffff, depthWrite: false, blending: THREE.AdditiveBlending,
      })));
      spin.add(sparks);

      // ---- Interaction: pointer parallax tilt ----
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let targetRX = 0, targetRY = 0, curRX = 0, curRY = 0;
      const onPointer = (e: PointerEvent) => {
        const rect = mount.getBoundingClientRect();
        if (rect.width === 0) return;
        const nx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
        const ny = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
        targetRY = THREE.MathUtils.clamp(nx, -1, 1) * 0.35;
        targetRX = THREE.MathUtils.clamp(ny, -1, 1) * 0.22;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      // ---- Resize + visibility ----
      const resize = () => {
        const w = mount.clientWidth, h = mount.clientHeight;
        if (w === 0 || h === 0) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(mount);
      let visible = true;
      const io = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; }, { threshold: 0.05 });
      io.observe(mount);

      // ---- Animation loop ----
      const clock = new THREE.Clock();
      const animate = () => {
        raf = requestAnimationFrame(animate);
        if (disposed || !visible || document.hidden) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;
        const speed = reduced ? 0.15 : 1;

        spin.rotation.y += dt * 0.45 * speed;
        orbit.rotation.y -= dt * 0.3 * speed;
        sparks.rotation.y += dt * 0.12 * speed;
        drink.position.y = Math.sin(t * 1.4 * speed) * 0.07;
        drink.rotation.z = Math.sin(t * 0.9 * speed) * 0.02;
        shadow.scale.setScalar(1 - Math.sin(t * 1.4 * speed) * 0.04);
        orbiters.forEach((cube, i) => {
          cube.rotation.x += dt * (0.5 + i * 0.07) * speed;
          cube.rotation.y += dt * (0.4 + i * 0.05) * speed;
          cube.position.y += Math.sin(t * 1.6 * speed + i * 1.7) * 0.0016;
        });
        const pos = bubbleGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < BUBBLES; i++) {
          let y = pos.getY(i) + bSpeed[i]! * dt * speed;
          if (y > 2.2) y = 0.18;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;

        curRX += (targetRX - curRX) * 0.06;
        curRY += (targetRY - curRY) * 0.06;
        root.rotation.x = curRX;
        root.rotation.y = curRY;
        root.position.y = Math.sin(t * 0.8 * speed) * 0.03;

        renderer.render(scene, camera);
      };
      animate();

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onPointer);
        ro.disconnect();
        io.disconnect();
        disposables.forEach((d) => d.dispose());
        pmrem.dispose();
        renderer.dispose();
        if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
      };
    } catch {
      failRef.current();
      return () => { /* nothing mounted */ };
    }
  }, [dark]);

  return <div ref={mountRef} className="absolute inset-0" role="img" aria-label="3D Mango Sunrise Froth — rotating glass of mango smoothie with froth, straw and mango cubes" />;
}
