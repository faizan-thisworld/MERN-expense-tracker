import { ZodError } from 'zod';

// Express 5 forwards errors from async handlers here.
export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return res.status(400).json({ error: 'Invalid input', details });
  }
  if (err.code === 11000) return res.status(409).json({ error: 'That record already exists' });

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : err.message });
}
