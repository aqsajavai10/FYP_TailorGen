// src/store/index.js
import { proxy } from "valtio";
import fullImg from "../assets/stylish-tshirt.png";
import logoImg from "../assets/react.png";
// In Next.js, importing an image returns a StaticImageData in the browser build.
// Extract the emitted URL string via .src for useTexture to fetch.
const full = (fullImg && typeof fullImg === 'object' && 'src' in fullImg) ? fullImg.src : fullImg;
const logo1 = (logoImg && typeof logoImg === 'object' && 'src' in logoImg) ? logoImg.src : logoImg;

const state = proxy({
  intro: false,
  selectedModel: "shirt",
  tryOnMode: false, // Add default value
  showVirtualTryOnImg: false, // Virtual Try-On with Image mode
  showImageToVideo: false, // Image to Video mode

  // top-level (keeps existing UI working, e.g. ColorPicker that expects state.color)
  color: "#c3bcac",
  isLogoTexture: true,
  isFullTexture: false,
  logoDecal: logo1,
  fullDecal: full,

  // per-model nested state (for independent customization)
  shirt: {
    color: "#c3bcac",
    isLogoTexture: true,
    isFullTexture: false,
    logoDecal: logo1,
    fullDecal: full,
    logoPosition: [0, 0.04, 0.15],
    logoScale: 0.15,
  },
  hoodie: {
    color: "#ffffff",
    isLogoTexture: true,
    isFullTexture: false,
    logoDecal: logo1,
    fullDecal: full,
  },
});

export default state;
