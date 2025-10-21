import React, { useEffect, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

const HumanModel = ({ scale = 1, position = [0, -1, 0], onLoad }) => {
  const groupRef = useRef();
  const { scene } = useGLTF("/joe__realistic_human_3d_model.glb");

  useEffect(() => {
    if (!scene || !groupRef.current) return;

    const clonedScene = scene.clone();

    // Compute bounds to center the model
    const box = new THREE.Box3().setFromObject(clonedScene);
    const center = box.getCenter(new THREE.Vector3());
    clonedScene.position.sub(center);

    groupRef.current.add(clonedScene);

    if (onLoad) onLoad(clonedScene);

    return () => {
      groupRef.current?.remove(clonedScene);
    };
  }, [scene, onLoad]);

  return <group ref={groupRef} position={position} scale={scale} />;
};

export default HumanModel;
