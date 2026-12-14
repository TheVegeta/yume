import { App } from "uWebSockets.js";
import { createRequest } from "./request";
import { createResponse } from "./response";
import { Router } from "./router";

function noop() {}

export class Application extends Router {
  private _uApp: any;

  constructor() {
    super();
    this._uApp = App();
  }

  listen(port: number, hostOrCb?: string | (() => void), cb?: () => void) {
    const host = typeof hostOrCb === "string" ? hostOrCb : "0.0.0.0";
    const callback = typeof hostOrCb === "function" ? hostOrCb : cb;
    this._uApp.any("/*", (uRes: any, uReq: any) => {
      this._handle(uRes, uReq);
    });
    this._uApp.listen(host, port, (token: any) => {
      if (token) {
        if (callback) callback();
      } else {
        console.error("Failed to listen on port", port);
      }
    });
    return this;
  }

  private _handle(uRes: any, uReq: any) {
    const req = createRequest(uReq, uRes, this);
    const res = createResponse(uRes);

    uRes.onAborted(noop);

    const stack = this.stack as any[];
    const stackLen = stack.length;
    let idx = 0;

    let layerHandlers: Function[] | null = null;
    let layerIsErr: boolean[] | null = null;
    let hi = 0;

    const next = (err?: any) => {
      if (err) {
        while (idx < stackLen) {
          const layer = stack[idx++];
          const isErrArr = layer._isErr as boolean[];
          const hs = layer._handlers as Function[];
          for (let ei = 0; ei < isErrArr.length; ei++) {
            if (isErrArr[ei]) {
              try {
                hs[ei](err, req, res, next);
              } catch (e) {
                next(e);
                return;
              }
              return;
            }
          }
        }
        try {
          (res as any).status(500).send("Internal Server Error");
        } catch (e) {}
        return;
      }

      const pathToTest = (req as any).path || "/";
      const method = (req as any).method;

      while (idx < stackLen) {
        const layer = stack[idx++];
        const layerMethod = layer.method;

        // method check
        if (layerMethod && layerMethod !== "ALL" && layerMethod !== method) {
          continue;
        }

        // path match
        if (layer._all) {
          // global middleware (path "/") matches everything; no params
          (req as any).params = {};
        } else if (
          (layer as any)._static &&
          (layer as any)._static === pathToTest
        ) {
          // static route: exact path match, no regex
          (req as any).params = {};
        } else {
          const match = layer.pattern.exec(pathToTest);
          if (!match) continue;
          const keys = layer.keys;
          if (keys && keys.length > 0) {
            const params: Record<string, string> = {};
            for (let i = 0; i < keys.length; i++) {
              const k = keys[i];
              params[k === "*" ? "*" : k] = match[i + 1] || "";
            }
            (req as any).params = params;
          } else {
            (req as any).params = {};
          }
        }

        layerHandlers = layer._handlers as Function[];
        layerIsErr = layer._isErr as boolean[];
        hi = 0;
        runNextHandler();
        return;
      }

      try {
        (res as any).status(404).send("Not Found");
      } catch (e) {}
    };

    const runNextHandler = (e?: any) => {
      if (e) {
        next(e);
        return;
      }
      const hs = layerHandlers as Function[];
      const errs = layerIsErr as boolean[];
      while (hi < hs.length) {
        const fn = hs[hi];
        const isErr = errs[hi];
        hi++;
        if (isErr) continue;
        try {
          const maybe = fn(req, res, runNextHandler);
          if (maybe && typeof maybe.then === "function")
            (maybe as Promise<any>).catch(runNextHandler);
        } catch (e2) {
          next(e2);
          return;
        }
        return;
      }
      next();
    };

    next();
  }
}

export function createApp() {
  return new Application();
}
