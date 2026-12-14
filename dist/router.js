"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Router = void 0;
const regexparam_1 = require("regexparam");
const es_toolkit_1 = require("es-toolkit");
function isStaticPath(path) {
    return path.length > 0 && path.indexOf(":") === -1 && path.indexOf("*") === -1 && path.indexOf("?") === -1 && path.indexOf("(") === -1;
}
class Router {
    constructor() {
        this.stack = [];
    }
    use(pathOrHandler, ...handlers) {
        let path;
        let hs;
        if (typeof pathOrHandler === "function" ||
            (Array.isArray(pathOrHandler) && typeof pathOrHandler[0] === "function")) {
            const h = typeof pathOrHandler === "function"
                ? [pathOrHandler, ...handlers]
                : (0, es_toolkit_1.flatten)([pathOrHandler, ...handlers]);
            path = "/";
            hs = h;
        }
        else {
            path = String(pathOrHandler || "/");
            hs = (0, es_toolkit_1.flatten)(handlers);
        }
        const normalized = path === "*" ? "/*" : path;
        const parsed = (0, regexparam_1.parse)(normalized, true);
        const all = normalized === "/";
        this.stack.push({
            method: undefined,
            path,
            keys: parsed.keys,
            pattern: parsed.pattern,
            handler: hs,
            isMiddleware: true,
            _handlers: hs,
            _isErr: hs.map((fn) => fn.length >= 4),
            _all: all,
            _static: null,
        });
        return this;
    }
    addRoute(method, path, handlers) {
        const p = path || "/";
        const parsed = (0, regexparam_1.parse)(p, false);
        const hs = (0, es_toolkit_1.flatten)(handlers);
        const staticPath = isStaticPath(p) ? p : null;
        this.stack.push({
            method: method.toUpperCase(),
            path: p,
            keys: parsed.keys,
            pattern: parsed.pattern,
            handler: hs,
            isMiddleware: false,
            _handlers: hs,
            _isErr: hs.map((fn) => fn.length >= 4),
            _all: false,
            _static: staticPath,
        });
    }
    get(path, ...handlers) { this.addRoute("GET", path, handlers); return this; }
    post(path, ...handlers) { this.addRoute("POST", path, handlers); return this; }
    put(path, ...handlers) { this.addRoute("PUT", path, handlers); return this; }
    delete(path, ...handlers) { this.addRoute("DELETE", path, handlers); return this; }
    patch(path, ...handlers) { this.addRoute("PATCH", path, handlers); return this; }
    options(path, ...handlers) { this.addRoute("OPTIONS", path, handlers); return this; }
    head(path, ...handlers) { this.addRoute("HEAD", path, handlers); return this; }
    trace(path, ...handlers) { this.addRoute("TRACE", path, handlers); return this; }
    connect(path, ...handlers) { this.addRoute("CONNECT", path, handlers); return this; }
    query(path, ...handlers) { this.addRoute("QUERY", path, handlers); return this; }
    all(path, ...handlers) { this.addRoute("ALL", path, handlers); return this; }
}
exports.Router = Router;
