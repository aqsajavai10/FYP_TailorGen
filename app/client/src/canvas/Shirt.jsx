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
  const decalRef = useRef();

  const [dragging, setDragging] = useState(false);
  const [lastX, setLastX] = useState(0);
  const [draggingLogo, setDraggingLogo] = useState(false);
  const [lastLogoX, setLastLogoX] = useState(0);
  const [lastLogoY, setLastLogoY] = useState(0);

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
    // Check if clicking on logo (right-click or specific key)
    if (e.button === 2 || e.ctrlKey || e.metaKey) {
      setDraggingLogo(true);
      setLastLogoX(e.clientX);
      setLastLogoY(e.clientY);
    } else {
      setDragging(true);
      setLastX(e.clientX);
    }
  };

  const handlePointerUp = () => {
    setDragging(false);
    setDraggingLogo(false);
  };

  const handlePointerMove = (e) => {
    if (draggingLogo && decalRef.current) {
      // Move logo horizontally (X) and vertically (Y)
      const deltaX = (e.clientX - lastLogoX) * 0.001;
      const deltaY = (e.clientY - lastLogoY) * -0.001; // Invert Y for intuitive movement

      const newPosition = [...shirtState.logoPosition];
      newPosition[0] += deltaX; // Move left/right
      newPosition[1] += deltaY; // Move up/down

      state.shirt.logoPosition = newPosition;
      setLastLogoX(e.clientX);
      setLastLogoY(e.clientY);
    } else if (dragging && shirtRef.current) {
      const deltaX = e.clientX - lastX;
      shirtRef.current.rotation.y += deltaX * 0.01;
      setLastX(e.clientX);
    }
  };

  return (
    <group
  ref={shirtRef}
  scale={[3.0, 3.0, 3.0]}
  rotation={[0, 0.05, 0]}   // ✅ face front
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
            ref={decalRef}
            position={shirtState.logoPosition}
            rotation={[0, 0, 0]}
            scale={shirtState.logoScale}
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
