"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Application = void 0;
exports.createApp = createApp;
const uWebSockets_js_1 = require("uWebSockets.js");
const request_1 = require("./request");
const response_1 = require("./response");
const router_1 = require("./router");
function noop() { }
class Application extends router_1.Router {
    constructor() {
        super();
        this._uApp = (0, uWebSockets_js_1.App)();
    }
    listen(port, hostOrCb, cb) {
        const host = typeof hostOrCb === "string" ? hostOrCb : "0.0.0.0";
        const callback = typeof hostOrCb === "function" ? hostOrCb : cb;
        this._uApp.any("/*", (uRes, uReq) => {
            this._handle(uRes, uReq);
        });
        this._uApp.listen(host, port, (token) => {
            if (token) {
                if (callback)
                    callback();
            }
            else {
                console.error("Failed to listen on port", port);
            }
        });
        return this;
    }
    _handle(uRes, uReq) {
        const req = (0, request_1.createRequest)(uReq, uRes, this);
        const res = (0, response_1.createResponse)(uRes);
        uRes.onAborted(noop);
        const stack = this.stack;
        const stackLen = stack.length;
        let idx = 0;
        let layerHandlers = null;
        let layerIsErr = null;
        let hi = 0;
        const next = (err) => {
            if (err) {
                while (idx < stackLen) {
                    const layer = stack[idx++];
                    const isErrArr = layer._isErr;
                    const hs = layer._handlers;
                    for (let ei = 0; ei < isErrArr.length; ei++) {
                        if (isErrArr[ei]) {
                            try {
                                hs[ei](err, req, res, next);
                            }
                            catch (e) {
                                next(e);
                                return;
                            }
                            return;
                        }
                    }
                }
                try {
                    res.status(500).send("Internal Server Error");
                }
                catch (e) { }
                return;
            }
            const pathToTest = req.path || "/";
            const method = req.method;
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
                    req.params = {};
                }
                else if (layer._static && layer._static === pathToTest) {
                    // static route: exact path match, no regex
                    req.params = {};
                }
                else {
                    const match = layer.pattern.exec(pathToTest);
                    if (!match)
                        continue;
                    const keys = layer.keys;
                    if (keys && keys.length > 0) {
                        const params = {};
                        for (let i = 0; i < keys.length; i++) {
                            const k = keys[i];
                            params[k === "*" ? "*" : k] = match[i + 1] || "";
                        }
                        req.params = params;
                    }
                    else {
                        req.params = {};
                    }
                }
                layerHandlers = layer._handlers;
                layerIsErr = layer._isErr;
                hi = 0;
                runNextHandler();
                return;
            }
            try {
                res.status(404).send("Not Found");
            }
            catch (e) { }
        };
        const runNextHandler = (e) => {
            if (e) {
                next(e);
                return;
            }
            const hs = layerHandlers;
            const errs = layerIsErr;
            while (hi < hs.length) {
                const fn = hs[hi];
                const isErr = errs[hi];
                hi++;
                if (isErr)
                    continue;
                try {
                    const maybe = fn(req, res, runNextHandler);
                    if (maybe && typeof maybe.then === "function")
                        maybe.catch(runNextHandler);
                }
                catch (e2) {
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
exports.Application = Application;
function createApp() {
    return new Application();
}
