import type { HttpRequest } from "uWebSockets.js";
import type { Request } from "./types";

function parseQuery(qs: string): Record<string, string | string[]> {
  const query: Record<string, string | string[]> = {};
  if (!qs) return query;
  const pairs = qs.split("&");
  for (let i = 0; i < pairs.length; i++) {
    const p = pairs[i];
    if (!p) continue;
    const eq = p.indexOf("=");
    let k: string;
    let v: string;
    if (eq >= 0) {
      k = p.slice(0, eq);
      v = p.slice(eq + 1);
    } else {
      k = p;
      v = "";
    }
    if (k.indexOf("+") >= 0) k = k.replace(/\+/g, " ");
    if (k.indexOf("%") >= 0) {
      try {
        k = decodeURIComponent(k);
      } catch (e) {}
    }
    if (v.length > 0) {
      if (v.indexOf("+") >= 0) v = v.replace(/\+/g, " ");
      if (v.indexOf("%") >= 0) {
        try {
          v = decodeURIComponent(v);
        } catch (e) {}
      }
    }
    const prev = query[k];
    if (prev === undefined) query[k] = v;
    else if (Array.isArray(prev)) prev.push(v);
    else query[k] = [prev as string, v];
  }
  return query;
}

export function createRequest(
  uReq: HttpRequest,
  _uRes: any,
  app: any,
): Request {
  const req: any = uReq;
  const method = (uReq as any).getMethod().toUpperCase();
  const path = (uReq as any).getUrl() || "/";
  const qs = ((uReq as any).getQuery() as string) || "";

  req.params = {};
  req.path = path;
  req.method = method;
  req.body = undefined;
  req.app = app;

  let _url: string | undefined;
  Object.defineProperty(req, "originalUrl", {
    configurable: true,
    enumerable: true,
    get() {
      return path;
    },
  });

  Object.defineProperty(req, "url", {
    configurable: true,
    enumerable: true,
    get() {
      if (_url === undefined) _url = qs ? path + "?" + qs : path;
      return _url;
    },
    set(v: any) {
      _url = v;
    },
  });

  let _query: Record<string, string | string[]> | undefined;
  Object.defineProperty(req, "query", {
    configurable: true,
    enumerable: true,
    get() {
      if (_query === undefined) _query = parseQuery(qs);
      return _query;
    },
    set(v) {
      _query = v;
    },
  });

  let _headers: Record<string, string | string[] | undefined> | undefined;
  Object.defineProperty(req, "headers", {
    configurable: true,
    enumerable: true,
    get() {
      if (_headers === undefined) {
        const h: Record<string, string | string[] | undefined> = {};
        try {
          (uReq as any).forEach((k: string, v: string) => {
            h[k] = v;
          });
        } catch (e) {}
        _headers = h;
      }
      return _headers;
    },
    set(v) {
      _headers = v;
    },
  });

  return req as Request;
}
