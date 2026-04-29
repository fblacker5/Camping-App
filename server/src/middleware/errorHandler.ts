import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error & { statusCode?: number; code?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode ?? 500;
  const code = err.code ?? 'INTERNAL_ERROR';

  console.error(`[${code}] ${err.message}`, err.stack);

  res.status(statusCode).json({
    message: err.message || 'An unexpected error occurred',
    code,
    statusCode,
  });
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ message: 'Route not found', code: 'NOT_FOUND', statusCode: 404 });
}
