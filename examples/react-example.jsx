// React Example Usage
// This demonstrates how developers would use the Netflix Font library in React

// import React, { useState } from 'react';
import { NetflixLogo, NetflixLogoSVG } from 'netflix-font/react';

// Basic usage component
const BasicExample = () => {
  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <h2>Basic Usage</h2>
      <NetflixLogoSVG text="Hello React" />
    </div>
  );
};

// Interactive component
const InteractiveExample = () => {
  const [text, setText] = useState('INTERACTIVE');
  const [color, setColor] = useState('#E50914');
  const [curveIntensity, setCurveIntensity] = useState(15);

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Interactive Example</h2>

      <div style={{ marginBottom: '2rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <label>
            Text:
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              style={{ marginLeft: '0.5rem', padding: '0.5rem' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label>
            Color:
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              style={{ marginLeft: '0.5rem', padding: '0.5rem' }}
            >
              <option value="#E50914">Netflix Red</option>
              <option value="#00D4FF">Blue</option>
              <option value="#FFD700">Gold</option>
              <option value="#00FF00">Green</option>
            </select>
          </label>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label>
            Curve Intensity:
            <input
              type="range"
              min="0"
              max="50"
              value={curveIntensity}
              onChange={(e) => setCurveIntensity(Number(e.target.value))}
              style={{ marginLeft: '0.5rem' }}
            />
            {curveIntensity}
          </label>
        </div>
      </div>

      <div style={{ textAlign: 'center', backgroundColor: '#000', padding: '2rem', borderRadius: '8px' }}>
        <NetflixLogoSVG
          text={text}
          color={color}
          curveIntensity={curveIntensity}
          fontSize={120}
        />
      </div>
    </div>
  );
};

// Comparison component
const ComparisonExample = () => {
  return (
    <div style={{ padding: '2rem' }}>
      <h2>Canvas vs SVG Comparison</h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '2rem',
        backgroundColor: '#000',
        padding: '2rem',
        borderRadius: '8px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h3>Canvas Version</h3>
          <NetflixLogo
            text="CANVAS"
            fontSize={100}
            color="#E50914"
          />
          <p style={{ fontSize: '0.9rem', color: '#888', marginTop: '1rem' }}>
            Better for pixel-perfect rendering
          </p>
        </div>

        <div style={{ textAlign: 'center' }}>
          <h3>SVG Version</h3>
          <NetflixLogoSVG
            text="SVG"
            fontSize={100}
            color="#00D4FF"
          />
          <p style={{ fontSize: '0.9rem', color: '#888', marginTop: '1rem' }}>
            Scalable and lightweight
          </p>
        </div>
      </div>
    </div>
  );
};

// Multiple logos with different styles
const MultipleLogosExample = () => {
  const logoConfigs = [
    { text: 'REACT', color: '#61DAFB', curveIntensity: 10 },
    { text: 'NETFLIX', color: '#E50914', curveIntensity: 25 },
    { text: 'AWESOME', color: '#FFD700', curveIntensity: 40 }
  ];

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Multiple Logos</h2>

      <div style={{
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        backgroundColor: '#000',
        padding: '2rem',
        borderRadius: '8px',
        flexWrap: 'wrap'
      }}>
        {logoConfigs.map((config, index) => (
          <NetflixLogoSVG
            key={index}
            text={config.text}
            color={config.color}
            curveIntensity={config.curveIntensity}
            fontSize={80}
            style={{ margin: '1rem' }}
          />
        ))}
      </div>
    </div>
  );
};

// Main App component
const App = () => {
  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      backgroundColor: '#0f0f0f',
      color: '#e0e0e0',
      minHeight: '100vh',
      padding: '2rem'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{
          textAlign: 'center',
          color: '#E50914',
          fontSize: '3rem',
          marginBottom: '1rem'
        }}>
          Netflix Font React Examples
        </h1>

        <p style={{
          textAlign: 'center',
          color: '#888',
          fontSize: '1.2rem',
          marginBottom: '3rem'
        }}>
          Easy to use React components with full TypeScript support
        </p>

        <BasicExample />
        <InteractiveExample />
        <ComparisonExample />
        <MultipleLogosExample />

        <div style={{
          textAlign: 'center',
          marginTop: '4rem',
          padding: '2rem',
          backgroundColor: '#1a1a1a',
          borderRadius: '8px'
        }}>
          <h3>Installation</h3>
          <div style={{
            backgroundColor: '#000',
            padding: '1rem',
            borderRadius: '4px',
            fontFamily: 'monospace',
            color: '#00ff00',
            marginTop: '1rem'
          }}>
            npm install netflix-font
          </div>

          <h3 style={{ marginTop: '2rem' }}>Import</h3>
          <div style={{
            backgroundColor: '#000',
            padding: '1rem',
            borderRadius: '4px',
            fontFamily: 'monospace',
            color: '#00ff00',
            marginTop: '1rem'
          }}>
            import &#123; NetflixLogo, NetflixLogoSVG &#125; from 'netflix-font/react';
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;