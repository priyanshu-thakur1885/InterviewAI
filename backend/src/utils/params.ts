import { Request } from 'express';

export function getParamId(req: Request, key = 'id'): string {
  const value = req.params[key];
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}
