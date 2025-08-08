// Main entry point - export the renderer class and types
export { NetflixRenderer } from './core/NetflixRenderer';
export * from './types';

// Make NetflixRenderer available globally for browser usage
import { NetflixRenderer } from './core/NetflixRenderer';
declare global {
    interface Window {
        NetflixRenderer: typeof NetflixRenderer;
    }
}

if (typeof window !== 'undefined') {
    window.NetflixRenderer = NetflixRenderer;
}