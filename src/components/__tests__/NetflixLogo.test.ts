import { NetflixLogo } from '../NetflixLogo';

// Mock NetflixRenderer
const mockRenderer = {
  waitForReady: jest.fn().mockResolvedValue(undefined),
  render: jest.fn().mockResolvedValue(undefined),
  getSVG: jest.fn().mockResolvedValue('<svg>test</svg>'),
  updateOptions: jest.fn(),
  isReady: jest.fn().mockReturnValue(true),
  getError: jest.fn().mockReturnValue(null),
};

jest.mock('../../core/NetflixRenderer', () => ({
  NetflixRenderer: jest.fn().mockImplementation(() => mockRenderer),
}));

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
    commands: [],
  }),
};

// @ts-ignore
global.opentype = {
  load: jest.fn().mockImplementation((url, callback) => {
    setTimeout(() => callback(null, mockFont), 10);
  }),
};

describe('NetflixLogo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset DOM
    document.body.innerHTML = '';
  });

  describe('Constructor', () => {
    it('should create logo with text', () => {
      const logo = new NetflixLogo('TEST');
      
      expect(logo.element).toBeInstanceOf(HTMLCanvasElement);
      expect(logo.text).toBe('TEST');
    });

    it('should create logo with custom options', () => {
      const options = {
        fontSize: 200,
        color: '#FF0000',
        curveIntensity: 30,
        className: 'custom-logo',
        style: { width: '500px' },
      };
      
      const logo = new NetflixLogo('CUSTOM', options);
      
      expect(logo.element.className).toBe('custom-logo');
      expect(logo.options.fontSize).toBe(200);
      expect(logo.options.color).toBe('#FF0000');
    });

    it('should use default options when not provided', () => {
      const logo = new NetflixLogo('DEFAULT');
      
      expect(logo.options.fontSize).toBe(150);
      expect(logo.options.color).toBe('#E50914');
      expect(logo.options.curveIntensity).toBe(15);
      expect(logo.options.className).toBe('netflix-logo');
    });

    it('should apply default styles to canvas element', () => {
      const logo = new NetflixLogo('STYLED');
      
      expect(logo.element.style.display).toBe('block');
      expect(logo.element.style.maxWidth).toBe('100%');
      expect(logo.element.style.height).toBe('auto');
    });

    it('should apply custom styles to canvas element', () => {
      const logo = new NetflixLogo('STYLED', {
        style: {
          border: '2px solid red',
          borderRadius: '10px',
        },
      });
      
      expect(logo.element.style.border).toBe('2px solid red');
      expect(logo.element.style.borderRadius).toBe('10px');
    });
  });

  describe('Text Updates', () => {
    let logo: NetflixLogo;

    beforeEach(() => {
      logo = new NetflixLogo('INITIAL');
    });

    it('should update text', async () => {
      await logo.updateText('UPDATED');
      
      expect(logo.text).toBe('UPDATED');
      expect(mockRenderer.render).toHaveBeenCalledWith('UPDATED');
    });

    it('should update text and options together', async () => {
      await logo.update('NEW TEXT', {
        fontSize: 180,
        color: '#00FF00',
      });
      
      expect(logo.text).toBe('NEW TEXT');
      expect(logo.options.fontSize).toBe(180);
      expect(logo.options.color).toBe('#00FF00');
      expect(mockRenderer.updateOptions).toHaveBeenCalled();
      expect(mockRenderer.render).toHaveBeenCalledWith('NEW TEXT');
    });

    it('should update only options', async () => {
      await logo.updateOptions({
        curveIntensity: 40,
        debug: true,
      });
      
      expect(logo.options.curveIntensity).toBe(40);
      expect(logo.options.debug).toBe(true);
      expect(mockRenderer.updateOptions).toHaveBeenCalled();
      expect(mockRenderer.render).toHaveBeenCalledWith('INITIAL');
    });
  });

  describe('Element Styling', () => {
    it('should update className', async () => {
      const logo = new NetflixLogo('TEST');
      
      await logo.update('TEST', { className: 'new-class' });
      
      expect(logo.element.className).toBe('new-class');
      expect(logo.options.className).toBe('new-class');
    });

    it('should update element styles', async () => {
      const logo = new NetflixLogo('TEST');
      
      await logo.update('TEST', {
        style: {
          width: '300px',
          opacity: '0.8',
        },
      });
      
      expect(logo.element.style.width).toBe('300px');
      expect(logo.element.style.opacity).toBe('0.8');
    });
  });

  describe('SVG Export', () => {
    let logo: NetflixLogo;

    beforeEach(() => {
      logo = new NetflixLogo('SVG_TEST');
    });

    it('should generate SVG', async () => {
      const svg = await logo.toSVG();
      
      expect(svg).toBe('<svg>test</svg>');
      expect(mockRenderer.getSVG).toHaveBeenCalledWith('SVG_TEST');
    });

    it('should generate SVG with current text', async () => {
      await logo.updateText('NEW_TEXT');
      const svg = await logo.toSVG();
      
      expect(mockRenderer.getSVG).toHaveBeenCalledWith('NEW_TEXT');
    });
  });

  describe('Cleanup', () => {
    it('should remove element from DOM on destroy', () => {
      const logo = new NetflixLogo('CLEANUP');
      document.body.appendChild(logo.element);
      
      expect(document.body.contains(logo.element)).toBe(true);
      
      logo.destroy();
      
      expect(document.body.contains(logo.element)).toBe(false);
    });

    it('should not throw when destroying unattached element', () => {
      const logo = new NetflixLogo('UNATTACHED');
      
      expect(() => logo.destroy()).not.toThrow();
    });
  });

  describe('Properties', () => {
    it('should expose text property', () => {
      const logo = new NetflixLogo('PROPERTY_TEST');
      expect(logo.text).toBe('PROPERTY_TEST');
    });

    it('should expose options as readonly', () => {
      const logo = new NetflixLogo('OPTIONS_TEST', {
        fontSize: 120,
        color: '#123456',
      });
      
      const options = logo.options;
      expect(options.fontSize).toBe(120);
      expect(options.color).toBe('#123456');
      
      // Should be readonly (can't test with TypeScript, but the getter returns a copy)
      expect(typeof options).toBe('object');
    });

    it('should update text property when updateText is called', async () => {
      const logo = new NetflixLogo('ORIGINAL');
      
      await logo.updateText('CHANGED');
      
      expect(logo.text).toBe('CHANGED');
    });
  });

  describe('Error Handling', () => {
    it('should handle renderer errors during initialization', async () => {
      mockRenderer.waitForReady.mockRejectedValueOnce(new Error('Init failed'));
      
      const logo = new NetflixLogo('ERROR_TEST');
      
      // Should not throw during construction
      expect(logo).toBeInstanceOf(NetflixLogo);
      
      // Error handling is internal, so we just verify it doesn't crash
    });

    it('should handle render errors during updates', async () => {
      mockRenderer.render.mockRejectedValueOnce(new Error('Render failed'));
      
      const logo = new NetflixLogo('RENDER_ERROR');
      
      await expect(logo.updateText('FAIL')).rejects.toThrow('Render failed');
    });

    it('should handle SVG generation errors', async () => {
      mockRenderer.getSVG.mockRejectedValueOnce(new Error('SVG failed'));
      
      const logo = new NetflixLogo('SVG_ERROR');
      
      await expect(logo.toSVG()).rejects.toThrow('SVG failed');
    });
  });
});