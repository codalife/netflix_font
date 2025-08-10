import { NetflixRenderer } from '../core/NetflixRenderer';
import { NetflixLogoOptions, NetflixLogoInstance } from '../types/component';

/**
 * High-level NetflixLogo class that creates DOM elements automatically.
 * Perfect for simple usage where you just want to append to the DOM.
 * 
 * @example
 * const logo = new NetflixLogo('Hello World');
 * document.body.appendChild(logo.element);
 * 
 * @example  
 * const logo = new NetflixLogo('Custom Text', {
 *   fontSize: 120,
 *   color: '#00D4FF',
 *   curveIntensity: 25
 * });
 * document.body.appendChild(logo.element);
 */
export class NetflixLogo implements NetflixLogoInstance {
    public element: HTMLCanvasElement;
    private renderer: NetflixRenderer;
    private currentText: string;
    private currentOptions: Required<NetflixLogoOptions>;

    constructor(text: string, options: NetflixLogoOptions = {}) {
        this.currentText = text;
        this.currentOptions = {
            fontSize: options.fontSize || 150,
            color: options.color || '#E50914',
            curveIntensity: options.curveIntensity || 15,
            fontUrl: options.fontUrl || "https://cdn.jsdelivr.net/npm/@typopro/web-bebas-neue@3.7.5/TypoPRO-BebasNeue-Bold.ttf",
            debug: options.debug || false,
            className: options.className || 'netflix-logo',
            style: options.style || {}
        };

        // Create canvas element
        this.element = document.createElement('canvas');
        this.element.className = this.currentOptions.className;
        
        // Apply custom styles
        Object.assign(this.element.style, {
            display: 'block',
            maxWidth: '100%',
            height: 'auto',
            ...this.currentOptions.style
        });

        // Create renderer
        this.renderer = new NetflixRenderer({
            canvas: this.element,
            fontSize: this.currentOptions.fontSize,
            textColor: this.currentOptions.color,
            curveIntensity: this.currentOptions.curveIntensity,
            fontUrl: this.currentOptions.fontUrl,
            debug: this.currentOptions.debug
        });

        // Auto-render when ready
        this.initialize();
    }

    private async initialize(): Promise<void> {
        try {
            await this.renderer.waitForReady();
            await this.renderer.render(this.currentText);
        } catch (error) {
            console.error('NetflixLogo initialization failed:', error);
        }
    }

    async update(text: string, options: Partial<NetflixLogoOptions> = {}): Promise<void> {
        this.currentText = text;
        
        // Update options
        Object.assign(this.currentOptions, options);
        
        // Update renderer
        this.renderer.updateOptions({
            fontSize: this.currentOptions.fontSize,
            textColor: this.currentOptions.color,
            curveIntensity: this.currentOptions.curveIntensity,
            debug: this.currentOptions.debug
        });

        // Update element styles
        if (options.className) {
            this.element.className = options.className;
        }
        if (options.style) {
            Object.assign(this.element.style, options.style);
        }

        // Re-render
        await this.renderer.render(text);
    }

    async updateText(text: string): Promise<void> {
        this.currentText = text;
        await this.renderer.render(text);
    }

    async updateOptions(options: Partial<NetflixLogoOptions>): Promise<void> {
        await this.update(this.currentText, options);
    }

    async toSVG(): Promise<string> {
        return await this.renderer.getSVG(this.currentText);
    }

    destroy(): void {
        // Clean up if needed
        if (this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
    }

    // Convenience getters
    get text(): string {
        return this.currentText;
    }

    get options(): Readonly<Required<NetflixLogoOptions>> {
        return { ...this.currentOptions };
    }
}