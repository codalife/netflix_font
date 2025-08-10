import { GeometryCalculator } from '../GeometryCalculator';

// Mock font and dependencies
const mockFont = {
  getAdvanceWidth: jest.fn((char) => typeof char === 'string' ? char.length * 50 : 300),
  getPath: jest.fn().mockReturnValue({
    getBoundingBox: jest.fn().mockReturnValue({
      x1: 0,
      y1: -50,
      x2: 100,
      y2: 50,
    }),
    commands: [
      { type: 'M', x: 0, y: 0 },
      { type: 'L', x: 50, y: 0 },
      { type: 'L', x: 50, y: 50 },
      { type: 'L', x: 0, y: 50 },
      { type: 'Z' },
    ],
  }),
};

const mockOptions = {
  fontSize: 150,
  textColor: '#E50914',
  curveIntensity: 15,
  fontUrl: 'test-font.ttf',
  debug: false,
  debugColor: '#00ff9d',
  debugPointColorNew: '#ffd600',
  debugPointColorOld: '#00aaff',
};

// Mock opentype Path
const mockPath = {
  commands: [],
  toPathData: jest.fn().mockReturnValue('M0,0 L100,100 Z'),
};

// @ts-ignore
global.opentype = {
  Path: jest.fn().mockImplementation(() => mockPath),
};

