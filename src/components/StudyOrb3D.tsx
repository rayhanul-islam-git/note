import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Language, ThemeMode } from '../types/study';
import { formatNum } from '../i18n/translations';

interface StudyOrb3DProps {
  completedCount: number;
  totalCount: number;
  theme: ThemeMode;
  language: Language;
  hintText: string;
}

export function StudyOrb3D({
  completedCount,
  totalCount,
  theme,
  language,
  hintText,
}: StudyOrb3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const progress = totalCount > 0 ? completedCount / totalCount : 0;
  const pct = Math.round(progress * 100);

  // Refs for reactive animation updates without tearing down WebGL context
  const progressRef = useRef(progress);
  const countsRef = useRef({ completed: completedCount, total: totalCount });
  const themeRef = useRef(theme);

  useEffect(() => {
    progressRef.current = progress;
    countsRef.current = { completed: completedCount, total: totalCount };
  }, [progress, completedCount, totalCount]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Pre-check WebGL availability quietly so headless environments have zero console errors
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') ||
      probeCanvas.getContext('webgl') ||
      probeCanvas.getContext('experimental-webgl');
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 180);
    const height = Math.max(container.clientHeight, 180);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 5.4);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, theme === 'dark' ? 0.75 : 1.15);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x818cf8, theme === 'dark' ? 2.2 : 1.7);
    keyLight.position.set(3.5, 4.5, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x10b981, theme === 'dark' ? 1.5 : 1.1);
    fillLight.position.set(-4, -2.5, 3);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 1.4, 15);
    rimLight.position.set(0, 3, -3.5);
    scene.add(rimLight);

    // Root sculpture group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Inner glowing crystal core
    const coreGeo = new THREE.IcosahedronGeometry(0.95, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(theme === 'dark' ? '#6366F1' : '#4F46E5'),
      metalness: 0.15,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // Faceted outer wireframe cage
    const cageGeo = new THREE.IcosahedronGeometry(1.22, 1);
    const cageWire = new THREE.WireframeGeometry(cageGeo);
    const cageMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(theme === 'dark' ? '#A5B4FC' : '#6366F1'),
      transparent: true,
      opacity: theme === 'dark' ? 0.32 : 0.24,
    });
    const cageLines = new THREE.LineSegments(cageWire, cageMat);
    rootGroup.add(cageLines);

    // Orbital ring 1 (Progress track)
    const trackGeo = new THREE.TorusGeometry(1.62, 0.032, 16, 96);
    const trackMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme === 'dark' ? '#334155' : '#CBD5E1'),
      metalness: 0.3,
      roughness: 0.35,
      transparent: true,
      opacity: 0.75,
    });
    const trackMesh = new THREE.Mesh(trackGeo, trackMat);
    trackMesh.rotation.x = Math.PI * 0.36;
    trackMesh.rotation.y = Math.PI * 0.12;
    rootGroup.add(trackMesh);

    // Secondary tilted ring
    const track2Geo = new THREE.TorusGeometry(1.92, 0.018, 12, 96);
    const track2Mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme === 'dark' ? '#475569' : '#94A3B8'),
      transparent: true,
      opacity: 0.38,
    });
    const track2Mesh = new THREE.Mesh(track2Geo, track2Mat);
    track2Mesh.rotation.x = -Math.PI * 0.28;
    track2Mesh.rotation.y = -Math.PI * 0.18;
    rootGroup.add(track2Mesh);

    // Orbiting goal nodes around the ring
    const nodesGroup = new THREE.Group();
    rootGroup.add(nodesGroup);
    const nodeGeo = new THREE.SphereGeometry(0.11, 20, 20);
    const nodeMeshes: THREE.Mesh[] = [];
    const nodeMaterials: THREE.MeshStandardMaterial[] = [];

    const rebuildNodes = (total: number, completed: number, currentTheme: ThemeMode) => {
      while (nodesGroup.children.length > 0) {
        const child = nodesGroup.children.pop() as THREE.Mesh;
        nodesGroup.remove(child);
      }
      nodeMeshes.length = 0;
      nodeMaterials.forEach((m) => m.dispose());
      nodeMaterials.length = 0;

      const count = Math.min(Math.max(total, 3), 12);
      const completedRatio = total > 0 ? completed / total : 0;
      const doneNodes = Math.round(completedRatio * count);

      for (let i = 0; i < count; i++) {
        const isDone = i < doneNodes;
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(
            isDone
              ? '#10B981'
              : currentTheme === 'dark'
                ? '#818CF8'
                : '#6366F1'
          ),
          emissive: new THREE.Color(isDone ? '#059669' : '#312E81'),
          emissiveIntensity: isDone ? 0.55 : 0.15,
          roughness: 0.2,
          metalness: 0.25,
        });
        const mesh = new THREE.Mesh(nodeGeo, mat);
        const angle = (i / count) * Math.PI * 2;
        mesh.userData = { angle, radius: 1.62, offset: i * 0.6 };
        nodesGroup.add(mesh);
        nodeMeshes.push(mesh);
        nodeMaterials.push(mat);
      }
    };

    rebuildNodes(countsRef.current.total, countsRef.current.completed, themeRef.current);

    let lastTotal = countsRef.current.total;
    let lastCompleted = countsRef.current.completed;
    let lastTheme = themeRef.current;

    // Pointer interaction (drag to rotate + hover parallax)
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotX = 0.12;
    let targetRotY = 0;
    let hoverX = 0;
    let hoverY = 0;

    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';
    canvas.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      hoverX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.35;
      hoverY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.25;

      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotY += dx * 0.012;
      targetRotX = Math.max(-0.85, Math.min(0.85, targetRotX + dy * 0.01));
    };

    const onPointerUp = () => {
      isDragging = false;
      canvas.style.cursor = 'grab';
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Resize handling
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 160);
        const h = Math.max(entry.contentRect.height, 160);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Sync nodes & theme dynamically
      if (
        lastTotal !== countsRef.current.total ||
        lastCompleted !== countsRef.current.completed ||
        lastTheme !== themeRef.current
      ) {
        lastTotal = countsRef.current.total;
        lastCompleted = countsRef.current.completed;
        lastTheme = themeRef.current;

        const isDark = lastTheme === 'dark';
        ambientLight.intensity = isDark ? 0.78 : 1.18;
        keyLight.intensity = isDark ? 2.2 : 1.7;
        cageMat.color.set(isDark ? '#A5B4FC' : '#6366F1');
        cageMat.opacity = isDark ? 0.34 : 0.24;
        trackMat.color.set(isDark ? '#334155' : '#CBD5E1');
        track2Mat.color.set(isDark ? '#475569' : '#94A3B8');

        // Core shifts toward emerald glow as day progress nears 100%
        const p = progressRef.current;
        const baseColor = new THREE.Color(isDark ? '#6366F1' : '#4F46E5');
        const doneColor = new THREE.Color('#10B981');
        coreMat.color.copy(baseColor).lerp(doneColor, p * 0.85);

        rebuildNodes(lastTotal, lastCompleted, lastTheme);
      }

      // Smooth idle spin + pointer target
      if (!isDragging) {
        targetRotY += 0.0045;
      }

      rootGroup.rotation.y += (targetRotY + hoverX - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.x += (targetRotX + hoverY - rootGroup.rotation.x) * 0.08;
      rootGroup.position.y = Math.sin(t * 1.4) * 0.09;

      coreMesh.rotation.y = t * 0.35;
      coreMesh.rotation.x = Math.sin(t * 0.5) * 0.15;
      cageLines.rotation.y = -t * 0.2;
      cageLines.rotation.z = t * 0.12;

      // Update orbiting spheres along tilted ring plane
      nodeMeshes.forEach((mesh) => {
        const { angle, radius, offset } = mesh.userData as {
          angle: number;
          radius: number;
          offset: number;
        };
        const a = angle + t * 0.45;
        const x = Math.cos(a) * radius;
        const z = Math.sin(a) * radius;
        const y = Math.sin(a) * radius * 0.36 + Math.sin(t * 2 + offset) * 0.04;
        mesh.position.set(x, y, z * 0.88);
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageWire.dispose();
      cageMat.dispose();
      trackGeo.dispose();
      trackMat.dispose();
      track2Geo.dispose();
      track2Mat.dispose();
      nodeGeo.dispose();
      nodeMaterials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 via-white to-indigo-50/70 p-3 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/50">
      <div className="relative h-44 w-full sm:h-48">
        {webglFailed ? (
          <div className="flex h-full w-full items-center justify-center">
            <div className="relative flex h-32 w-32 items-center justify-center">
              <div className="absolute inset-0 rotate-12 rounded-3xl border border-indigo-300/60 bg-indigo-500/10 backdrop-blur-xs dark:border-indigo-500/40" />
              <div className="absolute inset-2 -rotate-6 rounded-3xl border border-emerald-300/60 bg-emerald-500/10 dark:border-emerald-500/30" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-emerald-500 shadow-lg shadow-indigo-500/25">
                <span className="text-xl font-bold text-white">
                  {formatNum(pct, language)}%
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div ref={mountRef} className="h-full w-full" aria-label="3D Study Progress Visual" />
        )}

        {!webglFailed && (
          <div className="pointer-events-none absolute top-1.5 right-2 rounded-full border border-slate-200/90 bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-xs dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
            {formatNum(pct, language)}%
          </div>
        )}
      </div>

      <p className="mt-1 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {hintText}
      </p>
    </div>
  );
}
