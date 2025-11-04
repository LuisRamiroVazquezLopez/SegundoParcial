import crypto from 'crypto';
import { users } from '../data/users.js';
import { sessions } from '../data/sessions.js';

export function login(req, res) {
  const body = req.body || {};
  const account = body.account || body.cuenta;
  const password = body.password || body.contrasena || body['contraseña'];

  if (!account || !password) {
    return res.status(400).json({
      error: "Faltan campos obligatorios: 'cuenta'/'account' y 'contrasena'/'password'",
      ejemplo: { cuenta: 'gina', contrasena: '1234' }
    });
  }

  const user = users.find(u => (u.account === account || u.cuenta === account) && (u.password === password || u.contrasena === password));
  if (!user) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  const token = crypto.randomUUID();
  sessions.push({ token, userId: user.id });
  const { password: _p, contrasena: _c, ...safeUser } = user;
  // Log en la consola del servidor
  console.log(`[LOGIN] Usuario '${user.account || user.cuenta}' inició sesión - Token: ${token} - ${new Date().toLocaleString()}`);
  // Respuesta en el mismo tono que el proyecto de referencia
  res.json({ mensaje: 'Acceso permitido', usuario: { cuenta: user.account || user.cuenta }, token });
}

export function logout(req, res) {
  const auth = req.headers['authorization'] || '';
  const token = auth.split(' ')[1];
  if (token) {
    const idx = sessions.findIndex(s => s.token === token);
    if (idx !== -1) sessions.splice(idx, 1);
  }
  res.json({ mensaje: 'Sesión cerrada correctamente' });
}
