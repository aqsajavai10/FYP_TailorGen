import React from 'react';
import TryOnSystem from './TryOnSystem';

const VirtualTryOn = ({ position = [0, 0, 0], scale = 1 }) => {
  return (
    <group position={position} scale={scale}>
      <TryOnSystem />
    </group>
  );
};

export default VirtualTryOn;
