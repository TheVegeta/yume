import { parse } from "regexparam";
import { flatten } from "es-toolkit";
import type { Handler, RouteLayer } from "./types";

type InternalLayer = RouteLayer & {
  _handlers: Function[];
  _isErr: boolean[];
  _all: boolean;
  _static: string | null;
};

function isStaticPath(path: string): boolean {
  return (
    path.length > 0 &&
    path.indexOf(":") === -1 &&
    path.indexOf("*") === -1 &&
    path.indexOf("?") === -1 &&
    path.indexOf("(") === -1
  );
}

export class Router {
  public stack: InternalLayer[] = [];

  use(...handlers: Handler[]): this;
  use(path: string, ...handlers: Handler[]): this;
  use(
    pathOrHandler: string | Handler | Handler[],
    ...handlers: Handler[]
  ): this {
    let path: string;
    let hs: Handler[];
    if (
      typeof pathOrHandler === "function" ||
      (Array.isArray(pathOrHandler) && typeof pathOrHandler[0] === "function")
    ) {
      const h =
        typeof pathOrHandler === "function"
          ? [pathOrHandler, ...handlers]
          : flatten([pathOrHandler, ...handlers]);
      path = "/";
      hs = h as Handler[];
    } else {
      path = String(pathOrHandler || "/");
      hs = flatten(handlers) as Handler[];
    }

    const normalized = path === "*" ? "/*" : path;
    const parsed = parse(normalized, true);
    const all = normalized === "/";
    this.stack.push({
      method: undefined,
      path,
      keys: parsed.keys,
      pattern: parsed.pattern,
      handler: hs as any,
      isMiddleware: true,
      _handlers: hs as any,
      _isErr: (hs as Function[]).map((fn) => fn.length >= 4),
      _all: all,
      _static: null,
    });
    return this;
  }

  private addRoute(method: string, path: string, handlers: Handler[]) {
    const p = path || "/";
    const parsed = parse(p, false);
    const hs = flatten(handlers) as Handler[];
    const staticPath = isStaticPath(p) ? p : null;
    this.stack.push({
      method: method.toUpperCase(),
      path: p,
      keys: parsed.keys,
      pattern: parsed.pattern,
      handler: hs as any,
      isMiddleware: false,
      _handlers: hs as any,
      _isErr: (hs as Function[]).map((fn) => fn.length >= 4),
      _all: false,
      _static: staticPath,
    });
  }

  get(path: string, ...handlers: Handler[]) {
    this.addRoute("GET", path, handlers);
    return this;
  }
  post(path: string, ...handlers: Handler[]) {
    this.addRoute("POST", path, handlers);
    return this;
  }
  put(path: string, ...handlers: Handler[]) {
    this.addRoute("PUT", path, handlers);
    return this;
  }
  delete(path: string, ...handlers: Handler[]) {
    this.addRoute("DELETE", path, handlers);
    return this;
  }
  patch(path: string, ...handlers: Handler[]) {
    this.addRoute("PATCH", path, handlers);
    return this;
  }
  options(path: string, ...handlers: Handler[]) {
    this.addRoute("OPTIONS", path, handlers);
    return this;
  }
  head(path: string, ...handlers: Handler[]) {
    this.addRoute("HEAD", path, handlers);
    return this;
  }
  trace(path: string, ...handlers: Handler[]) {
    this.addRoute("TRACE", path, handlers);
    return this;
  }
  connect(path: string, ...handlers: Handler[]) {
    this.addRoute("CONNECT", path, handlers);
    return this;
  }
  query(path: string, ...handlers: Handler[]) {
    this.addRoute("QUERY", path, handlers);
    return this;
  }
  all(path: string, ...handlers: Handler[]) {
    this.addRoute("ALL", path, handlers);
    return this;
  }
}
