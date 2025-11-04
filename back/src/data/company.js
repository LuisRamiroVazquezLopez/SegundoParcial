import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, '../assets');

export const company = {
  name: 'Certificaciones Computologos',
  slogan: 'Certifica tu talento, programa tu éxito.',
  city: 'Aguascalientes',
  instructorName: 'Luis Ramiro Vázquez Lopez',
  ceoName: 'Santiago Gabriel Rentería',
  assets: {
    logoPath: path.join(assetsDir, 'logo.png'),
    instructorSignPath: path.join(assetsDir, 'instructor-sign.png'),
    ceoSignPath: path.join(assetsDir, 'ceo-sign.png')
  }
};
