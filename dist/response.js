"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createResponse = createResponse;
const TYPE_MAP = {
    json: "application/json",
    html: "text/html",
    text: "text/plain",
};
function status(code) {
    this.statusCode = code;
    return this;
}
function setHeader(field, value) {
    const k = field.toLowerCase();
    if (k === "content-type")
        this.__uwex_has_ct = true;
    try {
        this.__origWriteHeader(k, String(value));
    }
    catch (e) { }
    return this;
}
function getHeader(_field) {
    return undefined;
}
function type(t) {
    const ct = TYPE_MAP[t] || t;
    this.__uwex_has_ct = true;
    this.__origWriteHeader("content-type", ct);
    return this;
}
function send(body) {
    if (body === undefined || body === null) {
        this.cork(() => {
            this.writeStatus(String(this.statusCode));
            this.end("");
        });
        return this;
    }
    if (typeof body === "object") {
        if (Buffer.isBuffer(body) || body instanceof ArrayBuffer) {
            const hasCt = this.__uwex_has_ct;
            this.cork(() => {
                this.writeStatus(String(this.statusCode));
                if (!hasCt)
                    this.__origWriteHeader("content-type", "application/octet-stream");
                this.end(body);
            });
            return this;
        }
        return this.json(body);
    }
    const str = String(body);
    const hasCt = this.__uwex_has_ct;
    this.cork(() => {
        this.writeStatus(String(this.statusCode));
        if (!hasCt)
            this.__origWriteHeader("content-type", "text/html; charset=utf-8");
        this.end(str);
    });
    return this;
}
function json(body) {
    const str = JSON.stringify(body);
    this.cork(() => {
        this.writeStatus(String(this.statusCode));
        this.__origWriteHeader("content-type", "application/json; charset=utf-8");
        this.end(str);
    });
    this.__uwex_has_ct = true;
    return this;
}
function redirect(url, code) {
    const statusCode = code || 302;
    this.cork(() => {
        this.writeStatus(String(statusCode));
        this.__origWriteHeader("location", url);
        this.end("");
    });
}
function wrappedWriteHeader(k, v) {
    if (String(k).toLowerCase() === "content-type")
        this.__uwex_has_ct = true;
    return this.__origWriteHeader(k, v);
}
function createResponse(uRes) {
    const res = uRes;
    res.statusCode = 200;
    res.locals = res.locals || {};
    res.__uwex_has_ct = false;
    res.__origWriteHeader = res.writeHeader.bind(res);
    res.writeHeader = wrappedWriteHeader;
    res.status = status;
    res.set = setHeader;
    res.header = setHeader;
    res.get = getHeader;
    res.type = type;
    res.send = send;
    res.json = json;
    res.redirect = redirect;
    return res;
}
