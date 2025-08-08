import { GeometryData, NetflixRendererOptions } from '../types';

export class SVGGenerator {
    
    generate(geometry: GeometryData, options: NetflixRendererOptions): string {
        const width = geometry.canvasSize.x;
        const height = geometry.canvasSize.y;
        
        const paths = geometry.pathData
            .map(pathData => `<path d="${pathData}" />`)
            .join('\n    ');

        return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <g fill="${options.textColor}">
    ${paths}
  </g>
</svg>`.trim();
    }
}