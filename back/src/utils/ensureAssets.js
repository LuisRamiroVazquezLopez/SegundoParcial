import fs from 'fs';
import path from 'path';

// PNGs mínimos embebidos (placeholders)
const PNG_PLACEHOLDER_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAJElEQVR4nO3BMQEAAADCoPVPbQ8HFAAAAAAAAAAAAAAAAAAAAAAAwM8GgAABa7bQzQAAAABJRU5ErkJggg==';

export function ensureAssets(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const files = [
    { name: 'logo.png', data: PNG_PLACEHOLDER_BASE64 },
    { name: 'instructor-sign.png', data: PNG_PLACEHOLDER_BASE64 },
    { name: 'ceo-sign.png', data: PNG_PLACEHOLDER_BASE64 }
  ];
  for (const f of files) {
    const p = path.join(dir, f.name);
    if (!fs.existsSync(p)) fs.writeFileSync(p, Buffer.from(f.data, 'base64'));
  }
}
