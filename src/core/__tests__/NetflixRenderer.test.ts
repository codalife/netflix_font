import { NetflixRenderer } from '../NetflixRenderer';

// Mock opentype.js
const mockFont = {
  getAdvanceWidth: jest.fn().mockReturnValue(300),
  getPath: jest.fn().mockReturnValue({
    getBoundingBox: jest.fn().mockReturnValue({
      x1: 0,
      y1: -50,
      x2: 100,
      y2: 50,
    }),
    commands: [
      { type: 'M', x: 0, y: 0 },
      { type: 'L', x: 100, y: 100 },
      { type: 'Z' },
    ],
  }),
};

const mockOpentype = {
  load: jest.fn().mockImplementation((url, callback) => {
    setTimeout(() => callback(null, mockFont), 10);
  }),
  Path: jest.fn().mockImplementation(() => ({
    commands: [],
    toPathData: jest.fn().mockReturnValue('M0,0 L100,100 Z'),
  })),
};

// @ts-ignore
global.opentype = mockOpentype;

describe('NetflixRenderer', () => {
  let canvas: HTMLCanvasElement;
  let mockContext: any;

  beforeEach(() => {
    canvas = document.createElement('canvas');
    // Ensure canvas has proper properties
    Object.defineProperties(canvas, {
      width: { writable: true, value: 300 },
      height: { writable: true, value: 150 },
      style: { writable: true, value: {} }
    });
    
    mockContext = {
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
    };
    canvas.getContext = jest.fn().mockReturnValue(mockContext);
    jest.clearAllMocks();
  });

  describe('Constructor', () => {
    it('should create instance with valid canvas', () => {
      const renderer = new NetflixRenderer({ canvas });
      expect(renderer).toBeInstanceOf(NetflixRenderer);
    });

    it('should throw error without canvas', () => {
      expect(() => {
        // @ts-ignore - testing invalid input
        new NetflixRenderer({});
      }).toThrow('Canvas element is required');
    });

    it('should throw error with invalid canvas context', () => {
      canvas.getContext = jest.fn().mockReturnValue(null);
      expect(() => {
        new NetflixRenderer({ canvas });
      }).toThrow('Unable to get 2D context from canvas');
    });

    it('should use default options when not provided', () => {
      const renderer = new NetflixRenderer({ canvas });
      expect(mockOpentype.load).toHaveBeenCalledWith(
        expect.stringContaining('BebasNeue'),
        expect.any(Function)
      );
    });

    it('should use custom options when provided', () => {
      const customConfig = {
        canvas,
        fontSize: 200,
        textColor: '#FF0000',
        curveIntensity: 30,
        fontUrl: 'custom-font.ttf',
        debug: true,
      };

      const renderer = new NetflixRenderer(customConfig);
      expect(mockOpentype.load).toHaveBeenCalledWith(
        'custom-font.ttf',
        expect.any(Function)
      );
    });
  });

  describe('Font Loading', () => {
    it('should handle successful font loading', async () => {
      const renderer = new NetflixRenderer({ canvas });
      
      await renderer.waitForReady();
      expect(renderer.isReady()).toBe(true);
      expect(renderer.getError()).toBeNull();
    });

    it('should handle font loading errors', async () => {
      mockOpentype.load.mockImplementationOnce((url, callback) => {
        setTimeout(() => callback(new Error('Font not found'), null), 10);
      });

      const renderer = new NetflixRenderer({ canvas });
      
      await expect(renderer.waitForReady()).rejects.toThrow('Font not found');
      expect(renderer.isReady()).toBe(false);
      expect(renderer.getError()).toBe('Font not found');
    });
  });

  describe('Rendering', () => {
    let renderer: NetflixRenderer;

    beforeEach(async () => {
      renderer = new NetflixRenderer({ canvas });
      await renderer.waitForReady();
    });

    it('should render text to canvas', async () => {
      await renderer.render('TEST');
      
      expect(mockContext.scale).toHaveBeenCalled();
      expect(mockContext.clearRect).toHaveBeenCalled();
      expect(mockContext.fill).toHaveBeenCalled();
    });

    it('should handle empty text', async () => {
      await renderer.render('');
      // Should not throw, but may not render anything
      expect(mockContext.clearRect).toHaveBeenCalled();
    });

    it('should update canvas size based on device pixel ratio', async () => {
      Object.defineProperty(window, 'devicePixelRatio', { value: 2 });
      
      await renderer.render('TEST');
      expect(mockContext.scale).toHaveBeenCalledWith(2, 2);
    });
  });

  describe('SVG Generation', () => {
    let renderer: NetflixRenderer;

    beforeEach(async () => {
      renderer = new NetflixRenderer({ canvas });
      await renderer.waitForReady();
    });

    it('should generate SVG string', async () => {
      const svg = await renderer.getSVG('TEST');
      
      expect(svg).toContain('<svg');
      expect(svg).toContain('</svg>');
      expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    });

    it('should include text color in SVG', async () => {
      const customRenderer = new NetflixRenderer({ 
        canvas, 
        textColor: '#FF0000' 
      });
      await customRenderer.waitForReady();
      
      const svg = await customRenderer.getSVG('TEST');
      expect(svg).toContain('fill="#FF0000"');
    });

    it('should return null when not ready', async () => {
      // Mock a font loading failure for this specific test  
      const originalLoad = (global as any).opentype.load;
      (global as any).opentype.load = jest.fn().mockImplementation((url, callback) => {
        setTimeout(() => callback(new Error('Font load failed'), null), 10);
      });
      
      const newRenderer = new NetflixRenderer({ canvas });
      // Don't wait for ready
      
      try {
        await expect(newRenderer.getSVG('TEST')).rejects.toThrow();
      } finally {
        // Restore original mock
        (global as any).opentype.load = originalLoad;
      }
    });
  });

  describe('Options Updates', () => {
    let renderer: NetflixRenderer;

    beforeEach(async () => {
      renderer = new NetflixRenderer({ canvas });
      await renderer.waitForReady();
    });

    it('should update options', () => {
      renderer.updateOptions({
        fontSize: 200,
        textColor: '#00FF00',
        curveIntensity: 40,
      });

      // Options should be updated internally
      // We can't directly test private properties, but we can test behavior
      expect(() => renderer.updateOptions({})).not.toThrow();
    });

    it('should invalidate cache when options change', async () => {
      // Render once to populate cache
      await renderer.render('TEST');
      
      // Update options should invalidate cache
      renderer.updateOptions({ fontSize: 200 });
      
      // Next render should use new options
      await renderer.render('TEST');
      expect(mockContext.clearRect).toHaveBeenCalledTimes(2);
    });
  });

  describe('Error Handling', () => {
    it('should handle renderer errors gracefully', async () => {
      const renderer = new NetflixRenderer({ canvas });
      await renderer.waitForReady();

      // Mock a render error
      mockContext.fill.mockImplementation(() => {
        throw new Error('Render failed');
      });

      await expect(renderer.render('TEST')).rejects.toThrow('Render failed');
    });
  });

  describe('Geometry Calculation', () => {
    let renderer: NetflixRenderer;

    beforeEach(async () => {
      renderer = new NetflixRenderer({ canvas });
      await renderer.waitForReady();
    });

    it('should calculate geometry for text', async () => {
      await renderer.render('TEST');
      
      expect(mockFont.getAdvanceWidth).toHaveBeenCalledWith('TEST', 150);
      expect(mockFont.getPath).toHaveBeenCalled();
    });

    it('should handle curve intensity', async () => {
      const curvedRenderer = new NetflixRenderer({ 
        canvas, 
        curveIntensity: 50 
      });
      await curvedRenderer.waitForReady();
      
      await curvedRenderer.render('TEST');
      // Should not throw and should call geometry functions
      expect(mockFont.getAdvanceWidth).toHaveBeenCalled();
    });

    it('should handle zero curve intensity', async () => {
      const flatRenderer = new NetflixRenderer({ 
        canvas, 
        curveIntensity: 0 
      });
      await flatRenderer.waitForReady();
      
      await flatRenderer.render('TEST');
      expect(mockFont.getAdvanceWidth).toHaveBeenCalled();
    });
  });
});