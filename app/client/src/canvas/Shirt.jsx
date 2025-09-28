import React, { useRef, useState } from 'react';
import { easing } from 'maath';
import { useSnapshot } from 'valtio';
import { useFrame } from '@react-three/fiber';
import { Decal, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import state from '../store';

const Shirt = () => {
  const snap = useSnapshot(state);
  const shirtState = snap.shirt;
  const { nodes } = useGLTF('/customizer/shirt_baked.glb');
  const shirtRef = useRef();
  const shirtMaterialRef = useRef();

  const [dragging, setDragging] = useState(false);
  const [lastX, setLastX] = useState(0);

  // ✅ Safe loading: only call useTexture when decal is a valid string
  const logoTexture = shirtState.logoDecal
    ? useTexture(shirtState.logoDecal)
    : null;

  const fullTexture = shirtState.fullDecal
    ? useTexture(shirtState.fullDecal)
    : null;

  useFrame((_, delta) => {
    if (shirtMaterialRef.current) {
      easing.dampC(shirtMaterialRef.current.color, shirtState.color, 0.25, delta);
    }
  });

  const handlePointerDown = (e) => {
    setDragging(true);
    setLastX(e.clientX);
  };
  const handlePointerUp = () => setDragging(false);
  const handlePointerMove = (e) => {
    if (dragging && shirtRef.current) {
      const deltaX = e.clientX - lastX;
      shirtRef.current.rotation.y += deltaX * 0.01;
      setLastX(e.clientX);
    }
  };

  return (
    <group
      ref={shirtRef}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
    >
      <mesh castShadow geometry={nodes.T_Shirt_male.geometry} dispose={null}>
        <meshStandardMaterial
          ref={shirtMaterialRef}
          color={shirtState.color}
          roughness={1}
          metalness={0}
          side={THREE.DoubleSide}
        />

        {/* ✅ Only render Decal if texture exists */}
        {shirtState.isFullTexture && fullTexture && (
          <Decal
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
            scale={1}
            map={fullTexture}
          />
        )}

        {shirtState.isLogoTexture && logoTexture && (
          <Decal
            position={[0, 0.04, 0.15]}
            rotation={[0, 0, 0]}
            scale={0.15}
            map={logoTexture}
            anisotropy={16}
            depthTest={false}
            depthWrite={true}
          />
        )}
      </mesh>
    </group>
  );
};

export default Shirt;
