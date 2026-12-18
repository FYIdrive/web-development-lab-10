// SVG-заглушка в виде Data URI — работает даже без файла в public/
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
<rect width="400" height="300" fill="#eef1f6"/>
<rect x="150" y="95" width="100" height="80" rx="10" fill="none" stroke="#9aa5b8" stroke-width="6"/>
<circle cx="178" cy="122" r="10" fill="#9aa5b8"/>
<path d="M158 168 l30 -30 l20 20 l14 -14 l24 24" fill="none" stroke="#9aa5b8" stroke-width="6" stroke-linejoin="round"/>
<text x="200" y="215" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#6b778c">Нет фото</text>
</svg>`;

export const PLACEHOLDER_IMAGE = `data:image/svg+xml,${encodeURIComponent(svg)}`;
