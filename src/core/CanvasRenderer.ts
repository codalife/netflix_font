import { GeometryData, NetflixRendererOptions } from '../types';

export class CanvasRenderer {
    private ctx: CanvasRenderingContext2D;

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

    render(geometry: GeometryData, options: NetflixRendererOptions): void {
        this.setupCanvas(geometry);
        this.renderPaths(geometry, options);
        
        if (options.debug && geometry.circle) {
            this.renderDebugInfo(geometry, options);
        }
    }

    private setupCanvas(geometry: GeometryData): void {
        const canvas = this.ctx.canvas;
        const ratio = window.devicePixelRatio || 1;
        const width = geometry.canvasSize.x;
        const height = geometry.canvasSize.y;

        canvas.width = width * ratio;
        canvas.height = height * ratio;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        
        this.ctx.scale(ratio, ratio);
        this.ctx.clearRect(0, 0, width, height);
    }

    private renderPaths(geometry: GeometryData, options: NetflixRendererOptions): void {
        this.ctx.fillStyle = options.textColor;
        
        geometry.pathData.forEach(pathData => {
            const path2d = new Path2D(pathData);
            this.ctx.fill(path2d, 'evenodd');
        });
    }

    private renderDebugInfo(geometry: GeometryData, options: NetflixRendererOptions): void {
        if (!geometry.circle) return;

        // Draw circle
        this.ctx.strokeStyle = options.debugColor;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(
            geometry.circle.center.x, 
            geometry.circle.center.y, 
            geometry.circle.radius, 
            0, 
            Math.PI * 2
        );
        this.ctx.stroke();

        // Draw debug points and connections
        geometry.debugPoints.forEach(debugPoint => {
            // Connection line
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.lineWidth = 0.5;
            this.ctx.beginPath();
            this.ctx.moveTo(debugPoint.original.x, debugPoint.original.y);
            this.ctx.lineTo(debugPoint.transformed.x, debugPoint.transformed.y);
            this.ctx.stroke();

            // Original point
            this.ctx.fillStyle = options.debugPointColorOld;
            this.ctx.beginPath();
            this.ctx.arc(debugPoint.original.x, debugPoint.original.y, 2, 0, Math.PI * 2);
            this.ctx.fill();

            // Transformed point
            this.ctx.fillStyle = options.debugPointColorNew;
            this.ctx.beginPath();
            this.ctx.arc(debugPoint.transformed.x, debugPoint.transformed.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
}