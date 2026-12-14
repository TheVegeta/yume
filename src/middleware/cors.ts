import type { Handler, NextFunction, Request, Response } from "../types";

export interface CorsOptions {
  origin?:
    | string
    | boolean
    | string[]
    | ((origin: string | undefined) => string | undefined | false);
  methods?: string | string[];
  allowedHeaders?: string | string[];
  exposedHeaders?: string | string[];
  credentials?: boolean;
  maxAge?: number;
  optionsSuccessStatus?: number;
}

function toHeaderValue(value?: string | string[]) {
  if (Array.isArray(value)) return value.join(", ");
  return value;
}

function resolveOrigin(
  originOpt: CorsOptions["origin"],
  requestOrigin: string | undefined,
): string | undefined {
  if (originOpt === undefined || originOpt === "*") return "*";
  if (originOpt === true) return requestOrigin || "*";
  if (originOpt === false) return undefined;
  if (typeof originOpt === "string") return originOpt;
  if (Array.isArray(originOpt)) {
    if (requestOrigin && originOpt.includes(requestOrigin))
      return requestOrigin;
    return undefined;
  }
  if (typeof originOpt === "function") {
    const out = originOpt(requestOrigin);
    if (out === false) return undefined;
    return out;
  }
  return undefined;
}

export function cors(options: CorsOptions = {}): Handler {
  if (
    options.credentials &&
    (options.origin === undefined ||
      options.origin === "*" ||
      options.origin === false)
  ) {
    throw new Error(
      'cors: credentials requires a specific origin, origin: true, an allowlist, or a function (not "*" / default / false)',
    );
  }
  const methods =
    toHeaderValue(options.methods) || "GET,HEAD,PUT,PATCH,POST,DELETE";
  const allowedHeaders = toHeaderValue(options.allowedHeaders);
  const exposedHeaders = toHeaderValue(options.exposedHeaders);
  const maxAge = options.maxAge;
  const optionsSuccessStatus = options.optionsSuccessStatus ?? 204;

  return function corsMiddleware(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const requestOrigin =
      (req.headers?.origin as string | undefined) || undefined;
    const origin = resolveOrigin(options.origin, requestOrigin);

    if (options.credentials && origin === "*") {
      throw new Error(
        'cors: credentials cannot be used with origin "*" or default wildcard; set a specific origin or origin: true',
      );
    }

    if (origin) {
      res.set("Access-Control-Allow-Origin", origin);
      // Vary when origin is dynamic/reflected
      if (origin !== "*") res.set("Vary", "Origin");
    }

    if (options.credentials) {
      res.set("Access-Control-Allow-Credentials", "true");
    }

    if (exposedHeaders) {
      res.set("Access-Control-Expose-Headers", exposedHeaders);
    }

    if (req.method === "OPTIONS") {
      res.set("Access-Control-Allow-Methods", methods);

      const reqHeaders =
        allowedHeaders ||
        (req.headers?.["access-control-request-headers"] as
          string | undefined) ||
        undefined;
      if (reqHeaders) {
        res.set("Access-Control-Allow-Headers", reqHeaders);
      }

      if (typeof maxAge === "number") {
        res.set("Access-Control-Max-Age", String(maxAge));
      }

      res.status(optionsSuccessStatus);
      res.send("");
      return;
    }

    next();
  };
}
