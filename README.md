# Netflix Font

A powerful TypeScript library for creating Netflix-style curved text effects. Supports Canvas, SVG, and React components with full customization options.

![Netflix Font Demo](https://via.placeholder.com/800x200/0f0f0f/E50914?text=NETFLIX+FONT)

## ✨ Features

- 🎨 **Easy to Use**: Simple, intuitive API - just 2 lines of code to get started
- ⚡ **High Performance**: Smart caching and geometry optimization
- 🎯 **TypeScript**: Full type safety with IntelliSense support
- 📱 **Responsive**: Auto-scaling SVGs and responsive canvas elements
- ⚛️ **React Ready**: Dedicated React components with hooks support
- 🎛️ **Customizable**: Full control over fonts, colors, curves, and effects
- 📦 **Multiple Formats**: Canvas, SVG, and direct DOM elements
- 🌐 **Browser Compatible**: Works in all modern browsers with CDN support

## 🚀 Quick Start

### Installation

```bash
npm install netflix-font
```

### Basic Usage

**Simple DOM elements:**
```javascript
import { NetflixLogoSVG } from 'netflix-font';

// Just 2 lines!
const logo = new NetflixLogoSVG('Hello World');
document.body.appendChild(logo.element);
```

**React components:**
```jsx
import { NetflixLogoSVG } from 'netflix-font/react';

function App() {
  return <NetflixLogoSVG text="Hello React" />;
}
```

**Browser CDN:**
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/opentype.js/1.3.4/opentype.min.js"></script>
<script src="https://unpkg.com/netflix-font/dist/netflix-font-browser.js"></script>
<script>
  const logo = new NetflixLogoSVG('Hello World');
  document.body.appendChild(logo.element);
</script>
```

## 📚 API Reference

### NetflixLogoSVG (Recommended)

Creates scalable SVG elements. Perfect for responsive designs.

```javascript
import { NetflixLogoSVG } from 'netflix-font';

const logo = new NetflixLogoSVG('Your Text', {
  fontSize: 150,           // Font size in pixels
  color: '#E50914',        // Text color
  curveIntensity: 15,      // Curve depth (0 = flat, 50+ = very curved)
  fontUrl: 'custom.ttf',   // Custom font URL
  debug: false,            // Show debug visualization
  className: 'my-logo',    // CSS class name
  style: {                 // Custom CSS styles
    width: '100%',
    maxWidth: '500px'
  }
});

// Append to DOM
document.body.appendChild(logo.element);

// Update dynamically
await logo.updateText('New Text');
await logo.updateOptions({ color: '#00D4FF' });

// Get SVG string
const svgString = await logo.toSVG();
```

### NetflixLogo (Canvas)

Creates canvas elements for pixel-perfect rendering.

```javascript
import { NetflixLogo } from 'netflix-font';

const logo = new NetflixLogo('Your Text', {
  fontSize: 150,
  color: '#E50914',
  curveIntensity: 15
});

document.body.appendChild(logo.element);
```

### React Components

```jsx
import { NetflixLogo, NetflixLogoSVG } from 'netflix-font/react';

function MyComponent() {
  const [text, setText] = useState('NETFLIX');
  
  return (
    <div>
      {/* SVG version (recommended) */}
      <NetflixLogoSVG 
        text={text}
        fontSize={120}
        color="#E50914"
        curveIntensity={20}
        onReady={() => console.log('Ready!')}
        onError={(err) => console.error(err)}
      />
      
      {/* Canvas version */}
      <NetflixLogo 
        text="Canvas Logo"
        fontSize={100}
        color="#00D4FF"
      />
    </div>
  );
}
```

## 🎨 Customization Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `fontSize` | `number` | `150` | Font size in pixels |
| `color` | `string` | `#E50914` | Text color (any CSS color) |
| `curveIntensity` | `number` | `15` | Curve depth (0-100+) |
| `fontUrl` | `string` | Bebas Neue | Custom font URL (.ttf) |
| `debug` | `boolean` | `false` | Show debug visualization |
| `className` | `string` | `netflix-logo` | CSS class name |
| `style` | `object` | `{}` | Custom CSS styles |

## 🔧 Advanced Usage

### Custom Fonts

```javascript
const logo = new NetflixLogoSVG('Custom Font', {
  fontUrl: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxK.woff2'
});
```

### Dynamic Updates

```javascript
const logo = new NetflixLogoSVG('Initial Text');

// Update text only
await logo.updateText('New Text');

// Update multiple options
await logo.updateOptions({
  color: '#FFD700',
  curveIntensity: 30,
  fontSize: 200
});

// Batch update text and options
await logo.update('Batch Update', {
  color: '#00FF00',
  curveIntensity: 45
});
```

### Multiple Instances

```javascript
const logos = [
  new NetflixLogoSVG('ONE', { color: '#E50914' }),
  new NetflixLogoSVG('TWO', { color: '#00D4FF' }),
  new NetflixLogoSVG('THREE', { color: '#FFD700' })
];

logos.forEach(logo => {
  document.body.appendChild(logo.element);
});
```

## 🎯 Use Cases

- **Landing Pages**: Eye-catching hero text
- **Logos & Branding**: Custom curved logo text
- **React Apps**: Dynamic text effects
- **Presentations**: Professional curved titles
- **Marketing Materials**: Netflix-style branding
- **Games & Apps**: Stylized UI text

## 🌟 Examples

Check out the `/examples` directory for:
- [Simple API Examples](examples/simple-api.html) - Basic usage patterns
- [Advanced Examples](examples/index.html) - Interactive demos
- [React Examples](examples/react-example.jsx) - React component usage

## 📖 Migration from v1

If you're upgrading from v1, the new API is much simpler:

```javascript
// v1.x (old way)
const canvas = document.createElement('canvas');
const renderer = new NetflixRenderer({ canvas });
await renderer.waitForReady();
await renderer.render('Hello');
document.body.appendChild(canvas);

// v2.x (new way)
const logo = new NetflixLogoSVG('Hello');
document.body.appendChild(logo.element);
```

## 🛠️ Development

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Watch for changes
npm run dev

# Clean build files
npm run clean
```

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🤝 Contributing

Contributions are welcome! Please read our [contributing guide](CONTRIBUTING.md) for details.

---

**Made with ❤️ for developers who want beautiful curved text effects**