const fs = require('fs');
const width = 800;
const height = 800;

function generateBlob() {
  const points = [];
  const numPoints = 5 + Math.floor(Math.random() * 4);
  const radius = 40 + Math.random() * 60;
  const cx = Math.random() * width;
  const cy = Math.random() * height;
  
  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2;
    const r = radius * (0.6 + Math.random() * 0.8);
    points.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r
    });
  }
  
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    const p3 = points[(i + 2) % points.length];
    
    const cp1x = p1.x + (p2.x - points[(i - 1 + points.length) % points.length].x) * 0.2;
    const cp1y = p1.y + (p2.y - points[(i - 1 + points.length) % points.length].y) * 0.2;
    
    const cp2x = p2.x - (p3.x - p1.x) * 0.2;
    const cp2y = p2.y - (p3.y - p1.y) * 0.2;
    
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  d += ' Z';
  return d;
}

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
svg += `<rect width="${width}" height="${height}" fill="#FCFAFA"/>`;

const colors = ['#F9E2E8', '#F1A3B8', '#E6E6FA', '#D6CADD', '#F5EBE6', '#F0E6D2'];

for (let i = 0; i < 40; i++) {
  const d = generateBlob();
  const stroke = colors[Math.floor(Math.random() * colors.length)];
  const strokeWidth = 8 + Math.random() * 12;
  svg += `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" opacity="0.6" />`;
}

svg += `</svg>`;

fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/pattern.svg', svg);
console.log('SVG generated');
