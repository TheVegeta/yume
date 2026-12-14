export { Application, createApp } from "./application";
export { Router } from "./router";
export { cors } from "./middleware/cors";
export type { CorsOptions } from "./middleware/cors";
export { bodyParser } from "./middleware/body";
export type { BodyParserOptions } from "./middleware/body";
export type {
  ErrorHandler,
  Handler,
  NextFunction,
  Request,
  Response,
} from "./types";
import { createApp } from "./application";
export default { createApp };
