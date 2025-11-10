/*import React, { useRef, useMemo, useEffect, Suspense } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Points, PointMaterial, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import imgSrc from "./assets/dadu_si_babygirl.png";
import songSrc from "./assets/our_song.mp3";

// Parametri configurabili
const CAMERA_Z = 1200;       // mai departe pentru zoom out
const CAMERA_FOV = 55;
const SAMPLE_STEP = 2;       
const DEPTH_SCALE = 28;      
const GLOW_SIZE = 6;
const CORE_POINT_SIZE = 1.2;

export default function Hologram() {
  useBackgroundAudio();

  return (
    <Canvas
      camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV, near: 0.1, far: 4000 }}
      style={{ width: "100vw", height: "100vh", background: "#000" }}
    >
      <ambientLight intensity={0.25} />
      <pointLight position={[0, 160, 300]} intensity={1.4} color={"#a0f0ff"} />
      <Suspense fallback={null}>
        <HoloPoints />
        <FloatingParticles />
        <RedHeartsParticles />
        <LightCone />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={400}
        maxDistance={3000} // mai mult, ca sa nu dispara holograma
        minPolarAngle={Math.PI / 2 - 1.2}
        maxPolarAngle={Math.PI / 2 + 1.2}
      />
    </Canvas>
  );
}

function HoloPoints() {
  const texture = useLoader(THREE.TextureLoader, imgSrc);
  const groupRef = useRef();

  const { positions, colors } = useMemo(() => {
    if (!texture || !texture.image) return { positions: new Float32Array(), colors: new Float32Array() };

    const cw = 500;
    const ch = Math.round((texture.image.height / texture.image.width) * cw);

    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(texture.image, 0, 0, cw, ch);
    const data = ctx.getImageData(0, 0, cw, ch).data;

    let minL = 255, maxL = 0;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const i = (y * cw + x) * 4;
        const a = data[i + 3];
        if (a < 30) continue;
        const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
        minL = Math.min(minL, lum);
        maxL = Math.max(maxL, lum);
      }
    }
    if (minL >= maxL) { minL = 0; maxL = 255; }

    const posArr = [];
    const colArr = [];

    for (let y = 0; y < ch; y += SAMPLE_STEP) {
      for (let x = 0; x < cw; x += SAMPLE_STEP) {
        const i = (y * cw + x) * 4;
        const a = data[i + 3];
        if (a < 30) continue;

        let lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
        lum = (lum - minL) / (maxL - minL + 1e-9);
        lum = THREE.MathUtils.clamp(lum, 0, 1);

        const z = (lum - 0.5) * DEPTH_SCALE;
        const px = x - cw / 2;
        const py = ch / 2 - y;
        posArr.push(px, py, z);

        // color cinematic blend
        const magenta = [1.0, 0.05, 0.65];
        const cyanish = [0.45, 0.95, 1.0];
        const mixToCyan = lum;
        const r = THREE.MathUtils.lerp(magenta[0], cyanish[0], mixToCyan);
        const g = THREE.MathUtils.lerp(magenta[1], cyanish[1], mixToCyan);
        const b = THREE.MathUtils.lerp(magenta[2], cyanish[2], mixToCyan);
        const finalR = THREE.MathUtils.lerp(r, data[i]/255, 0.55);
        const finalG = THREE.MathUtils.lerp(g, data[i+1]/255, 0.55);
        const finalB = THREE.MathUtils.lerp(b, data[i+2]/255, 0.55);
        colArr.push(finalR, finalG, finalB);
      }
    }

    return { positions: new Float32Array(posArr), colors: new Float32Array(colArr) };
  }, [texture]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t * 0.12) * 0.06;
    groupRef.current.rotation.z = Math.sin(t * 0.07) * 0.02;
    const s = 1 + Math.sin(t * 0.9) * 0.008;
    groupRef.current.scale.set(s, s, s);
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <Points positions={positions} colors={colors}>
        <PointMaterial
          vertexColors
          size={CORE_POINT_SIZE}
          sizeAttenuation
          transparent
          opacity={0.98}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </Points>
      <Points positions={positions} colors={colors}>
        <PointMaterial
          vertexColors
          size={GLOW_SIZE}
          sizeAttenuation
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </Points>
    </group>
  );
}

function FloatingParticles() {
  const ref = useRef();
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 900; i++) {
      arr.push(
        THREE.MathUtils.randFloatSpread(1200),
        THREE.MathUtils.randFloatSpread(900) - 200,
        THREE.MathUtils.randFloatSpread(700)
      );
    }
    return new Float32Array(arr);
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.y += 8 * delta;
    if (ref.current.position.y > 600) ref.current.position.y = -600;
  });

  return (
    <Points ref={ref} positions={particles}>
      <PointMaterial size={1.1} color={"#ff77dd"} opacity={0.18} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </Points>
  );
}

function RedHeartsParticles() {
  const ref = useRef();
  const hearts = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 350; i++) {
      arr.push(
        THREE.MathUtils.randFloatSpread(900),
        THREE.MathUtils.randFloatSpread(700),
        THREE.MathUtils.randFloatSpread(900)
      );
    }
    return new Float32Array(arr);
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.03;
    ref.current.rotation.x += delta * 0.01;
    ref.current.position.y += delta * 6;
    if (ref.current.position.y > 400) ref.current.position.y = -400;
  });

  return (
    <Points ref={ref} positions={hearts}>
      <PointMaterial size={2.5} color={"#ff0000"} opacity={0.25} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </Points>
  );
}

function LightCone() {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.material.opacity = 0.03 + Math.abs(Math.sin(t * 1.3)) * 0.05;
  });

  return (
    <mesh ref={ref} position={[0, -350, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[380, 800, 64]} /> 
      <meshBasicMaterial color={"#ff00ff"} transparent opacity={0.03} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

function useBackgroundAudio() {
  useEffect(() => {
    const audio = new Audio(songSrc);
    audio.loop = true;
    audio.volume = 0.55;
    const tryPlay = () => audio.play().catch(() => {});
    tryPlay();

    const onFirst = () => {
      tryPlay();
      window.removeEventListener("pointerdown", onFirst);
    };
    window.addEventListener("pointerdown", onFirst);

    return () => {
      audio.pause();
      window.removeEventListener("pointerdown", onFirst);
    };
  }, []);
}
*/


