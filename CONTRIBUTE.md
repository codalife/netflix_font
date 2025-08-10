# Contributing to the Geometric Netflix Logo Renderer

First off, thank you for considering contributing! This project is a fun exploration of what's possible with font manipulation on the HTML5 Canvas. Any help, from bug fixes to new features, is greatly appreciated.

---

## How It Works: The Core Logic

The renderer doesn't use simple CSS transforms or SVG filters, which proved to be inaccurate. Instead, it uses a precise geometric distortion process powered by `opentype.js`.

Here’s the step-by-step breakdown:

1.  **Font Parsing**: The library first loads a `.ttf` font file using `opentype.js`. This gives it access to the raw vector data (lines and curves) that make up each character.

2.  **Guide Circle Calculation**: It calculates an "invisible" guide circle that defines the final curve. This circle is mathematically determined to be perfectly tangent to the center of the text's bottom edge. The `curveIntensity` parameter controls how much this circle rises, defining its radius and position.

3.  **Vertical Distortion**: The script then iterates through every point of every character in the provided text. For each point, it performs the following check:
    * **Is the point in the lower part of the letter?** It checks if the point's vertical position is in the bottom 2/3 of its character's bounding box.
    * **If so, calculate the "lift"**: It determines the vertical distance between the flat bottom of the text and the guide circle at the point's specific horizontal (x) position.
    * **Apply the lift**: It moves the point **straight down** by the calculated lift amount. Points in the upper part of the letter are not moved.

4.  **Rebuilding the Letter**: After all the points for a character have been distorted, the script rebuilds the letter's shape as a `Path2D` object. This method correctly preserves the "holes" (counters) in letters like 'O', 'A', 'R', etc.

5.  **Rendering**: Finally, it fills the newly created `Path2D` shape on the canvas, resulting in a smoothly warped letter.

---

## Using the Debug Mode

To understand what's happening under the hood, you can use the **"Show Debug View"** checkbox on the demo page. This will overlay several helpful visualizations on the canvas:

* **Green Circle**: This is the main guide circle that defines the curve. All distorted points are mapped to this line.
* **Blue Dots**: These mark the **original** position of a point before it was moved.
* **Yellow Dots**: These mark the **new** position of a point after it has been lifted onto the curve.
* **White Lines**: These connect each blue dot to its corresponding yellow dot, clearly showing the vertical "lift" transformation.

By toggling this view, you can easily see how the `curveIntensity` affects the guide circle and how the distortion logic is applied to the letters.

---

## How to Contribute: To-Do & Known Issues

This project is a great proof-of-concept, but there are several areas for improvement. Pull requests are welcome!

### ❌ Known Issues

1.  **The "S" Problem**: Letters with complex, non-flat bottoms like 'S', 'G', or 'C' don't currently distort correctly. Because the logic applies a uniform vertical lift to the bottom third, it creates an unnatural "shelf" effect on these characters. A more advanced approach is needed to handle these gracefully.

2.  **Ugly Single Letters**: The current circle calculation is based on the width of the entire text string. When rendering a single letter, the "chord length" is very small, resulting in a tiny, tight, and unappealing curve. The logic should be adapted to produce a more aesthetically pleasing arc for single characters or very short words.

### ✨ Future Ideas

* **Performance Optimization**: For very long strings of text, the point-by-point distortion can be performance-intensive. Investigating optimizations could be valuable.
* **Advanced Warping**: Explore non-linear distortion, where the amount of lift is not uniform but follows a gradient (e.g., points closer to the bottom are lifted more).
* **Fancy annimation** Create Neflix style entry animation.

To contribute, please fork the repository, create a new branch for your feature or bug fix, and submit a pull request with a clear description of your changes.