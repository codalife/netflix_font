import { NetflixRenderer } from '../core/NetflixRenderer';
import { NetflixLogoOptions, NetflixLogoInstance } from '../types/component';

/**
 * SVG-first NetflixLogo class that creates scalable SVG elements.
 * Perfect for responsive designs and when you need crisp graphics at any size.
 * 
 * @example
 * const logo = new NetflixLogoSVG('Hello World');
 * document.body.appendChild(logo.element);
 * 
 * @example  
 * const logo = new NetflixLogoSVG('Custom Text', {
 *   fontSize: 120,
 *   color: '#00D4FF',
 *   curveIntensity: 25,
 *   className: 'my-logo',
 *   style: { width: '300px', height: 'auto' }
 * });
 */
export class NetflixLogoSVG implements NetflixLogoInstance {
    public element: HTMLDivElement;
    private renderer: NetflixRenderer;
    private canvas: HTMLCanvasElement;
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
            className: options.className || 'netflix-logo-svg',
            style: options.style || {}
        };

        // Create container element
        this.element = document.createElement('div');
        this.element.className = this.currentOptions.className;
        
        // Apply custom styles with SVG-friendly defaults
        Object.assign(this.element.style, {
            display: 'inline-block',
            lineHeight: '0', // Removes unwanted space below SVG
            ...this.currentOptions.style
        });

        // Create hidden canvas for rendering (we'll extract SVG from this)
        this.canvas = document.createElement('canvas');
        this.canvas.style.display = 'none';

        // Create renderer
        this.renderer = new NetflixRenderer({
            canvas: this.canvas,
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
            await this.renderSVG();
        } catch (error) {
            console.error('NetflixLogoSVG initialization failed:', error);
        }
    }

    private async renderSVG(): Promise<void> {
        const svgString = await this.renderer.getSVG(this.currentText);
        this.element.innerHTML = svgString;
        
        // Apply responsive styles to the SVG
        const svgElement = this.element.querySelector('svg');
        if (svgElement) {
            svgElement.style.width = '100%';
            svgElement.style.height = 'auto';
            svgElement.style.display = 'block';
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

        // Re-render SVG
        await this.renderSVG();
    }

    async updateText(text: string): Promise<void> {
        this.currentText = text;
        await this.renderSVG();
    }

    async updateOptions(options: Partial<NetflixLogoOptions>): Promise<void> {
        await this.update(this.currentText, options);
    }

    async toSVG(): Promise<string> {
        return await this.renderer.getSVG(this.currentText);
    }

    destroy(): void {
        // Clean up
        if (this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        if (this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
    }

    // Convenience getters
    get text(): string {
        return this.currentText;
    }

    get options(): Readonly<Required<NetflixLogoOptions>> {
        return { ...this.currentOptions };
    }

    get svg(): SVGElement | null {
        return this.element.querySelector('svg');
    }
}