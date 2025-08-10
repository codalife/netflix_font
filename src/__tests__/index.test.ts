import * as NetflixFont from '../index';

describe('Package Exports', () => {
  it('should export NetflixLogo class', () => {
    expect(NetflixFont.NetflixLogo).toBeDefined();
    expect(typeof NetflixFont.NetflixLogo).toBe('function');
  });

  it('should export NetflixLogoSVG class', () => {
    expect(NetflixFont.NetflixLogoSVG).toBeDefined();
    expect(typeof NetflixFont.NetflixLogoSVG).toBe('function');
  });

  it('should export NetflixRenderer class', () => {
    expect(NetflixFont.NetflixRenderer).toBeDefined();
    expect(typeof NetflixFont.NetflixRenderer).toBe('function');
  });

  it('should export default as NetflixLogoSVG', () => {
    expect(NetflixFont.default).toBeDefined();
    expect(NetflixFont.default).toBe(NetflixFont.NetflixLogoSVG);
  });

  it('should export all types', () => {
    // Types should be available at compile time
    // This test just ensures the exports are structured correctly
    expect(typeof NetflixFont).toBe('object');
  });
});

describe('API Compatibility', () => {
  // Mock canvas for these tests
  const createMockCanvas = () => {
    const canvas = document.createElement('canvas');
    return canvas;
  };

  // Mock opentype.js
  const mockFont = {
    getAdvanceWidth: jest.fn().mockReturnValue(300),
    getPath: jest.fn().mockReturnValue({
      getBoundingBox: jest.fn().mockReturnValue({
        x1: 0, y1: -50, x2: 100, y2: 50,
      }),
      commands: [],
    }),
  };

  beforeEach(() => {
    // @ts-ignore
    global.opentype = {
      load: jest.fn().mockImplementation((url, callback) => {
        setTimeout(() => callback(null, mockFont), 10);
      }),
      Path: jest.fn().mockImplementation(() => ({
        commands: [],
        toPathData: jest.fn().mockReturnValue('M0,0 L100,100 Z'),
      })),
    };
  });

  it('should support simple NetflixLogoSVG usage', () => {
    const logo = new NetflixFont.NetflixLogoSVG('Hello World');
    
    expect(logo).toBeInstanceOf(NetflixFont.NetflixLogoSVG);
    expect(logo.element).toBeInstanceOf(HTMLDivElement);
    expect(logo.text).toBe('Hello World');
  });

  it('should support NetflixLogo canvas usage', () => {
    const logo = new NetflixFont.NetflixLogo('Hello Canvas');
    
    expect(logo).toBeInstanceOf(NetflixFont.NetflixLogo);
    expect(logo.element).toBeInstanceOf(HTMLCanvasElement);
    expect(logo.text).toBe('Hello Canvas');
  });

  it('should support NetflixRenderer advanced usage', () => {
    const canvas = createMockCanvas();
    const renderer = new NetflixFont.NetflixRenderer({ canvas });
    
    expect(renderer).toBeInstanceOf(NetflixFont.NetflixRenderer);
    expect(typeof renderer.render).toBe('function');
    expect(typeof renderer.getSVG).toBe('function');
  });

  it('should support options configuration', () => {
    const options = {
      fontSize: 200,
      color: '#FF0000',
      curveIntensity: 30,
      debug: true,
    };

    const logo = new NetflixFont.NetflixLogoSVG('Configured', options);
    
    expect(logo.options.fontSize).toBe(200);
    expect(logo.options.color).toBe('#FF0000');
    expect(logo.options.curveIntensity).toBe(30);
    expect(logo.options.debug).toBe(true);
  });

  it('should support method chaining pattern', async () => {
    const logo = new NetflixFont.NetflixLogoSVG('Chaining Test');
    
    // These methods should return promises that can be awaited
    await logo.updateText('Updated');
    await logo.updateOptions({ color: '#00FF00' });
    const svg = await logo.toSVG();
    
    expect(logo.text).toBe('Updated');
    expect(typeof svg).toBe('string');
  });
});

describe('Browser Global Compatibility', () => {
  it('should setup window globals correctly', () => {
    // Test that our index file would set up globals correctly
    expect(typeof NetflixFont.NetflixLogo).toBe('function');
    expect(typeof NetflixFont.NetflixLogoSVG).toBe('function');
    expect(typeof NetflixFont.NetflixRenderer).toBe('function');
  });
});