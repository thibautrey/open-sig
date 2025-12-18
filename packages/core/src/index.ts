/**
 * @opensig/core - Core domain types and validators
 * 
 * This package enforces the RAW → MAP → VIEW architecture.
 */

// RAW Layer
export * from './raw';

// MAP Layer
export * from './map';

// VIEW Layer
export * from './view';

// Dependency Management
export * from './dependencies';

// Versioning & Provenance
export * from './versioning';

// Re-export zod for convenience
export { z } from 'zod';
