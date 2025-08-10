import React, { useEffect, useRef, useState } from 'react';
import { NetflixRenderer } from '../../core/NetflixRenderer';

export interface NetflixLogoProps {
    text: string;
    fontSize?: number;
    color?: string;
    curveIntensity?: number;
    fontUrl?: string;
    debug?: boolean;
    className?: string;
    style?: React.CSSProperties;
    onReady?: () => void;
    onError?: (error: string) => void;
}

/**
 * Netflix Logo React Component (Canvas-based)
 * 
 * @example
 * <NetflixLogo 
 *   text="Hello World" 
 *   fontSize={120}
 *   color="#E50914"
 *   curveIntensity={20}
 * />
 */
export const NetflixLogo: React.FC<NetflixLogoProps> = ({
    text,
    fontSize = 150,
    color = '#E50914',
    curveIntensity = 15,
    fontUrl = "https://cdn.jsdelivr.net/npm/@typopro/web-bebas-neue@3.7.5/TypoPRO-BebasNeue-Bold.ttf",
    debug = false,
    className = 'netflix-logo',
    style = {},
    onReady,
    onError
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rendererRef = useRef<NetflixRenderer | null>(null);
    const [isReady, setIsReady] = useState(false);

    // Initialize renderer
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const renderer = new NetflixRenderer({
            canvas,
            fontSize,
            textColor: color,
            curveIntensity,
            fontUrl,
            debug
        });

        rendererRef.current = renderer;

        // Wait for font to load
        renderer.waitForReady()
            .then(() => {
                setIsReady(true);
                onReady?.();
                return renderer.render(text);
            })
            .catch(error => {
                console.error('NetflixLogo error:', error);
                onError?.(error.message);
            });

        return () => {
            rendererRef.current = null;
        };
    }, [fontUrl]); // Only re-initialize if fontUrl changes

    // Update when props change
    useEffect(() => {
        if (!isReady || !rendererRef.current) return;

        rendererRef.current.updateOptions({
            fontSize,
            textColor: color,
            curveIntensity,
            debug
        });

        rendererRef.current.render(text).catch(error => {
            console.error('NetflixLogo render error:', error);
            onError?.(error.message);
        });
    }, [text, fontSize, color, curveIntensity, debug, isReady]);

    const defaultStyle: React.CSSProperties = {
        display: 'block',
        maxWidth: '100%',
        height: 'auto',
        ...style
    };

    return (
        <canvas
            ref={canvasRef}
            className={className}
            style={defaultStyle}
        />
    );
};

/**
 * Netflix Logo React Component (SVG-based)
 * More scalable and lightweight than canvas version
 * 
 * @example
 * <NetflixLogoSVG 
 *   text="Hello World" 
 *   fontSize={120}
 *   color="#E50914"
 *   curveIntensity={20}
 * />
 */
export const NetflixLogoSVG: React.FC<NetflixLogoProps> = ({
    text,
    fontSize = 150,
    color = '#E50914',
    curveIntensity = 15,
    fontUrl = "https://cdn.jsdelivr.net/npm/@typopro/web-bebas-neue@3.7.5/TypoPRO-BebasNeue-Bold.ttf",
    debug = false,
    className = 'netflix-logo-svg',
    style = {},
    onReady,
    onError
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rendererRef = useRef<NetflixRenderer | null>(null);
    const [svgContent, setSvgContent] = useState<string>('');
    const [isReady, setIsReady] = useState(false);

    // Initialize renderer (hidden canvas for SVG generation)
    useEffect(() => {
        const canvas = document.createElement('canvas');
        canvas.style.display = 'none';

        const renderer = new NetflixRenderer({
            canvas,
            fontSize,
            textColor: color,
            curveIntensity,
            fontUrl,
            debug
        });

        rendererRef.current = renderer;

        // Wait for font to load
        renderer.waitForReady()
            .then(() => {
                setIsReady(true);
                onReady?.();
                return renderer.getSVG(text);
            })
            .then(svg => {
                setSvgContent(svg);
            })
            .catch(error => {
                console.error('NetflixLogoSVG error:', error);
                onError?.(error.message);
            });

        return () => {
            rendererRef.current = null;
        };
    }, [fontUrl]); // Only re-initialize if fontUrl changes

    // Update when props change
    useEffect(() => {
        if (!isReady || !rendererRef.current) return;

        rendererRef.current.updateOptions({
            fontSize,
            textColor: color,
            curveIntensity,
            debug
        });

        rendererRef.current.getSVG(text)
            .then(svg => {
                setSvgContent(svg);
            })
            .catch(error => {
                console.error('NetflixLogoSVG render error:', error);
                onError?.(error.message);
            });
    }, [text, fontSize, color, curveIntensity, debug, isReady]);

    const defaultStyle: React.CSSProperties = {
        display: 'inline-block',
        lineHeight: 0, // Removes unwanted space below SVG
        ...style
    };

    return (
        <div 
            className={className}
            style={defaultStyle}
            dangerouslySetInnerHTML={{ __html: svgContent }}
        />
    );
};

// Default export is the SVG version (more commonly preferred)
export default NetflixLogoSVG;