import '@testing-library/jest-dom';

// Mock Canvas API for testing
const mockCanvas2DContext = {
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 0,
  scale: jest.fn(),
  clearRect: jest.fn(),
  fill: jest.fn(),
  stroke: jest.fn(),
  beginPath: jest.fn(),
  moveTo: jest.fn(),
  lineTo: jest.fn(),
  arc: jest.fn(),
  canvas: {} as HTMLCanvasElement,
  globalAlpha: 1,
  globalCompositeOperation: 'source-over',
  measureText: jest.fn().mockReturnValue({ width: 100 }),
  createLinearGradient: jest.fn(),
  createRadialGradient: jest.fn(),
  createPattern: jest.fn(),
  drawImage: jest.fn(),
  getImageData: jest.fn(),
  putImageData: jest.fn(),
  save: jest.fn(),
  restore: jest.fn(),
  translate: jest.fn(),
  rotate: jest.fn(),
  transform: jest.fn(),
  setTransform: jest.fn(),
  resetTransform: jest.fn(),
  clip: jest.fn(),
  isPointInPath: jest.fn(),
  isPointInStroke: jest.fn(),
} as any;

(global.HTMLCanvasElement.prototype.getContext as any) = jest.fn(() => mockCanvas2DContext);
(global as any).Path2D = jest.fn().mockImplementation(() => ({}));

// Mock DOMRect for geometry calculations
(global as any).DOMRect = jest.fn().mockImplementation((x, y, width, height) => ({
  x: x || 0,
  y: y || 0,
  width: width || 0,
  height: height || 0,
  left: x || 0,
  right: (x || 0) + (width || 0),
  top: y || 0,
  bottom: (y || 0) + (height || 0),
}));

// Mock DOMPoint for geometry calculations
(global as any).DOMPoint = jest.fn().mockImplementation((x, y) => ({
  x: x || 0,
  y: y || 0,
  z: 0,
  w: 1,
}));

// Mock opentype.js
(global as any).opentype = {
  load: jest.fn(),
  Path: jest.fn().mockImplementation(() => ({
    commands: [],
    toPathData: jest.fn().mockReturnValue('M0,0 L100,100 Z'),
  })),
};

// Mock window properties
Object.defineProperty(window, 'devicePixelRatio', {
  writable: true,
  value: 1,
});

// Mock createElement for canvas
const originalCreateElement = document.createElement.bind(document);
(document.createElement as any) = jest.fn().mockImplementation((tagName: string) => {
  if (tagName === 'canvas') {
    const canvas = originalCreateElement(tagName);
    (canvas.getContext as any) = jest.fn(() => mockCanvas2DContext);
    // Add width/height properties and style
    Object.defineProperties(canvas, {
      width: { writable: true, value: 300 },
      height: { writable: true, value: 150 },
      style: { writable: true, value: {} }
    });
    return canvas;
  }
  return originalCreateElement(tagName);
});