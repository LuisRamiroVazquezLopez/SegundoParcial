import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.routes.js';
import certsRoutes from './routes/certs.routes.js';
import examsRoutes from './routes/exams.routes.js';
import contactRoutes from './routes/contact.routes.js';
import { ensureAssets } from './utils/ensureAssets.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS estilo proyecto de referencia: permitir orígenes específicos (live server 5500)
const ALLOWED_ORIGINS = [
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:3000',
  'http://100.127.151.69:5500'
];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS: ' + origin));
  },
  methods: ['GET','POST','PUT','DELETE','PATCH'],
  optionsSuccessStatus: 200
}));

app.use(express.json());

// Assets (para PDF)
ensureAssets(path.join(__dirname, 'assets'));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/certs', certsRoutes);
app.use('/api/exams', examsRoutes);
app.use('/api/contact', contactRoutes);

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
