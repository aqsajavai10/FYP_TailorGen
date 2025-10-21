import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import { useSnapshot } from 'valtio';

import state from '../store';

const CameraRig = ({ children }) => {
  const groupRef = useRef();
  const snap = useSnapshot(state);

  useFrame((state, delta) => {
    // Don't modify camera in try-on mode
    if (snap.tryOnMode) {
      // Reset rotation to neutral when in try-on mode
      groupRef.current.rotation.set(0, 0, 0);
      return;
    }

    const isBreakpoint = window.innerWidth <= 1260;
    const isMobile = window.innerWidth <= 600;

    // set the initial position of the model
    let targetPosition = [-0.2, 0, 2];
    if (snap.intro) {
      if (isBreakpoint) {
        targetPosition = [0, 0, 2];
      }
      if (isMobile) {
        targetPosition = [0, 0.2, 2.5];
      }
    } else {
      if (isMobile) {
        targetPosition = [0, 0.2, 2.5];
      } else {
        targetPosition = [0, 0, 2];
      }
    }

    // set model camera position (disabled - use Canvas camera prop instead)
    // easing.damp3(state.camera.position, targetPosition, 0.25, delta);

    // set the model rotation smoothly
    easing.dampE(
      groupRef.current.rotation,
      [state.pointer.y / 10, -state.pointer.x / 5, 0],
      0.25,
      delta,
    );
  });

  return (
    <group ref={groupRef}>
      {children}
    </group>
  );
};

export default CameraRig;
