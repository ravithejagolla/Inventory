export function errorHandler(error: any, _req: any, res: any, _next: any) {
  console.error(error);
  if (error.status) return res.status(error.status).json({ error: error.message });
  res.status(500).json({ error: 'Internal server error' });
}
