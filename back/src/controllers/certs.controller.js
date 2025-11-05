import dayjs from 'dayjs';
import { certifications } from '../data/certifications.js';
import { users } from '../data/users.js';
import { attempts } from '../data/attempts.js';
import { generateCertificatePDF } from '../utils/pdf.js';

export function list(req, res) {
  res.json({ certifications });
}

export function time(req, res) {
  const { certId } = req.body || {};
  const cert = certifications.find(c => c.id === certId);
  if (!cert) return res.status(404).json({ error: 'Certificación no encontrada' });
  res.json({ durationMinutes: cert.durationMinutes });
}

export function pay(req, res) {
  const { certId } = req.body || {};
  const user = users.find(u => u.id === req.userId);
  const cert = certifications.find(c => c.id === certId);
  if (!user || !cert) return res.status(404).json({ error: 'Datos inválidos' });
  if (!cert.enabled) return res.status(400).json({ error: 'Certificación no disponible aún' });
  if (user.paidCertIds.includes(certId)) {
    return res.status(400).json({ error: 'Ya se encuentra pagado' });
  }
  user.paidCertIds.push(certId);
  res.json({ ok: true, message: 'Pago registrado' });
}

export function downloadPdf(req, res) {
  const attemptId = req.params.attemptId;
  const attempt = attempts.find(a => a.id === attemptId);
  if (!attempt) return res.status(404).json({ error: 'Intento no encontrado' });
  if (attempt.userId !== req.userId) return res.status(403).json({ error: 'Prohibido' });
  if (!attempt.result || !attempt.result.passed) {
    return res.status(400).json({ error: 'Solo disponible si aprobaste' });
  }
  const cert = certifications.find(c => c.id === attempt.certId);
  const user = users.find(u => u.id === attempt.userId);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="certificado-${attempt.id}.pdf"`);

  const doc = generateCertificatePDF({ attempt, cert, user, date: dayjs() });
  doc.pipe(res);
  doc.end();
}
