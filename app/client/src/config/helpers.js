export const downloadCanvasToImage = () => {
  const canvas = document.querySelector("canvas");
  if (!canvas) return;

  const dataURL = canvas.toDataURL();
  const link = document.createElement("a");

  link.href = dataURL;
  link.download = "canvas.png";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const reader = (file) =>
  new Promise((resolve, reject) => {
    const fileReader = new FileReader();
    fileReader.onload = () => resolve(fileReader.result);
    fileReader.onerror = (error) => reject(error);
    fileReader.readAsDataURL(file);
  });

export const getContrastingColor = (color) => {
  if (!color) {
    console.warn("⚠️ getContrastingColor: received undefined color");
    return "black"; // fallback
  }

  if (typeof color !== "string") {
    console.warn("⚠️ getContrastingColor: expected string but got:", color);
    return "black"; // fallback
  }

  // Ensure the string is a valid hex
  const hex = color.startsWith("#") ? color.slice(1) : color;
  if (hex.length !== 6) {
    console.warn("⚠️ getContrastingColor: invalid hex color:", color);
    return "black";
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 128 ? "black" : "white";
};
