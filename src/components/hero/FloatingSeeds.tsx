"use client";
// Lớp 3D phía sau Hero: các viên tròn Đỏ Đậu (#CC532B) và trắng lơ lửng, to nhỏ khác nhau,
// có depth of field — viên càng xa mặt phẳng nét (gần camera hoặc ở rất xa) thì viền càng nhoè, kiểu bokeh.
// Mỗi viên là một đĩa luôn quay mặt về camera, shader tự vẽ khối cầu (đổ sáng giả) + độ nhoè theo độ sâu,
// nên không cần thư viện hậu kỳ nặng. Dừng render khi Hero ra khỏi viewport / tab ẩn; DPR ≤ 2.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

// Bảng màu dịu để hạt lùi về hậu cảnh, nhường spotlight cho Bé Chút và vòng chén:
// chủ yếu Giấy Bánh Tráng + Kem (tông nền brand), điểm xuyết rất ít đỏ brand
const PINK = new THREE.Color("#F6E3BE");
const CREAM = new THREE.Color("#FFF4DC");
const RED = new THREE.Color("#CC532B");
const CAMERA_Z = 8;
const FOV = 45;
const FOCUS_Z = -1.2; // mặt phẳng nét

const vertexShader = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aScale;
  attribute vec3 aColor;
  attribute float aSoft;
  attribute float aPhase;
  attribute float aSpeed;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vSoft;
  void main() {
    vec3 c = aOffset + vec3(sin(uTime * aSpeed + aPhase) * 0.18, sin(uTime * aSpeed * 0.8 + aPhase) * 0.32, 0.0);
    vec4 mv = modelViewMatrix * vec4(c, 1.0);
    // đĩa nhoè được nới rộng ra để vầng mờ không bị cắt
    mv.xy += position.xy * aScale * (1.0 + aSoft * 0.7);
    gl_Position = projectionMatrix * mv;
    vUv = uv;
    vColor = aColor;
    vSoft = aSoft;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vSoft;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float radius = 1.0 / (1.0 + vSoft * 0.7);
    float soft = 0.015 + vSoft * 0.42 * radius;
    float alpha = 1.0 - smoothstep(radius - soft, radius + soft * 0.35, r);
    if (alpha < 0.01) discard;
    // đổ sáng giả khối cầu
    vec2 q = p / radius;
    float nz = sqrt(max(0.0, 1.0 - dot(q, q)));
    vec3 n = normalize(vec3(q, nz));
    vec3 L = normalize(vec3(-0.45, 0.6, 0.75));
    float diff = max(dot(n, L), 0.0);
    float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0);
    vec3 lit = vColor * (0.8 + 0.28 * diff) + spec * 0.22;
    // càng nhoè càng phẳng màu, giống bokeh thật
    vec3 col = mix(lit, vColor * 0.97, clamp(vSoft, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha * 0.85 * (1.0 - min(vSoft, 1.2) * 0.3));
  }
`;

type Orb = { x: number; y: number; z: number; scale: number; color: THREE.Color; soft: number; phase: number; speed: number };

/** Chọn vị trí trên màn hình (u,v ∈ [-1,1]) chừa chỗ cho chữ, nút, Bé Chút và vòng chén */
function pickScreenSpot(i: number): [number, number] {
  const side = i % 2 === 0 ? -1 : 1;
  const zone = i % 3;
  if (zone === 0) return [side * (0.08 + Math.random() * 0.9), 0.52 + Math.random() * 0.28]; // dải trên, dưới header
  if (zone === 1) return [side * (0.94 + Math.random() * 0.1), -0.7 + Math.random() * 1.45]; // sát hai mép, ngoài cột chữ
  return [side * (0.6 + Math.random() * 0.42), -0.92 + Math.random() * 0.5]; // hai góc dưới, ngoài vòng chén
}

function Orbs({ count, reduced }: { count: number; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const tanHalf = Math.tan(((FOV / 2) * Math.PI) / 180);

  const geometry = useMemo(() => {
    const orbs: Orb[] = [];
    for (let i = 0; i < count; i++) {
      // 3 lớp độ sâu: xa (nhỏ, nhoè) · tầm nét · sát camera (to, rất nhoè)
      const layer = i % 9 === 0 ? 2 : i % 3 === 0 ? 0 : 1;
      const z = layer === 0 ? -5 - Math.random() * 4 : layer === 1 ? FOCUS_Z + (Math.random() - 0.5) * 1.6 : 2.2 + Math.random() * 2.2;
      // viên sát camera rất to: chỉ đặt ở hai góc dưới để không che chữ, khung địa chỉ hay header
      const side = i % 2 === 0 ? -1 : 1;
      const [u, v] = layer === 2 ? [side * (0.9 + Math.random() * 0.18), -0.98 + Math.random() * 0.62] : pickScreenSpot(i);
      const halfH = (CAMERA_Z - z) * tanHalf;
      const scale =
        layer === 2 ? 0.16 + Math.random() * 0.2 : layer === 1 ? 0.06 + Math.random() * 0.16 : 0.08 + Math.random() * 0.2;
      orbs.push({
        x: u * halfH * aspect,
        y: v * halfH,
        z,
        scale,
        color: (() => {
          const r = Math.random();
          return r < 0.15 ? RED : r < 0.6 ? PINK : CREAM;
        })(),
        soft: Math.min(1.4, Math.abs(z - FOCUS_Z) / 3.2),
        phase: Math.random() * Math.PI * 2,
        speed: 0.22 + Math.random() * 0.4,
      });
    }
    // vẽ viên xa trước để lớp mờ chồng đúng thứ tự
    orbs.sort((a, b) => a.z - b.z);

    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(2, 2);
    g.index = plane.index;
    g.setAttribute("position", plane.getAttribute("position"));
    g.setAttribute("uv", plane.getAttribute("uv"));
    const f = (fn: (o: Orb) => number[]) => new Float32Array(orbs.flatMap(fn));
    g.setAttribute("aOffset", new THREE.InstancedBufferAttribute(f((o) => [o.x, o.y, o.z]), 3));
    g.setAttribute("aScale", new THREE.InstancedBufferAttribute(f((o) => [o.scale]), 1));
    g.setAttribute("aColor", new THREE.InstancedBufferAttribute(f((o) => [o.color.r, o.color.g, o.color.b]), 3));
    g.setAttribute("aSoft", new THREE.InstancedBufferAttribute(f((o) => [o.soft]), 1));
    g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(f((o) => [o.phase]), 1));
    g.setAttribute("aSpeed", new THREE.InstancedBufferAttribute(f((o) => [o.speed]), 1));
    g.instanceCount = orbs.length;
    return g;
  }, [count, aspect, tanHalf]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    if (material.current && !reduced) material.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (!group.current || reduced) return;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, state.pointer.x * 0.1, 0.05);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -state.pointer.y * 0.06, 0.05);
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={material}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={{ uTime: { value: 0 } }}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default function FloatingSeeds() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [cfg, setCfg] = useState<{ count: number; reduced: boolean } | null>(null);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCfg({ count: mobile ? 13 : 32, reduced });
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !document.hidden));
    io.observe(el);
    const onVis = () => setVisible(!document.hidden && el.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0" aria-hidden>
      {cfg && (
        <Canvas
          dpr={[1, 2]}
          frameloop={visible && !cfg.reduced ? "always" : "demand"}
          camera={{ position: [0, 0, CAMERA_Z], fov: FOV }}
          gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        >
          <Orbs count={cfg.count} reduced={cfg.reduced} />
        </Canvas>
      )}
    </div>
  );
}
