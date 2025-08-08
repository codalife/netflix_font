import * as opentype from 'opentype.js';
import { 
    NetflixRendererConfig, 
    NetflixRendererOptions, 
    RenderState, 
    GeometryData,
    Circle,
    DebugPoint,
    DistortionResult,
    Font
} from '../types';
import { GeometryCalculator } from './GeometryCalculator';
import { CanvasRenderer } from './CanvasRenderer';
import { SVGGenerator } from './SVGGenerator';

export class NetflixRenderer {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private options: NetflixRendererOptions;
    private state: RenderState;
    private font: Font | null = null;
    
    // Cached data - only recalculated when text or options change
    private cachedGeometry: GeometryData | null = null;
    private lastText: string = '';
    private lastOptionsHash: string = '';
    
    private geometryCalculator: GeometryCalculator;
    private canvasRenderer: CanvasRenderer;
    private svgGenerator: SVGGenerator;

    constructor(config: NetflixRendererConfig) {
        if (!config.canvas) {
            throw new Error("Canvas element is required");
        }

        const context = config.canvas.getContext('2d');
        if (!context) {
            throw new Error("Unable to get 2D context from canvas");
        }

        this.canvas = config.canvas;
        this.ctx = context;
        
        this.options = {
            fontUrl: config.fontUrl || "https://cdn.jsdelivr.net/npm/@typopro/web-bebas-neue@3.7.5/TypoPRO-BebasNeue-Bold.ttf",
            fontSize: config.fontSize || 150,
            textColor: config.textColor || "#E50914",
            curveIntensity: config.curveIntensity || 15,
            debug: config.debug || false,
            debugColor: "#00ff9d",
            debugPointColorNew: "#ffd600",
            debugPointColorOld: "#00aaff",
        };

        this.state = {
            isReady: false,
            isLoading: true,
            error: null,
            cacheValid: false
        };

        this.geometryCalculator = new GeometryCalculator();
        this.canvasRenderer = new CanvasRenderer(this.ctx);
        this.svgGenerator = new SVGGenerator();

        this.loadFont();
    }

    private async loadFont(): Promise<void> {
        try {
            this.font = await new Promise<Font>((resolve, reject) => {
                opentype.load(this.options.fontUrl, (err, font) => {
                    if (err || !font) {
                        reject(err || new Error('Font loading failed'));
                    } else {
                        resolve(font);
                    }
                });
            });
            
            this.state.isReady = true;
            this.state.isLoading = false;
            this.state.error = null;
            console.log('Font loaded successfully');
        } catch (error) {
            this.state.isReady = false;
            this.state.isLoading = false;
            this.state.error = error instanceof Error ? error.message : 'Unknown error';
            console.error('Font loading failed:', error);
        }
    }

    public isReady(): boolean {
        return this.state.isReady;
    }

    public getError(): string | null {
        return this.state.error;
    }

    public async waitForReady(): Promise<void> {
        if (this.state.isReady) return;
        if (this.state.error) throw new Error(this.state.error);
        
        return new Promise((resolve, reject) => {
            const checkReady = () => {
                if (this.state.isReady) {
                    resolve();
                } else if (this.state.error) {
                    reject(new Error(this.state.error));
                } else {
                    setTimeout(checkReady, 50);
                }
            };
            checkReady();
        });
    }

    public updateOptions(newOptions: Partial<NetflixRendererOptions>): void {
        const oldHash = this.lastOptionsHash;
        this.options = { ...this.options, ...newOptions };
        this.lastOptionsHash = this.getOptionsHash();
        
        if (oldHash !== this.lastOptionsHash) {
            this.invalidateCache();
        }
    }

    public async render(text: string): Promise<void> {
        if (!this.state.isReady) {
            await this.waitForReady();
        }

        const geometry = this.getOrCalculateGeometry(text);
        this.canvasRenderer.render(geometry, this.options);
    }

    public async getSVG(text: string): Promise<string> {
        if (!this.state.isReady) {
            await this.waitForReady();
        }

        const geometry = this.getOrCalculateGeometry(text);
        return this.svgGenerator.generate(geometry, this.options);
    }

    private getOrCalculateGeometry(text: string): GeometryData {
        const currentOptionsHash = this.getOptionsHash();
        
        if (this.cachedGeometry && 
            this.lastText === text && 
            this.lastOptionsHash === currentOptionsHash &&
            this.state.cacheValid) {
            return this.cachedGeometry;
        }

        if (!this.font) {
            throw new Error('Font not ready');
        }

        this.cachedGeometry = this.geometryCalculator.calculate(text, this.font, this.options);
        this.lastText = text;
        this.lastOptionsHash = currentOptionsHash;
        this.state.cacheValid = true;

        return this.cachedGeometry;
    }

    private getOptionsHash(): string {
        return JSON.stringify({
            fontSize: this.options.fontSize,
            curveIntensity: this.options.curveIntensity,
            debug: this.options.debug
        });
    }

    private invalidateCache(): void {
        this.state.cacheValid = false;
        this.cachedGeometry = null;
    }
}