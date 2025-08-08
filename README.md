# Geometric Netflix Logo Renderer

A JavaScript library for creating a Netflix-style geometric text effect on an HTML5 Canvas.

This library takes any string of text and applies a non-linear vertical distortion to the bottom third of the letters, creating a smooth, upward-arcing curve similar to the iconic Netflix logo. It uses `opentype.js` to parse font files for precise vector manipulation and provides a debug mode for visualizing the distortion.

---

## Features

* **Geometric Distortion**: Warps text along a mathematically calculated curve instead of using inaccurate CSS transforms.
* **High-DPI Rendering**: Automatically scales the canvas for crisp, sharp results on Retina and other HiDPI displays.
* **Configurable**: Easily adjust the curve intensity, font size, color, and more.
* **Debug Mode**: A comprehensive debug view to visualize how the distortion is applied.
* **SVG Export**: Export the final distorted logo as a clean, scalable SVG file.

---

## Getting Started

Using the library is straightforward.

### 1. Include the Dependencies

In your HTML file, include `opentype.js` and the `netflix-logo-renderer.js` library.

```html
<!-- Required by the library -->
<script src="[https://cdnjs.cloudflare.com/ajax/libs/opentype.js/1.3.4/opentype.min.js](https://cdnjs.cloudflare.com/ajax/libs/opentype.js/1.3.4/opentype.min.js)"></script>

<!-- The renderer library -->
<script src="./netflix-logo-renderer.js"></script>
```

### 2. Add a Canvas
Add a `<canvas>` element to your HTML where you want the logo to be rendered.

```HTML
<canvas id="my-logo"></canvas>
```

### 3. Initialize the Renderer
In a script tag, create a new instance of the `NetflixLogoRenderer` and pass it your canvas element and any configuration options.

```HTML
<script>
    document.addEventListener('DOMContentLoaded', () => {
        const myCanvas = document.getElementById('my-logo');

        const logoRenderer = new NetflixLogoRenderer({
            canvas: myCanvas,
            curveIntensity: 25,
            debug: true
        });

        // Wait for the font to load, then render your text
        setTimeout(() => {
            logoRenderer.render("MY AWESOME LOGO");
        }, 100);
    });
</script>
```

## Configuration
You can customize the look and feel of the logo by passing a configuration object to the constructor.

| Option           |  Type   |                          Default |                    Description                     |
| :--------------- | :-----: | -------------------------------: | :------------------------------------------------: |
| `canvas`         | Element |                     **Required** |         The `<canvas>` element to draw on.         |
| `fontUrl`        | String  | `.../TypoPRO-BebasNeue-Bold.ttf` |        URL to a `.ttf` or `.otf` font file.        |
| `fontSize`       | Number  |                            `150` |              The font size in pixels.              |
| `textColor`      | String  |                          #E50914 |          The color of the rendered text.           |
| `curveIntensity` | Number  |                               15 | Controls the depth of the curve. Higher is deeper. |
| `debug`          | Boolean |                            false |    Set to true to show the debug visualization.    |

## Exporting to SVG
The library includes a handy `getSVG()` method to export the final result.

```JavaScript
// After rendering, you can get the SVG string
const svgCode = logoRenderer.getSVG("MY AWESOME LOGO");

// You can then use this string to, for example, create a download link
const blob = new Blob([svgCode], { type: 'image/svg+xml' });
const url = URL.createObjectURL(blob);
// ... create and click an <a> tag to download
```

## Contributing
For more technical details on how the library works or to see how you can help improve it, please see the [CONTRIBUTING.md](./CONTRIBUTE.md) file.