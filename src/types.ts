import type { HttpRequest, HttpResponse } from "uWebSockets.js";

export type NextFunction = (err?: any) => void;

export type Handler = (req: Request, res: Response, next: NextFunction) => any;

export type ErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => any;

export type Middleware = Handler | ErrorHandler;

export interface RouteLayer {
  method?: string; // undefined means any (for app.use)
  path: string;
  keys: string[] | false;
  pattern: RegExp;
  handler: Handler | Handler[]; // can be array
  isMiddleware: boolean;
}

export interface Request extends HttpRequest {
  params: Record<string, string>;
  query: Record<string, string | string[]>;
  path: string;
  originalUrl: string;
  method: string;
  headers: Record<string, string | string[] | undefined>;
  body?: any;
  app?: any;
  [key: string]: any;
}

export interface Response extends HttpResponse {
  statusCode: number;
  locals: Record<string, any>;
  status(code: number): Response;
  set(field: string, value: string): Response;
  header(field: string, value: string): Response;
  get(field: string): string | undefined;
  send(body?: any): Response;
  json(body: any): Response;
  end(body?: any): Response;
  type(type: string): Response;
  redirect(url: string, status?: number): void;
}
