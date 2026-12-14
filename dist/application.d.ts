import { Router } from "./router";
export declare class Application extends Router {
    private _uApp;
    constructor();
    listen(port: number, hostOrCb?: string | (() => void), cb?: () => void): this;
    private _handle;
}
export declare function createApp(): Application;