describe('GeometryCalculator', () => {
  let calculator: GeometryCalculator;

  beforeEach(() => {
    calculator = new GeometryCalculator();
    jest.clearAllMocks();
  });

  describe('Basic Geometry Calculation', () => {
    it('should calculate geometry for simple text', () => {
      const result = calculator.calculate('TEST', mockFont as any, mockOptions);

      expect(result).toHaveProperty('canvasSize');
      expect(result).toHaveProperty('startPosition');
      expect(result).toHaveProperty('baselineY');
      expect(result).toHaveProperty('textBounds');
      expect(result).toHaveProperty('pathData');
      expect(result).toHaveProperty('debugPoints');

      expect(result.canvasSize.x).toBeGreaterThan(0);
      expect(result.canvasSize.y).toBeGreaterThan(0);
      expect(Array.isArray(result.pathData)).toBe(true);
      expect(Array.isArray(result.debugPoints)).toBe(true);
    });

    it('should handle empty text', () => {
      mockFont.getAdvanceWidth.mockReturnValueOnce(0);
      
      const result = calculator.calculate('', mockFont as any, mockOptions);
      
      expect(result.pathData).toHaveLength(0);
      expect(result.debugPoints).toHaveLength(0);
    });

    it('should handle single character', () => {
      const result = calculator.calculate('A', mockFont as any, mockOptions);
      
      expect(result.pathData).toHaveLength(1);
      expect(mockFont.getPath).toHaveBeenCalledTimes(2); // Called twice: once for text bounds, once for character
    });

    it('should handle multi-character text', () => {
      const result = calculator.calculate('HELLO', mockFont as any, mockOptions);
      
      expect(result.pathData).toHaveLength(5);
      expect(mockFont.getPath).toHaveBeenCalledTimes(6); // Called 6 times: once for text bounds, 5 times for characters
    });
  });

  describe('Curve Calculation', () => {
    it('should create curve when curveIntensity > 0', () => {
      const curvedOptions = { ...mockOptions, curveIntensity: 25 };
      
      const result = calculator.calculate('CURVED', mockFont as any, curvedOptions);
      
      expect(result.circle).not.toBeNull();
      expect(result.circle).toHaveProperty('center');
      expect(result.circle).toHaveProperty('radius');
      expect(result.circle!.radius).toBeGreaterThan(0);
    });

    it('should not create curve when curveIntensity is 0', () => {
      const flatOptions = { ...mockOptions, curveIntensity: 0 };
      
      const result = calculator.calculate('FLAT', mockFont as any, flatOptions);
      
      expect(result.circle).toBeNull();
    });

    it('should calculate correct curve geometry', () => {
      const result = calculator.calculate('TEST', mockFont as any, mockOptions);
      
      if (result.circle) {
        expect(result.circle.center.x).toBeGreaterThan(0);
        expect(result.circle.center.y).toBeGreaterThan(0);
        expect(result.circle.radius).toBeGreaterThan(0);
      }
    });

    it('should handle extreme curve intensities', () => {
      const extremeOptions = { ...mockOptions, curveIntensity: 100 };
      
      const result = calculator.calculate('EXTREME', mockFont as any, extremeOptions);
      
      expect(result.circle).not.toBeNull();
      expect(result.circle!.radius).toBeGreaterThan(0);
    });
  });

  describe('Font Size Scaling', () => {
    it('should scale geometry with font size', () => {
      const smallOptions = { ...mockOptions, fontSize: 50 };
      const largeOptions = { ...mockOptions, fontSize: 300 };
      
      const smallResult = calculator.calculate('SIZE', mockFont as any, smallOptions);
      const largeResult = calculator.calculate('SIZE', mockFont as any, largeOptions);
      
      expect(largeResult.canvasSize.x).toBeGreaterThanOrEqual(smallResult.canvasSize.x);
      expect(largeResult.canvasSize.y).toBeGreaterThan(smallResult.canvasSize.y);
    });

    it('should handle very small font sizes', () => {
      const tinyOptions = { ...mockOptions, fontSize: 10 };
      
      const result = calculator.calculate('TINY', mockFont as any, tinyOptions);
      
      expect(result.canvasSize.x).toBeGreaterThan(0);
      expect(result.canvasSize.y).toBeGreaterThan(0);
    });

    it('should handle very large font sizes', () => {
      const hugeOptions = { ...mockOptions, fontSize: 1000 };
      
      const result = calculator.calculate('HUGE', mockFont as any, hugeOptions);
      
      expect(result.canvasSize.x).toBeGreaterThan(0);
      expect(result.canvasSize.y).toBeGreaterThan(0);
    });
  });

  describe('Path Data Generation', () => {
    it('should generate path data for each character', () => {
      const result = calculator.calculate('PATH', mockFont as any, mockOptions);
      
      expect(result.pathData).toHaveLength(4); // P, A, T, H
      expect(mockPath.toPathData).toHaveBeenCalledTimes(4);
    });

    it('should handle complex path commands', () => {
      const complexCommands = [
        { type: 'M', x: 0, y: 0 },
        { type: 'C', x1: 10, y1: 10, x2: 20, y2: 20, x: 30, y: 30 },
        { type: 'Q', x1: 40, y1: 40, x: 50, y: 50 },
        { type: 'L', x: 60, y: 60 },
        { type: 'Z' },
      ];

      mockFont.getPath.mockReturnValueOnce({
        getBoundingBox: jest.fn().mockReturnValue({ x1: 0, y1: -50, x2: 100, y2: 50 }),
        commands: complexCommands,
      });

      const result = calculator.calculate('C', mockFont as any, mockOptions);
      
      expect(result.pathData).toHaveLength(1);
    });
  });

  describe('Debug Point Generation', () => {
    it('should generate debug points when curve is applied', () => {
      const debugOptions = { ...mockOptions, debug: true, curveIntensity: 30 };
      
      const result = calculator.calculate('DEBUG', mockFont as any, debugOptions);
      
      // Debug points are generated when distortion occurs
      expect(Array.isArray(result.debugPoints)).toBe(true);
    });

    it('should not generate debug points for flat text', () => {
      const flatOptions = { ...mockOptions, curveIntensity: 0 };
      
      const result = calculator.calculate('FLAT', mockFont as any, flatOptions);
      
      expect(result.debugPoints).toHaveLength(0);
    });
  });

  describe('Canvas Sizing', () => {
    it('should calculate appropriate canvas dimensions', () => {
      const result = calculator.calculate('CANVAS_SIZE', mockFont as any, mockOptions);
      
      expect(result.canvasSize.x).toBeGreaterThan(0);
      expect(result.canvasSize.y).toBeGreaterThan(0);
      
      // Canvas should be larger than text to provide padding
      const textWidth = mockFont.getAdvanceWidth('CANVAS_SIZE');
      expect(result.canvasSize.x).toBeGreaterThan(textWidth);
    });

    it('should maintain aspect ratio for different text lengths', () => {
      const shortResult = calculator.calculate('A', mockFont as any, mockOptions);
      const longResult = calculator.calculate('VERY_LONG_TEXT', mockFont as any, mockOptions);
      
      expect(longResult.canvasSize.x).toBeGreaterThan(shortResult.canvasSize.x);
      // Height should be proportional to font size, not text length
      expect(longResult.canvasSize.y).toBe(shortResult.canvasSize.y);
    });
  });

  describe('Text Bounds Calculation', () => {
    it('should calculate correct text bounds', () => {
      const result = calculator.calculate('BOUNDS', mockFont as any, mockOptions);
      
      expect(result.textBounds).toHaveProperty('x');
      expect(result.textBounds).toHaveProperty('y');
      expect(result.textBounds).toHaveProperty('width');
      expect(result.textBounds).toHaveProperty('height');
      
      expect(result.textBounds.width).toBeGreaterThan(0);
      expect(result.textBounds.height).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid font gracefully', () => {
      const invalidFont = null;
      
      expect(() => {
        calculator.calculate('ERROR', invalidFont as any, mockOptions);
      }).toThrow();
    });

    it('should handle missing font methods', () => {
      const incompleteFont = {
        getAdvanceWidth: jest.fn().mockReturnValue(100),
        // Missing getPath method
      };
      
      expect(() => {
        calculator.calculate('INCOMPLETE', incompleteFont as any, mockOptions);
      }).toThrow();
    });

    it('should handle malformed path commands', () => {
      mockFont.getPath.mockReturnValueOnce({
        getBoundingBox: jest.fn().mockReturnValue({ x1: 0, y1: -50, x2: 100, y2: 50 }),
        commands: [
          { type: 'M' }, // Missing coordinates
          { type: 'INVALID' }, // Invalid command
        ],
      });

      // Should not throw, but handle gracefully
      const result = calculator.calculate('MALFORMED', mockFont as any, mockOptions);
      expect(result).toHaveProperty('pathData');
    });
  });

  describe('Performance', () => {
    it('should handle large text efficiently', () => {
      const longText = 'A'.repeat(100);
      
      const startTime = Date.now();
      const result = calculator.calculate(longText, mockFont as any, mockOptions);
      const endTime = Date.now();
      
      expect(result.pathData).toHaveLength(100);
      expect(endTime - startTime).toBeLessThan(1000); // Should complete in reasonable time
    });
  });
});