import React, { useRef, useMemo, useEffect, Suspense } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Points, PointMaterial, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import imgSrc from "./assets/dadu_si_babygirl.png";
import songSrc from "./assets/our_song.mp3";

/* -------------------- Configurări generale -------------------- */
const CAMERA_Z = 1200;
const CAMERA_FOV = 55;
const SAMPLE_STEP = 2;
const DEPTH_SCALE = 28;
const GLOW_SIZE = 6.7;
const CORE_POINT_SIZE = 2.2;

export default function Hologram() {
  useBackgroundAudio();

  return (
    <Canvas
      camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV, near: 0.1, far: 4000 }}
      style={{ width: "100vw", height: "100vh", background: "#000" }}
    >
      <ambientLight intensity={0.25} />
      <pointLight position={[0, 160, 300]} intensity={1.4} color={"#a0f0ff"} />

      <Suspense fallback={null}>
        <HoloPoints />
        <FloatingParticles />
        <RedHeartsParticles />
        <FallingHeartParticles count={800} radius={600} />
        <LightConeMist />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={400}
        maxDistance={3000}
        minPolarAngle={Math.PI / 2 - 1.2}
        maxPolarAngle={Math.PI / 2 + 1.2}
      />
    </Canvas>
  );
}

/* -------------------- HoloPoints -------------------- */
function HoloPoints() {
  const texture = useLoader(THREE.TextureLoader, imgSrc);
  const groupRef = useRef();

  const { positions, colors } = useMemo(() => {
    if (!texture || !texture.image) return { positions: new Float32Array(), colors: new Float32Array() };

    const cw = 500;
    const ch = Math.round((texture.image.height / texture.image.width) * cw);

    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(texture.image, 0, 0, cw, ch);
    const data = ctx.getImageData(0, 0, cw, ch).data;

    let minL = 255, maxL = 0;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const i = (y * cw + x) * 4;
        const a = data[i + 3];
        if (a < 30) continue;
        const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
        minL = Math.min(minL, lum);
        maxL = Math.max(maxL, lum);
      }
    }
    if (minL >= maxL) { minL = 0; maxL = 255; }

    const posArr = [];
    const colArr = [];
    for (let y = 0; y < ch; y += SAMPLE_STEP) {
      for (let x = 0; x < cw; x += SAMPLE_STEP) {
        const i = (y * cw + x) * 4;
        const a = data[i + 3];
        if (a < 30) continue;

        let lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
        lum = (lum - minL) / (maxL - minL + 1e-9);
        lum = THREE.MathUtils.clamp(lum, 0, 1);

        const z = (lum - 0.5) * DEPTH_SCALE;
        const px = x - cw / 2;
        const py = ch / 2 - y;
        posArr.push(px, py, z);

        const magenta = [1.0, 0.05, 0.65];
        const cyanish = [0.45, 0.95, 1.0];
        const mixToCyan = lum;
        const r = THREE.MathUtils.lerp(magenta[0], cyanish[0], mixToCyan);
        const g = THREE.MathUtils.lerp(magenta[1], cyanish[1], mixToCyan);
        const b = THREE.MathUtils.lerp(magenta[2], cyanish[2], mixToCyan);
        const finalR = THREE.MathUtils.lerp(r, data[i]/255, 0.55);
        const finalG = THREE.MathUtils.lerp(g, data[i+1]/255, 0.55);
        const finalB = THREE.MathUtils.lerp(b, data[i+2]/255, 0.55);
        colArr.push(finalR, finalG, finalB);
      }
    }
    return { positions: new Float32Array(posArr), colors: new Float32Array(colArr) };
  }, [texture]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t * 0.12) * 0.06;
    groupRef.current.rotation.z = Math.sin(t * 0.07) * 0.02;
    const s = 1 + Math.sin(t * 0.9) * 0.008;
    groupRef.current.scale.set(s, s, s);
  });

  return (
    <group ref={groupRef}>
      <Points positions={positions} colors={colors}>
        <PointMaterial vertexColors size={CORE_POINT_SIZE} sizeAttenuation transparent opacity={0.98} depthWrite={false} blending={THREE.AdditiveBlending} />
      </Points>
      <Points positions={positions} colors={colors}>
        <PointMaterial vertexColors size={GLOW_SIZE} sizeAttenuation transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} />
      </Points>
    </group>
  );
}

