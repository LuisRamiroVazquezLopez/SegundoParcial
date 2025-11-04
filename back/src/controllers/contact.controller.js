import { contacts } from '../data/contacts.js';

export function sendContact(req, res) {
  const { name, email, message } = req.body || {};
  const entry = { name, email, message, createdAt: Date.now() };
  contacts.push(entry);
  console.log('CONTACTO NUEVO:', entry);
  res.json({ ok: true });
}
