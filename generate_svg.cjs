const fs = require('fs');
const width = 1000;
const height = 1000;

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
svg += `<rect width="${width}" height="${height}" fill="#FCFAFA"/>`;

const colors = ['#EAE0DB', '#EFE4DF', '#F2EBE5', '#EBE2DC', '#F4E8E9', '#EAD8D4'];

function shiftPath(d, dx, dy) {
  return d.replace(/([MCLZ])([^MCLZ]*)/g, (match, cmd, coords) => {
    if (cmd === 'Z') return 'Z';
    const pairs = coords.trim().split(/[, ]+/).filter(x=>x!=="").map(Number);
    let newCoords = '';
    for (let i = 0; i < pairs.length; i += 2) {
      newCoords += `${pairs[i] + dx} ${pairs[i+1] + dy} `;
    }
    return cmd + ' ' + newCoords.trim() + ' ';
  });
}

// Draw groups of wavy lines to simulate topographic contours
for (let group = 0; group < 10; group++) {
  const stroke = colors[Math.floor(Math.random() * colors.length)];
  const numLines = 15 + Math.floor(Math.random() * 25);
  
  // Base bezier curve points
  const p0 = { x: Math.random() * width, y: Math.random() * height };
  const p1 = { x: p0.x + (Math.random() - 0.5) * 1200, y: p0.y + (Math.random() - 0.5) * 1200 };
  const p2 = { x: p1.x + (Math.random() - 0.5) * 1200, y: p1.y + (Math.random() - 0.5) * 1200 };
  const p3 = { x: p2.x + (Math.random() - 0.5) * 1200, y: p2.y + (Math.random() - 0.5) * 1200 };
  
  // Direction of the offset
  const angle = Math.random() * Math.PI * 2;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  
  for (let i = 0; i < numLines; i++) {
    // Variable spacing to simulate contour compression
    const offset = i * 16 + Math.sin(i * 0.4) * 8;
    
    // Vary the control points slightly to make them look like topographic lines that compress/expand
    const d = `M ${p0.x + dx * offset} ${p0.y + dy * offset} C ${p1.x + dx * offset * 1.15} ${p1.y + dy * offset * 0.85}, ${p2.x + dx * offset * 0.85} ${p2.y + dy * offset * 1.15}, ${p3.x + dx * offset} ${p3.y + dy * offset}`;
    
    const strokeWidth = 1.5 + Math.random() * 1.5;
    
    const offsets = [
        [0, 0], [width, 0], [-width, 0],
        [0, height], [width, height], [-width, height],
        [0, -height], [width, -height], [-width, -height]
    ];
    
    for (const [ox, oy] of offsets) {
        const shiftedD = shiftPath(d, ox, oy);
        svg += `<path d="${shiftedD}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="0.6" stroke-linecap="round" />`;
    }
  }
}
svg += `</svg>`;

fs.writeFileSync('public/pattern.svg', svg);
console.log('Topographic SVG generated');