/* -------------------- FloatingParticles -------------------- */
function FloatingParticles() {
  const ref = useRef();
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 900; i++) {
      arr.push(THREE.MathUtils.randFloatSpread(1600), THREE.MathUtils.randFloatSpread(1200) - 200, THREE.MathUtils.randFloatSpread(1000));
    }
    return new Float32Array(arr);
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.y += 10 * delta;
    if (ref.current.position.y > 700) ref.current.position.y = -700;
  });

  return (
    <Points ref={ref} positions={particles}>
      <PointMaterial size={1.4} color={"#ff77dd"} opacity={0.5} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </Points>
  );
}

/* -------------------- Red Heart Particles -------------------- */
function RedHeartsParticles() {
  const ref = useRef();
  const hearts = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 450; i++) {
      arr.push(
        THREE.MathUtils.randFloatSpread(1000),
        THREE.MathUtils.randFloatSpread(900),
        THREE.MathUtils.randFloatSpread(1000)
      );
    }
    return new Float32Array(arr);
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.03;
    ref.current.rotation.x += delta * 0.01;
    ref.current.position.y += delta * 8;
    if (ref.current.position.y > 500) ref.current.position.y = -500;
  });

  return (
    <Points ref={ref} positions={hearts}>
      <PointMaterial
        size={15.5}
        color={"#ff0000"}
        opacity={0.75}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

/* -------------------- Falling Heart Particles -------------------- */
function FallingHeartParticles({ count = 800, radius = 600 }) {
  const ref = useRef();
  const hearts = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = radius * (0.5 + Math.random() * 0.5);
      const x = Math.cos(angle) * r;
      const y = Math.random() * 800 - 400;
      const z = Math.sin(angle) * r;
      arr.push(x, y, z);
    }
    return new Float32Array(arr);
  }, [count, radius]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const positions = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
      positions[i + 1] -= delta * 40;
      if (positions[i + 1] < -400) positions[i + 1] = 400;
      positions[i] += Math.sin(positions[i + 1] * 0.01) * 1.0 * delta;
      positions[i + 2] += Math.cos(positions[i + 1] * 0.01) * 1.0 * delta;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <Points ref={ref} positions={hearts}>
      <PointMaterial
        size={13}
        color={"#ff0000"}
        opacity={0.7}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

/* -------------------- Misty Light Cone -------------------- */
function LightConeMist() {
  const ref = useRef();

  const vertexShader = `
    varying float vHeight;
    void main() {
      vHeight = position.y;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    varying float vHeight;
    void main() {
      // normalize local Y: -650 -> 0 , +650 -> 1
      float alpha = smoothstep(-650.0, 650.0, vHeight) * 0.6;
      vec3 color = mix(vec3(1.0,0.0,1.0), vec3(1.0,0.3,0.0), (vHeight + 650.0) / 1300.0);
      gl_FragColor = vec4(color, alpha);
      if(gl_FragColor.a < 0.01) discard; // opțional, pentru performanță
    }
  `;

  return (
    <mesh ref={ref} position={[0, -550, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[680, 1300, 200, 1, true]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}


/* -------------------- Background Audio -------------------- */
function useBackgroundAudio() {
  useEffect(() => {
    const audio = new Audio(songSrc);
    audio.loop = true;
    audio.volume = 0.55;
    const tryPlay = () => audio.play().catch(() => {});
    tryPlay();
    const onFirst = () => {
      tryPlay();
      window.removeEventListener("pointerdown", onFirst);
    };
    window.addEventListener("pointerdown", onFirst);

    return () => {
      audio.pause();
      window.removeEventListener("pointerdown", onFirst);
    };
  }, []);
}
