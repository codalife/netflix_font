// Using built-in DOMPoint for point coordinates - more semantic than custom interface
// DOMPoint: { x: number, y: number, z?: number, w?: number }

export interface Circle {
    center: DOMPoint;
    radius: number;
}

export interface DebugPoint {
    original: DOMPoint;
    transformed: DOMPoint;
}

// Using DOMRect for bounds - built-in with x, y, width, height
export interface GeometryData {
    canvasSize: DOMPoint; // using x for width, y for height
    startPosition: DOMPoint;
    baselineY: number;
    textBounds: DOMRect;
    circle: Circle | null;
    pathData: string[];
    debugPoints: DebugPoint[];
}

export interface DistortionResult {
    point: DOMPoint;
    wasTransformed: boolean;
}