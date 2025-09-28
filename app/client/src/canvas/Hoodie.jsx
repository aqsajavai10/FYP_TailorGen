import React, { useRef, useMemo, useState, useEffect } from 'react';
import { easing } from 'maath';
import { useSnapshot } from 'valtio';
import { useFrame } from '@react-three/fiber';
import { Decal, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import state from '../store';

const Hoodie = () => {
  const snap = useSnapshot(state);
  const hoodieState = snap.hoodie;
  const { nodes } = useGLTF('/customizer/hoodie.glb');
  const hoodieRef = useRef();
  const hoodieMaterialRef = useRef();

  const [dragging, setDragging] = useState(false);
  const [lastX, setLastX] = useState(0);

  // use per-model textures (default is transparent data URL so it won't 404)
  const logoTexture = useTexture(hoodieState.logoDecal);
  const fullTexture = useTexture(hoodieState.fullDecal);

  // Configure full texture to behave like T-shirt mapping
  useEffect(() => {
    if (!fullTexture) return;
    fullTexture.wrapS = THREE.RepeatWrapping;
    fullTexture.wrapT = THREE.RepeatWrapping;
    fullTexture.flipY = false;
    fullTexture.repeat.set(1, 1);
    fullTexture.center.set(0.5, 0.5);
    fullTexture.rotation = 0;
    fullTexture.needsUpdate = true;
  }, [fullTexture]);

  useFrame((_, delta) => {
    if (hoodieMaterialRef.current) {
      easing.dampC(hoodieMaterialRef.current.color, hoodieState.color, 0.25, delta);
    }
  });

  const handlePointerDown = (e) => {
    setDragging(true);
    setLastX(e.clientX);
  };
  const handlePointerUp = () => setDragging(false);
  const handlePointerMove = (e) => {
    if (dragging && hoodieRef.current) {
      const deltaX = e.clientX - lastX;
      hoodieRef.current.rotation.y += deltaX * 0.01;
      setLastX(e.clientX);
    }
  };

  // collect all meshes with geometry (hoodie GLB may have multiple submeshes)
  const meshKeys = useMemo(() => {
    if (!nodes) return [];
    return Object.keys(nodes).filter(k => nodes[k] && nodes[k].geometry);
  }, [nodes]);

  if (!meshKeys.length) {
    // if something is very wrong, don't crash
    // console.log('Hoodie nodes:', nodes);
    return null;
  }

  return (
    <group
      ref={hoodieRef}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      scale={[0.01, 0.01, 0.01]}
      position={[0, -0.3, 0]}
    >
      {meshKeys.map((key, idx) => (
        <mesh key={key} castShadow geometry={nodes[key].geometry} dispose={null}>
          <meshStandardMaterial
            ref={idx === 0 ? hoodieMaterialRef : undefined}
            map={hoodieState.isFullTexture ? fullTexture : null}
            color={hoodieState.isFullTexture ? '#ffffff' : hoodieState.color}
            roughness={1}
            metalness={0}
            side={THREE.DoubleSide}
          />
          {hoodieState.isLogoTexture && (
            <Decal
              // right chest, slightly forward, smaller
              position={[0.12, 0.10, 0.17]}
              rotation={[0, 0, 0]}
              scale={0.12}
              map={logoTexture}
              anisotropy={16}
              // ensure it renders on top of strings and folds
              depthTest={false}
              depthWrite={false}
            />
          )}
        </mesh>
      ))}
    </group>
  );
};

export default Hoodie;
