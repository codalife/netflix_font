// Main entry point - export high-level components first (developer-friendly API)
export { NetflixLogo } from './components/NetflixLogo';
export { NetflixLogoSVG } from './components/NetflixLogoSVG';

// Export low-level renderer for advanced usage
export { NetflixRenderer } from './core/NetflixRenderer';

// Export all types
export * from './types';
export * from './types/component';

// For backwards compatibility and advanced users
export * from './core';

// Make high-level components available globally for browser usage
import { NetflixLogo } from './components/NetflixLogo';
import { NetflixLogoSVG } from './components/NetflixLogoSVG';
import { NetflixRenderer } from './core/NetflixRenderer';

declare global {
    interface Window {
        NetflixLogo: typeof NetflixLogo;
        NetflixLogoSVG: typeof NetflixLogoSVG;
        NetflixRenderer: typeof NetflixRenderer;
    }
}

if (typeof window !== 'undefined') {
    window.NetflixLogo = NetflixLogo;
    window.NetflixLogoSVG = NetflixLogoSVG;
    window.NetflixRenderer = NetflixRenderer;
}

// Default export is the most commonly used component
export default NetflixLogoSVG;