export interface NetflixRendererConfig {
    canvas: HTMLCanvasElement;
    fontUrl?: string;
    fontSize?: number;
    textColor?: string;
    curveIntensity?: number;
    debug?: boolean;
}

export interface NetflixRendererOptions {
    fontUrl: string;
    fontSize: number;
    textColor: string;
    curveIntensity: number;
    debug: boolean;
    debugColor: string;
    debugPointColorNew: string;
    debugPointColorOld: string;
}

export interface RenderState {
    isReady: boolean;
    isLoading: boolean;
    error: string | null;
    lastRenderedText?: string;
    cacheValid: boolean;
}