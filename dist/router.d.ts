import type { Handler, RouteLayer } from "./types";
type InternalLayer = RouteLayer & {
    _handlers: Function[];
    _isErr: boolean[];
    _all: boolean;
    _static: string | null;
};
export declare class Router {
    stack: InternalLayer[];
    use(pathOrHandler: any, ...handlers: Handler[]): this;
    private addRoute;
    get(path: string, ...handlers: Handler[]): this;
    post(path: string, ...handlers: Handler[]): this;
    put(path: string, ...handlers: Handler[]): this;
    delete(path: string, ...handlers: Handler[]): this;
    patch(path: string, ...handlers: Handler[]): this;
    options(path: string, ...handlers: Handler[]): this;
    head(path: string, ...handlers: Handler[]): this;
    trace(path: string, ...handlers: Handler[]): this;
    connect(path: string, ...handlers: Handler[]): this;
    query(path: string, ...handlers: Handler[]): this;
    all(path: string, ...handlers: Handler[]): this;
}
export {};
