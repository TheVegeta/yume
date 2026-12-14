"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRequest = createRequest;
function parseQuery(qs) {
    const query = {};
    if (!qs)
        return query;
    const pairs = qs.split("&");
    for (let i = 0; i < pairs.length; i++) {
        const p = pairs[i];
        if (!p)
            continue;
        const eq = p.indexOf("=");
        let k;
        let v;
        if (eq >= 0) {
            k = p.slice(0, eq);
            v = p.slice(eq + 1);
        }
        else {
            k = p;
            v = "";
        }
        if (k.indexOf("+") >= 0)
            k = k.replace(/\+/g, " ");
        if (k.indexOf("%") >= 0) {
            try {
                k = decodeURIComponent(k);
            }
            catch (e) { }
        }
        if (v.length > 0) {
            if (v.indexOf("+") >= 0)
                v = v.replace(/\+/g, " ");
            if (v.indexOf("%") >= 0) {
                try {
                    v = decodeURIComponent(v);
                }
                catch (e) { }
            }
        }
        const prev = query[k];
        if (prev === undefined)
            query[k] = v;
        else if (Array.isArray(prev))
            prev.push(v);
        else
            query[k] = [prev, v];
    }
    return query;
}
function createRequest(uReq, _uRes, app) {
    const req = uReq;
    const method = uReq.getMethod().toUpperCase();
    const path = uReq.getUrl() || "/";
    const qs = uReq.getQuery() || "";
    req.params = {};
    req.path = path;
    req.method = method;
    req.body = undefined;
    req.app = app;
    let _url;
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
            if (_url === undefined)
                _url = qs ? path + "?" + qs : path;
            return _url;
        },
        set(v) {
            _url = v;
        },
    });
    let _query;
    Object.defineProperty(req, "query", {
        configurable: true,
        enumerable: true,
        get() {
            if (_query === undefined)
                _query = parseQuery(qs);
            return _query;
        },
        set(v) {
            _query = v;
        },
    });
    let _headers;
    Object.defineProperty(req, "headers", {
        configurable: true,
        enumerable: true,
        get() {
            if (_headers === undefined) {
                const h = {};
                try {
                    uReq.forEach((k, v) => {
                        h[k] = v;
                    });
                }
                catch (e) { }
                _headers = h;
            }
            return _headers;
        },
        set(v) {
            _headers = v;
        },
    });
    return req;
}
