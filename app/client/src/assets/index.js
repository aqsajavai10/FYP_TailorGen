import ai from "./ai.png";
import fileIcon from "./file.png";
import swatch from "./swatch.png";
import download from "./download.png";

import logoShirt from "./logo-tshirt.png";
import stylishShirt from "./stylish-tshirt.png";

// Normalize to URL strings so <img src> works whether the import is a string or StaticImageData
const aiUrl = ai && typeof ai === 'object' && 'src' in ai ? ai.src : ai;
const fileIconUrl = fileIcon && typeof fileIcon === 'object' && 'src' in fileIcon ? fileIcon.src : fileIcon;
const swatchUrl = swatch && typeof swatch === 'object' && 'src' in swatch ? swatch.src : swatch;
const downloadUrl = download && typeof download === 'object' && 'src' in download ? download.src : download;
const logoShirtUrl = logoShirt && typeof logoShirt === 'object' && 'src' in logoShirt ? logoShirt.src : logoShirt;
const stylishShirtUrl = stylishShirt && typeof stylishShirt === 'object' && 'src' in stylishShirt ? stylishShirt.src : stylishShirt;

export { aiUrl as ai, fileIconUrl as fileIcon, swatchUrl as swatch, downloadUrl as download, logoShirtUrl as logoShirt, stylishShirtUrl as stylishShirt };
