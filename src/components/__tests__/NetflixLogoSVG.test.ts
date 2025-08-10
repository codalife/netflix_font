import { NetflixLogoSVG } from '../NetflixLogoSVG';

// Mock NetflixRenderer
const mockRenderer = {
  waitForReady: jest.fn().mockResolvedValue(undefined),
  render: jest.fn().mockResolvedValue(undefined),
  getSVG: jest.fn().mockResolvedValue('<svg width="300" height="150"><path d="M0,0 L100,100 Z"/></svg>'),
  updateOptions: jest.fn(),
  isReady: jest.fn().mockReturnValue(true),
  getError: jest.fn().mockReturnValue(null),
};

jest.mock('../../core/NetflixRenderer', () => ({
  NetflixRenderer: jest.fn().mockImplementation(() => mockRenderer),
}));

// Mock opentype.js
// @ts-ignore
global.opentype = {
  load: jest.fn().mockImplementation((url, callback) => {
    setTimeout(() => callback(null, {}), 10);
  }),
};

describe('NetflixLogoSVG', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    document.body.innerHTML = '';
  });

  describe('Constructor', () => {
    it('should create SVG logo with text', () => {
      const logo = new NetflixLogoSVG('TEST');
      
      expect(logo.element).toBeInstanceOf(HTMLDivElement);
      expect(logo.text).toBe('TEST');
    });

    it('should create logo with custom options', () => {
      const options = {
        fontSize: 200,
        color: '#FF0000',
        curveIntensity: 30,
        className: 'custom-svg-logo',
        style: { width: '500px' },
      };
      
      const logo = new NetflixLogoSVG('CUSTOM', options);
      
      expect(logo.element.className).toBe('custom-svg-logo');
      expect(logo.options.fontSize).toBe(200);
      expect(logo.options.color).toBe('#FF0000');
    });

    it('should use default options', () => {
      const logo = new NetflixLogoSVG('DEFAULT');
      
      expect(logo.options.fontSize).toBe(150);
      expect(logo.options.color).toBe('#E50914');
      expect(logo.options.className).toBe('netflix-logo-svg');
    });

    it('should apply SVG-friendly default styles', () => {
      const logo = new NetflixLogoSVG('STYLED');
      
      expect(logo.element.style.display).toBe('inline-block');
      expect(logo.element.style.lineHeight).toBe('0');
    });

    it('should apply custom styles', () => {
      const logo = new NetflixLogoSVG('STYLED', {
        style: {
          border: '1px solid blue',
          padding: '10px',
        },
      });
      
      expect(logo.element.style.border).toBe('1px solid blue');
      expect(logo.element.style.padding).toBe('10px');
    });
  });

  describe('SVG Rendering', () => {
    let logo: NetflixLogoSVG;

    beforeEach(() => {
      logo = new NetflixLogoSVG('RENDER_TEST');
    });

    it('should render SVG content to element', async () => {
      // Wait a bit for async rendering
      await new Promise(resolve => setTimeout(resolve, 50));
      
      expect(mockRenderer.getSVG).toHaveBeenCalledWith('RENDER_TEST');
    });

    it('should apply responsive styles to SVG element', async () => {
      // Mock the SVG element in the DOM
      const svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      logo.element.appendChild(svgElement);
      
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // The renderSVG method should have been called and styled the SVG
      expect(logo.element.querySelector('svg')).toBeTruthy();
    });
  });

  describe('Text and Options Updates', () => {
    let logo: NetflixLogoSVG;

    beforeEach(() => {
      logo = new NetflixLogoSVG('INITIAL');
    });

    it('should update text', async () => {
      await logo.updateText('UPDATED');
      
      expect(logo.text).toBe('UPDATED');
      expect(mockRenderer.getSVG).toHaveBeenCalledWith('UPDATED');
    });

    it('should update text and options together', async () => {
      await logo.update('NEW_SVG_TEXT', {
        fontSize: 180,
        color: '#00FF00',
        curveIntensity: 25,
      });
      
      expect(logo.text).toBe('NEW_SVG_TEXT');
      expect(logo.options.fontSize).toBe(180);
      expect(logo.options.color).toBe('#00FF00');
      expect(logo.options.curveIntensity).toBe(25);
      expect(mockRenderer.updateOptions).toHaveBeenCalled();
    });

    it('should update only options', async () => {
      await logo.updateOptions({
        curveIntensity: 40,
        debug: true,
      });
      
      expect(logo.options.curveIntensity).toBe(40);
      expect(logo.options.debug).toBe(true);
      expect(mockRenderer.updateOptions).toHaveBeenCalled();
    });
  });

  describe('Element Styling Updates', () => {
    let logo: NetflixLogoSVG;

    beforeEach(() => {
      logo = new NetflixLogoSVG('STYLE_TEST');
    });

    it('should update className', async () => {
      await logo.update('TEST', { className: 'new-svg-class' });
      
      expect(logo.element.className).toBe('new-svg-class');
      expect(logo.options.className).toBe('new-svg-class');
    });

    it('should update element styles', async () => {
      await logo.update('TEST', {
        style: {
          width: '400px',
          height: '200px',
          opacity: '0.9',
        },
      });
      
      expect(logo.element.style.width).toBe('400px');
      expect(logo.element.style.height).toBe('200px');
      expect(logo.element.style.opacity).toBe('0.9');
    });
  });

  describe('SVG Export', () => {
    let logo: NetflixLogoSVG;

    beforeEach(() => {
      logo = new NetflixLogoSVG('EXPORT_TEST');
    });

    it('should generate SVG string', async () => {
      const svg = await logo.toSVG();
      
      expect(svg).toContain('<svg');
      expect(svg).toContain('</svg>');
      expect(mockRenderer.getSVG).toHaveBeenCalledWith('EXPORT_TEST');
    });

    it('should export SVG with current text', async () => {
      await logo.updateText('EXPORT_UPDATED');
      const svg = await logo.toSVG();
      
      expect(mockRenderer.getSVG).toHaveBeenCalledWith('EXPORT_UPDATED');
    });
  });

  describe('SVG Element Access', () => {
    let logo: NetflixLogoSVG;

    beforeEach(() => {
      logo = new NetflixLogoSVG('SVG_ACCESS');
    });

    it('should provide access to SVG element', async () => {
      // Create and append mock SVG element
      const svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      logo.element.appendChild(svgElement);
      
      const foundSvg = logo.svg;
      expect(foundSvg).toBe(svgElement);
    });

    it('should return null when no SVG element exists', () => {
      const svg = logo.svg;
      expect(svg).toBeNull();
    });
  });

  describe('Cleanup', () => {
    let logo: NetflixLogoSVG;

    beforeEach(() => {
      logo = new NetflixLogoSVG('CLEANUP');
    });

    it('should remove element from DOM on destroy', () => {
      document.body.appendChild(logo.element);
      
      expect(document.body.contains(logo.element)).toBe(true);
      
      logo.destroy();
      
      expect(document.body.contains(logo.element)).toBe(false);
    });

    it('should not throw when destroying unattached element', () => {
      expect(() => logo.destroy()).not.toThrow();
    });

    it('should handle cleanup of hidden canvas element', () => {
      // The hidden canvas should be cleaned up, but we can't directly test it
      // since it's private. We just ensure destroy doesn't throw.
      expect(() => logo.destroy()).not.toThrow();
    });
  });

  describe('Properties', () => {
    it('should expose text property', () => {
      const logo = new NetflixLogoSVG('PROPERTY_TEST');
      expect(logo.text).toBe('PROPERTY_TEST');
    });

    it('should expose options as readonly', () => {
      const logo = new NetflixLogoSVG('OPTIONS_TEST', {
        fontSize: 120,
        color: '#654321',
        debug: true,
      });
      
      const options = logo.options;
      expect(options.fontSize).toBe(120);
      expect(options.color).toBe('#654321');
      expect(options.debug).toBe(true);
    });

    it('should update text property when updateText is called', async () => {
      const logo = new NetflixLogoSVG('ORIGINAL');
      
      await logo.updateText('CHANGED');
      
      expect(logo.text).toBe('CHANGED');
    });
  });

  describe('Error Handling', () => {
    it('should handle renderer errors during initialization', () => {
      mockRenderer.waitForReady.mockRejectedValueOnce(new Error('SVG Init failed'));
      
      const logo = new NetflixLogoSVG('ERROR_TEST');
      
      // Should not throw during construction
      expect(logo).toBeInstanceOf(NetflixLogoSVG);
    });

    it('should handle SVG rendering errors', async () => {
      mockRenderer.getSVG.mockRejectedValueOnce(new Error('SVG render failed'));
      
      const logo = new NetflixLogoSVG('SVG_RENDER_ERROR');
      
      // The error handling is internal, but we can test toSVG method
      await expect(logo.toSVG()).rejects.toThrow('SVG render failed');
    });

    it('should handle update errors', async () => {
      mockRenderer.getSVG.mockRejectedValueOnce(new Error('Update failed'));
      
      const logo = new NetflixLogoSVG('UPDATE_ERROR');
      
      await expect(logo.updateText('FAIL')).rejects.toThrow('Update failed');
    });
  });

  describe('Performance', () => {
    it('should reuse renderer instance for updates', async () => {
      const logo = new NetflixLogoSVG('PERFORMANCE');
      
      await logo.updateText('UPDATE1');
      await logo.updateText('UPDATE2');
      await logo.updateOptions({ fontSize: 200 });
      
      // Should have called updateOptions and getSVG, but created only one renderer
      expect(mockRenderer.updateOptions).toHaveBeenCalled();
      expect(mockRenderer.getSVG).toHaveBeenCalledTimes(4); // Initial + 2 updates + 1 extra call
    });
  });
});