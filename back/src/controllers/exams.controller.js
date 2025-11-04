import crypto from 'crypto';
import { users } from '../data/users.js';
import { certifications } from '../data/certifications.js';
import { questionsBank } from '../data/questions.js';
import { attempts } from '../data/attempts.js';
import { shuffle } from '../utils/shuffle.js';

export function start(req, res) {
  const { certId } = req.body || {};
  const user = users.find(u => u.id === req.userId);
  const cert = certifications.find(c => c.id === certId);
  if (!user || !cert) return res.status(404).json({ error: 'Datos inválidos' });
  if (!cert.enabled) return res.status(400).json({ error: 'Certificación no disponible aún' });
  if (!user.paidCertIds.includes(certId)) {
    return res.status(403).json({ error: 'Debe realizar el pago antes de iniciar' });
  }
  if (user.attemptedCertIds.includes(certId)) {
    return res.status(400).json({ error: 'El examen solo se puede aplicar una vez' });
  }

  const bank = questionsBank[certId] || [];
  if (bank.length < 16) return res.status(500).json({ error: 'Banco insuficiente' });

  const indices = Array.from({ length: bank.length }, (_, i) => i);
  shuffle(indices);
  const selected = indices.slice(0, 8).map(i => bank[i]);

  const qForClient = selected.map(q => {
    const order = Array.from({ length: q.options.length }, (_, i) => i);
    shuffle(order);
    const options = order.map(i => q.options[i]);
    return {
      id: q.id,
      text: q.text,
      options,
      order
    };
  });

  const attempt = {
    id: crypto.randomUUID(),
    userId: user.id,
    certId,
    questions: qForClient.map(({ id, order }) => ({ id, order })),
    createdAt: Date.now(),
    result: null
  };
  attempts.push(attempt);

  res.json({
    attemptId: attempt.id,
    user: { id: user.id, fullName: user.fullName },
    cert: { id: cert.id, name: cert.name, minScore: cert.minScore, durationMinutes: cert.durationMinutes },
    questions: qForClient.map(({ id, text, options }) => ({ id, text, options }))
  });
}

export function submit(req, res) {
  const { attemptId, answers } = req.body || {};
  const attempt = attempts.find(a => a.id === attemptId);
  if (!attempt) return res.status(404).json({ error: 'Intento no encontrado' });
  if (attempt.userId !== req.userId) return res.status(403).json({ error: 'Prohibido' });
  if (attempt.result) return res.status(400).json({ error: 'Este intento ya fue calificado' });

  const bank = questionsBank[attempt.certId];
  let correct = 0;
  const total = attempt.questions.length;

  for (const answer of answers || []) {
    const qMeta = attempt.questions.find(q => q.id === answer.questionId);
    if (!qMeta) continue;
    const q = bank.find(b => b.id === qMeta.id);
    if (!q) continue;
    // answer.optionIndex corresponde al índice de la opción barajada
    const originalIndex = qMeta.order[answer.optionIndex];
    if (originalIndex === q.correctIndex) correct += 1;
  }

  const score = Math.round((correct / total) * 100);
  const cert = certifications.find(c => c.id === attempt.certId);
  const passed = score >= cert.minScore;

  attempt.result = { score, correct, total, passed, submittedAt: Date.now() };
  const user = users.find(u => u.id === attempt.userId);
  if (!user.attemptedCertIds.includes(attempt.certId)) user.attemptedCertIds.push(attempt.certId);

  res.json({ score, correct, total, passed, minScore: cert.minScore });
}
