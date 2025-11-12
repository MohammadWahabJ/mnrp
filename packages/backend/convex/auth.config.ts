export default {
    providers: [
      // Clerk for admin
      {
        domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
        applicationID: "convex",
      },
      
      // Custom JWT for portal
      {
        type: "customJwt",
        applicationID: "ki-quadrat",
        issuer: "https://ipaustria.com",
        jwks: "https://org-static-file.b-cdn.net/.well-known/jwks.json",
        algorithm: "RS256",
      }
    ]
  };