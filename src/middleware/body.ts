import type { Handler, NextFunction, Request, Response } from "../types";

export interface BodyParserOptions {
  limit?: number; // bytes
  json?: boolean;
  urlencoded?: boolean;
  text?: boolean;
}

function parseUrlEncoded(body: string): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  if (!body) return out;
  const pairs = body.split("&");
  for (let i = 0; i < pairs.length; i++) {
    const p = pairs[i];
    if (!p) continue;
    const eq = p.indexOf("=");
    let k = eq >= 0 ? p.slice(0, eq) : p;
    let v = eq >= 0 ? p.slice(eq + 1) : "";
    if (k.indexOf("+") >= 0) k = k.replace(/\+/g, " ");
    if (v.indexOf("+") >= 0) v = v.replace(/\+/g, " ");
    try {
      k = decodeURIComponent(k);
    } catch {}
    try {
      v = decodeURIComponent(v);
    } catch {}
    const prev = out[k];
    if (prev === undefined) out[k] = v;
    else if (Array.isArray(prev)) prev.push(v);
    else out[k] = [prev, v];
  }
  return out;
}

export function bodyParser(options: BodyParserOptions = {}): Handler {
  const limit = options.limit ?? 1024 * 1024; // 1mb
  const enableJson = options.json ?? true;
  const enableUrlencoded = options.urlencoded ?? true;
  const enableText = options.text ?? false;

  return function bodyParserMiddleware(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const method = (req.method || "GET").toUpperCase();
    if (method === "GET" || method === "HEAD") return next();

    const contentType = String(
      (req.headers?.["content-type"] as string | undefined) || "",
    ).toLowerCase();

    const wantsJson =
      enableJson &&
      (contentType.includes("application/json") ||
        contentType.includes("+json"));
    const wantsUrlencoded =
      enableUrlencoded &&
      contentType.includes("application/x-www-form-urlencoded");
    const wantsText =
      enableText &&
      (contentType.startsWith("text/") || contentType.includes("text/plain"));

    if (!wantsJson && !wantsUrlencoded && !wantsText) return next();

    let aborted = false;
    let total = 0;
    const chunks: Buffer[] = [];

    (res as any).onAborted(() => {
      aborted = true;
    });

    (res as any).onData((chunk: ArrayBuffer, isLast: boolean) => {
      if (aborted) return;

      total += chunk.byteLength;
      if (total > limit) {
        aborted = true;
        try {
          (res as any).status(413).send("Payload Too Large");
        } catch {}
        return;
      }

      // copy chunk (uWS reuses buffer)
      chunks.push(Buffer.from(chunk.slice(0)));

      if (!isLast) return;

      const raw = Buffer.concat(chunks, total).toString("utf8");

      try {
        if (wantsJson) {
          req.body = raw ? JSON.parse(raw) : {};
        } else if (wantsUrlencoded) {
          req.body = parseUrlEncoded(raw);
        } else {
          req.body = raw;
        }
        next();
      } catch (err) {
        next(err);
      }
    });
  };
}
