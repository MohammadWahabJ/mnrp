import { jwtVerify, createRemoteJWKSet, type JWTPayload } from 'jose';
import { api } from '@workspace/backend/_generated/api';

const JWKS_URL = process.env.NEXT_PUBLIC_JWKS_URL || 'https://org-static-file.b-cdn.net/.well-known/jwks.json';
const AUDIENCE = process.env.NEXT_PUBLIC_AUDIENCE || 'ki-quadrat';

// Helper function to create JWKS on-demand with proper error handling
async function getJWKS() {
  try {
    return createRemoteJWKSet(new URL(JWKS_URL), {
      timeoutDuration: 5000, // 5 seconds timeout
      cooldownDuration: 15000, // 15 seconds cooldown between failures
    });
  } catch (error) {
    throw new Error(`Failed to initialize JWKS: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export interface CustomJWTPayload extends JWTPayload {
  data?: {
    gemeinde_name: string;
    gemeinde_kundennummer: number;
    gemeinde_adresse: string;
    gemeinde_plz: string;
    gemeinde_ort: string;
    gemeinde_email: string;
    user_id: string;
    user_vorname: string;
    user_nachname: string;
    user_email: string;
    gemeinde_role: string;
    gemeinde_telefon?: string;
    bookings?: Array<{ assistant_id?: string }>;
    public_assistant_id?: string;
  };
}

/**
 * Verifies a JWT token using the remote JWKS with comprehensive error handling
 * and processes authentication with Convex database
 */
export async function verifyJWTToken(token: string, processAuth: boolean = true): Promise<{
  isValid: boolean;
  payload?: CustomJWTPayload;
  error?: string;
  authData?: {
    municipalityId: string;
    municipalityUserId: string;
  };
}> {
  // Input validation
  if (!token || typeof token !== 'string') {
    return {
      isValid: false,
      error: 'Invalid token: Token is required and must be a string',
    };
  }

  // Check JWT format
  const parts = token.split('.');
  if (parts.length !== 3) {
    return {
      isValid: false,
      error: 'Invalid JWT format: Token must have exactly 3 parts separated by dots',
    };
  }

  // Wrap everything in comprehensive error handling
  try {
    // Try production-grade verification first
    try {

      // Get JWKS on-demand with timeout
      const jwks = await Promise.race([
        getJWKS(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('JWKS fetch timeout')), 8000)
        )
      ]);

      // Perform JWT verification
      const { payload } = await jwtVerify(token, jwks as Awaited<ReturnType<typeof getJWKS>>, {
        audience: AUDIENCE,
      });

      const customPayload = payload as CustomJWTPayload;
      let authData;

      // Process authentication with Convex if requested and data is available
      if (processAuth && customPayload.data) {
        try {
          const { ConvexHttpClient } = await import('convex/browser');
          const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
          
          if (convexUrl) {
            const convex = new ConvexHttpClient(convexUrl);
            const result = await convex.action(api.portal.auth.authenticateFromJWT, {
              jwtPayload: { data: customPayload.data },
            });
            
            authData = {
              municipalityId: result.municipalityId,
              municipalityUserId: result.municipalityUserId,
            };
          }
        } catch (convexError) {
          console.warn('Failed to process authentication with Convex:', convexError);
          // Continue without auth data - don't fail the entire verification
        }
      }

      return {
        isValid: true,
        payload: customPayload,
        authData,
      };

    } catch (verificationError) {

      // Parse specific error types
      let specificError = 'Token verification failed';
      if (verificationError instanceof Error) {
        const errorMsg = verificationError.message.toLowerCase();

        if (errorMsg.includes('expired') || errorMsg.includes('exp')) {
          specificError = 'Your session has expired. Please sign in again.';
        } else if (errorMsg.includes('audience') || errorMsg.includes('aud')) {
          specificError = 'Token is not valid for this application';
        } else if (errorMsg.includes('signature') || errorMsg.includes('invalid signature')) {
          specificError = 'Token signature is invalid';
        } else if (errorMsg.includes('fetch') || errorMsg.includes('network') || errorMsg.includes('timeout')) {
          specificError = 'Unable to verify token: Network connectivity issues';
        } else if (errorMsg.includes('jwks') || errorMsg.includes('key')) {
          specificError = 'Token verification service temporarily unavailable';
        } else if (errorMsg.includes('malformed') || errorMsg.includes('invalid')) {
          specificError = 'Token format is invalid';
        }
      }

      // Development fallback - decode without verification BUT check expiration
      if (process.env.NODE_ENV === 'development') {
        try {
          const [, payloadPart] = parts;
          if (!payloadPart) {
            return {
              isValid: false,
              error: 'Token format is invalid',
            };
          }
          // Handle URL-safe base64 padding
          const paddedPayload = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
          const decodedPayload = JSON.parse(atob(paddedPayload));

          // Even in development, check if token is expired
          if (decodedPayload.exp && decodedPayload.exp < Math.floor(Date.now() / 1000)) {
            return {
              isValid: false,
              error: 'Your session has expired. Please request a new authentication token.',
            };
          }

          // Don't allow development bypass for expired tokens detected in error message
          if (specificError.toLowerCase().includes('expired')) {
            return {
              isValid: false,
              error: specificError,
            };
          }

          const customPayload = decodedPayload as CustomJWTPayload;
          let authData;

          // Process authentication with Convex if requested and data is available
          if (processAuth && customPayload.data) {
            try {
              const { ConvexHttpClient } = await import('convex/browser');
              const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
              
              if (convexUrl) {
                const convex = new ConvexHttpClient(convexUrl);
                const result = await convex.action(api.portal.auth.authenticateFromJWT, {
                  jwtPayload: { data: customPayload.data },
                });
                
                authData = {
                  municipalityId: result.municipalityId,
                  municipalityUserId: result.municipalityUserId,
                };
              }
            } catch (convexError) {
              console.warn('Failed to process authentication with Convex:', convexError);
              // Continue without auth data - don't fail the entire verification
            }
          }

          return {
            isValid: true,
            payload: customPayload,
            authData,
          };
        } catch {
          return {
            isValid: false,
            error: 'Token is malformed and cannot be decoded',
          };
        }
      }

      // Production mode - strict error handling
      return {
        isValid: false,
        error: specificError,
      };
    }

  } catch (unexpectedError) {
    // Final catch-all for any unexpected errors
    const errorMessage = unexpectedError instanceof Error
      ? `Authentication system error: ${unexpectedError.message}`
      : 'Unexpected authentication system error occurred';

    return {
      isValid: false,
      error: errorMessage,
    };
  }
}

/**
 * Validates JWT payload structure and required fields
 */
export function validateJWTPayload(payload: CustomJWTPayload): {
  isValid: boolean;
  error?: string;
} {
  // Basic JWT claims validation
  if (!payload.sub) {
    return {
      isValid: false,
      error: 'Missing subject in token',
    };
  }

  if (!payload.data) {
    return {
      isValid: false,
      error: 'Missing data in token payload',
    };
  }

  // User validation
  if (!payload.data.user_id) {
    return {
      isValid: false,
      error: 'Missing user_id in token data',
    };
  }

  // Additional validation logic can be added here as needed

  return {
    isValid: true,
  };
}

/**
 * Extracts essential user info from JWT payload for easier access
 */
export function extractUserInfo(payload: CustomJWTPayload, authData?: { municipalityId: string; municipalityUserId: string }) {
  return {
    userId: payload.data?.user_id,
    userEmail: payload.data?.user_email,
    userName: `${payload.data?.user_vorname || ''} ${payload.data?.user_nachname || ''}`.trim(),
    firstName: payload.data?.user_vorname,
    lastName: payload.data?.user_nachname,
    gemeindeName: payload.data?.gemeinde_name,
    gemeindeRole: payload.data?.gemeinde_role,
    gemeindeKundennummer: payload.data?.gemeinde_kundennummer,
    municipalityId: authData?.municipalityId,
    municipalityUserId: authData?.municipalityUserId,
  };
}
