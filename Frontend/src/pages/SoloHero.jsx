import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, OrbitControls, useGLTF } from "@react-three/drei";
import modelUrl from "../assets/models/Lo.glb?url";
import { useEffect } from "react";
import * as THREE from "three";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Center } from "@react-three/drei";

function Logo() {
  const ref = useRef();
  const { scene } = useGLTF(modelUrl);

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        child.material = new THREE.MeshPhysicalMaterial({
          color: "#181818", // Dark forged steel
          metalness: 1,
          roughness: 0.22,
          clearcoat: 0.35,
          clearcoatRoughness: 0.08,

          reflectivity: 1,
          envMapIntensity: 2.5,

          sheen: 0.3,
          sheenColor: new THREE.Color("#2d2d2d"),

          iridescence: 0,
        });
      }
    });
  }, [scene]);

  return (
    <Float speed={6} floatIntensity={0.2} rotationIntensity={0.05}>
      <Center>
        <primitive ref={ref} object={scene} scale={2} />
      </Center>
    </Float>
  );
}

useGLTF.preload(modelUrl);

export default function SoloHero() {
  return (
    <Canvas
      camera={{ position: [-0.6, 0, 4], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      style={{
        touchAction: "pan-y",
      }}
    >
      <ambientLight intensity={0.4} />
      <hemisphereLight intensity={0.8} groundColor="#0d0d0d" color="#ffffff" />
      <spotLight
        position={[5, 8, 5]}
        angle={0.35}
        intensity={120}
        penumbra={1}
        castShadow
      />
      <pointLight position={[-3, 2, 2]} color="#8b0000" intensity={12} />
      <pointLight position={[3, 2, -2]} color="#4f8cff" intensity={8} />
      <Suspense fallback={null}>
        <Logo />
        <Environment preset="studio" />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate={true}
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={Math.PI / 2}
      />
    </Canvas>
  );
}
