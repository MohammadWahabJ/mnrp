// Auth hooks
export { useAuth } from './use-auth';
export { useCustomAuth } from './use-custom-auth';
export { useAuthError } from './auth-context';

// Auth components
export { AuthErrorProvider } from './auth-context';
export { ConvexAuthWrapper } from './convex-auth-wrapper';

// Utility functions
export { getCookie, clearCookie, setCookie } from './cookie-utils';
export { verifyJWTToken, validateJWTPayload, extractUserInfo } from './jwt-utils';

// Types
export type { CustomJWTPayload } from './jwt-utils';
export type { AuthState } from './use-auth';