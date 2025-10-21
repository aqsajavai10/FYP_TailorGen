import React, { useEffect, useRef } from "react";
import { useGLTF, useTexture, Decal } from "@react-three/drei";
import * as THREE from "three";
import { useSnapshot } from "valtio";
import HumanModel from "./HumanModel";
import state from "../store";

const TryOnSystem = ({ position = [0, 0, 0], scale = 1 }) => {
  const snap = useSnapshot(state);
  const groupRef = useRef();
  const shirtRef = useRef();
  const humanRef = useRef();

  const shirt = useGLTF("/customizer/shirt_baked.glb");

  // 🧩 Load textures dynamically
  const logoTexture = snap.shirt.logoDecal ? useTexture(snap.shirt.logoDecal) : null;
  const fullTexture = snap.shirt.fullDecal ? useTexture(snap.shirt.fullDecal) : null;

  // ✅ Human scale tuning for this model
  const modelScale = 1.9;

  // 🧍 Handle when human model is loaded
  const handleHumanLoaded = (humanScene) => {
    humanRef.current = humanScene;

    // Find the correct upper-body bone (handles Mixamo/Blender naming)
    const upperBody =
      humanScene.getObjectByName("Spine2") ||
      humanScene.getObjectByName("Spine") ||
      humanScene.getObjectByName("Chest") ||
      humanScene.getObjectByName("mixamorigSpine2") ||
      humanScene;

    if (shirtRef.current && upperBody) {
      upperBody.add(shirtRef.current);

      // ⚙️ Alignment offset tuning (specific to joe__realistic_human_3d_model.glb)
      shirtRef.current.position.set(0, 1.2, 0.05);
      shirtRef.current.rotation.set(0, Math.PI, 0);
      shirtRef.current.scale.set(1.1, 0.95, 1.1);

    }
  };

  // 👕 Prepare shirt model with textures + material
  useEffect(() => {
    if (!shirt.scene || !shirtRef.current) return;

    // Clear previous shirt meshes
    while (shirtRef.current.children.length > 0) {
      shirtRef.current.remove(shirtRef.current.children[0]);
    }

    const shirtClone = shirt.scene.clone();

    shirtClone.traverse((child) => {
      if (child.isMesh) {
        // Apply base material with color or full texture
        child.material = new THREE.MeshStandardMaterial({
          color: snap.shirt.isFullTexture ? "#ffffff" : snap.shirt.color || "#ffffff",
          map: snap.shirt.isFullTexture ? fullTexture : null,
          roughness: 0.8,
          metalness: 0.1,
          side: THREE.DoubleSide,
        });

        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    shirtRef.current.add(shirtClone);
  }, [shirt.scene, snap.shirt.color, snap.shirt.isFullTexture, fullTexture, logoTexture]);

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <HumanModel scale={modelScale} onLoad={handleHumanLoaded} />
      <group ref={shirtRef} />
    </group>
  );
};

export default TryOnSystem;
