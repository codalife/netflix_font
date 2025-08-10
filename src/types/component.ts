export interface NetflixLogoOptions {
    fontSize?: number;
    color?: string;
    curveIntensity?: number;
    fontUrl?: string;
    debug?: boolean;
    className?: string;
    style?: Partial<CSSStyleDeclaration>;
}

export interface NetflixLogoInstance {
    element: HTMLElement;
    update(text: string, options?: Partial<NetflixLogoOptions>): Promise<void>;
    updateText(text: string): Promise<void>;
    updateOptions(options: Partial<NetflixLogoOptions>): Promise<void>;
    toSVG(): Promise<string>;
    destroy(): void;
}