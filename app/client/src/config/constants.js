import { swatch, fileIcon, ai, logoShirt, stylishShirt } from "../assets";

export const EditorTabs = [
  {
    name: "colorpicker",
    icon: swatch,
    label: "Color Picker",
  },
  {
    name: "filepicker",
    icon: fileIcon,
    label: "File Picker",
  },
  {
    name: "aipicker",
    icon: ai,
    label: "AI Picker",
  },
];

export const FilterTabs = [
  {
    name: "logoShirt",
    icon: logoShirt,
  },
  {
    name: "stylishShirt",
    icon: stylishShirt,
  },
];

export const DecalTypes = {
  logo: {
    stateProperty: "logoDecal",
    filterTab: "logoShirt",
  },
  full: {
    stateProperty: "fullDecal",
    filterTab: "stylishShirt",
  },
};

// Next.js exposes env vars prefixed with NEXT_PUBLIC_ at build time
// Use a safe fallback so the app doesn't crash if the env is missing
export const serverUrl =
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SERVER_URL) || "";
