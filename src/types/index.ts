// Re-export all types from submodules
export * from './config';
export * from './geometry';

// Re-export relevant opentype.js types for convenience
export type { Font, BoundingBox, PathCommand, Path } from 'opentype.js';