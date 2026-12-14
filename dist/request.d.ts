import type { HttpRequest } from "uWebSockets.js";
import type { Request } from "./types";
export declare function createRequest(uReq: HttpRequest, _uRes: any, app: any): Request;
