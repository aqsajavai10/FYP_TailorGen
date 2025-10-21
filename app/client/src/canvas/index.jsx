import { Canvas } from '@react-three/fiber';
import { Environment, Center } from '@react-three/drei';

import Backdrop from './Backdrop';
import CameraRig from './CameraRig';
import VirtualTryOn from './VirtualTryOn';
import VirtualTryOnImg from './VirtualTryOnImg';
import ImageToVideo from './ImageToVideo';
import Shirt from "./Shirt";
import Hoodie from "./Hoodie";
import { useSnapshot } from "valtio";
import state from "../store";

const CanvasModel = () => {
  const snap = useSnapshot(state);

  // Adjust this to control size and position
  const modelScale = 0.52;
  const modelPosition = [-0.01, 0.153, 0.1]; // move up: increase Y (0.3 → a bit higher)

  // Show VirtualTryOnImg when in image try-on mode
  if (snap.showVirtualTryOnImg) {
    return <VirtualTryOnImg />;
  }

  // Show ImageToVideo when in image to video mode
  if (snap.showImageToVideo) {
    return <ImageToVideo />;
  }

  return (
    <div className="w-full h-full bg-gray-900">
      <Canvas
      shadows
      // 👇 FIX APPLIED HERE: Lower Y (from 1.5 to 0) for a head-on view, and adjust Z (from 2.5 to 3) to frame the model.
      camera={{ position: [0, 0, 3], fov: 35 }} 
      gl={{ preserveDrawingBuffer: true, alpha: true }}
      className="w-full h-full transition-all ease-in relative z-10"
      style={{ width: '100%', height: '100%' }}
    >
        <ambientLight intensity={1} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <pointLight position={[-5, 5, 5]} intensity={0.5} />
        {snap.tryOnMode ? null : <Environment preset="city" />}
        
        <CameraRig>
          <Center position={[0, 0, 0]}>
            {snap.tryOnMode ? (
              <VirtualTryOn scale={modelScale} position={modelPosition} />
            ) : (
              <group scale={[modelScale, modelScale, modelScale]} position={modelPosition}>
                {snap.selectedModel === "shirt" ? <Shirt /> : <Hoodie />}
              </group>
            )}
          </Center>
        </CameraRig>
      </Canvas>
    </div>
  );
};

export default CanvasModel;
