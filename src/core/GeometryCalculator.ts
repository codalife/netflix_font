import { Font, PathCommand, BoundingBox } from 'opentype.js';
import { NetflixRendererOptions, GeometryData, Circle, DebugPoint, DistortionResult } from '../types';

export class GeometryCalculator {
    
    calculate(text: string, font: Font, options: NetflixRendererOptions): GeometryData {
        const advanceWidth = font.getAdvanceWidth(text, options.fontSize);
        const canvasWidth = advanceWidth * 1.2;
        const canvasHeight = options.fontSize * 2.5;
        const startX = (canvasWidth - advanceWidth) / 2;
        const baselineY = canvasHeight / 2 + options.fontSize * 0.2;
        
        const textPath = font.getPath(text, 0, 0, options.fontSize);
        const textBBox = textPath.getBoundingBox();
        const textBounds = new DOMRect(textBBox.x1, textBBox.y1, textBBox.x2 - textBBox.x1, textBBox.y2 - textBBox.y1);

        const circle = this.calculateCurve(startX, baselineY, textBBox, options.curveIntensity);
        const debugPoints: DebugPoint[] = [];
        const pathData: string[] = [];
        
        let currentX = startX;
        for (const char of text) {
            const charPath = font.getPath(char, currentX, baselineY, options.fontSize);
            const charBBox = charPath.getBoundingBox();
            
            const distortedCommands: PathCommand[] = [];
            for (const cmd of charPath.commands) {
                distortedCommands.push(
                    this.distortCommand(cmd, charBBox, circle, baselineY, textBBox, debugPoints)
                );
            }
            
            // Create new path with distorted commands
            const distortedPath = new (font.constructor as any).Path();
            distortedPath.commands = distortedCommands;
            pathData.push(distortedPath.toPathData());

            currentX += font.getAdvanceWidth(char, options.fontSize);
        }

        return {
            canvasSize: new DOMPoint(canvasWidth, canvasHeight),
            startPosition: new DOMPoint(startX, baselineY),
            baselineY,
            textBounds,
            circle,
            pathData,
            debugPoints
        };
    }

    private calculateCurve(startX: number, baselineY: number, textBBox: BoundingBox, curveIntensity: number): Circle | null {
        if (curveIntensity <= 0) return null;

        const flatBottomY = baselineY + textBBox.y2;
        const chordLength = textBBox.x2 - textBBox.x1;
        const centerX = startX + chordLength / 2;
        const sagitta = curveIntensity;

        const radius = (chordLength * chordLength) / (8 * sagitta) + (sagitta / 2);
        
        return {
            center: new DOMPoint(centerX, flatBottomY + radius),
            radius
        };
    }

    private distortCommand(
        cmd: PathCommand,
        charBBox: BoundingBox,
        circle: Circle | null,
        baselineY: number,
        textBBox: BoundingBox,
        debugPoints: DebugPoint[]
    ): PathCommand {
        const newCmd = { ...cmd };

        const distortPoint = (x: number, y: number): DOMPoint => {
            const point = new DOMPoint(x, y);
            const result = this.distortPoint(point, charBBox, circle, baselineY, textBBox);
            
            if (result.wasTransformed) {
                debugPoints.push({
                    original: new DOMPoint(x, y),
                    transformed: result.point
                });
            }
            
            return result.point;
        };

        // Handle different command types with proper type checking
        if ('x' in cmd && 'y' in cmd && cmd.x !== undefined && cmd.y !== undefined) {
            const p = distortPoint(cmd.x, cmd.y);
            (newCmd as any).x = p.x;
            (newCmd as any).y = p.y;
        }
        if ('x1' in cmd && 'y1' in cmd && cmd.x1 !== undefined && cmd.y1 !== undefined) {
            const p1 = distortPoint(cmd.x1, cmd.y1);
            (newCmd as any).x1 = p1.x;
            (newCmd as any).y1 = p1.y;
        }
        if ('x2' in cmd && 'y2' in cmd && cmd.x2 !== undefined && cmd.y2 !== undefined) {
            const p2 = distortPoint(cmd.x2, cmd.y2);
            (newCmd as any).x2 = p2.x;
            (newCmd as any).y2 = p2.y;
        }

        return newCmd;
    }

    private distortPoint(
        point: DOMPoint,
        charBBox: BoundingBox,
        circle: Circle | null,
        baselineY: number,
        textBBox: BoundingBox
    ): DistortionResult {
        if (!circle) {
            return { point, wasTransformed: false };
        }

        const relativeY = (point.y - charBBox.y1) / (charBBox.y2 - charBBox.y1);
        
        if (relativeY > 2 / 3) {
            const circleY = this.getCircleYAtX(point.x, circle);
            if (circleY !== null) {
                const flatBottomY = baselineY + textBBox.y2;
                const liftAmount = flatBottomY - circleY;
                return {
                    point: new DOMPoint(point.x, point.y - liftAmount),
                    wasTransformed: true
                };
            }
        }

        return { point, wasTransformed: false };
    }

    private getCircleYAtX(x: number, circle: Circle): number | null {
        const dx = x - circle.center.x;
        const rSquared = circle.radius * circle.radius;
        if (rSquared < dx * dx) return null;
        return circle.center.y - Math.sqrt(rSquared - dx * dx);
    }
}