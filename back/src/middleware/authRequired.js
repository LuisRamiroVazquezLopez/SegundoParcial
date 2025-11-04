import { sessions } from '../data/sessions.js';

export function authRequired(req, res, next) {
  const auth = req.headers['authorization'] || '';
  const [scheme, token] = auth.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const session = sessions.find(s => s.token === token);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.userId = session.userId;
  next();
}
