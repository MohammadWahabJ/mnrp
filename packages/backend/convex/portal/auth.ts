import { mutation, internalMutation, internalQuery, action } from "../_generated/server";
import { v } from "convex/values";
import { Id } from "../_generated/dataModel";
import { internal } from "../_generated/api";

/**
 * Internal function to find or create a municipality based on JWT data
 */
export const ensureMunicipality = internalMutation({
  args: {
    municipalityNumber: v.number(),
    municipalityName: v.string(),
    municipalityAddress: v.string(),
    municipalityCity: v.string(),
    municipalityZip: v.string(),
    municipalityEmail: v.string(),
    municipalityPhone: v.optional(v.string()),
  },
  returns: v.id("municipalities"),
  handler: async (ctx, args) => {
    // Check if municipality already exists
    const existingMunicipality = await ctx.db
      .query("municipalities")
      .withIndex("by_municipality_number", (q) => 
        q.eq("municipalityNumber", args.municipalityNumber)
      )
      .unique();

    if (existingMunicipality) {
      // Update existing municipality with latest data
      await ctx.db.patch(existingMunicipality._id, {
        municipalityName: args.municipalityName,
        municipalityAddress: args.municipalityAddress,
        municipalityCity: args.municipalityCity,
        municipalityZip: args.municipalityZip,
        municipalityEmail: args.municipalityEmail,
        municipalityPhone: args.municipalityPhone,
      });
      return existingMunicipality._id;
    }

    // Create new municipality
    const municipalityId = await ctx.db.insert("municipalities", {
      municipalityNumber: args.municipalityNumber,
      municipalityName: args.municipalityName,
      municipalityAddress: args.municipalityAddress,
      municipalityCity: args.municipalityCity,
      municipalityZip: args.municipalityZip,
      municipalityEmail: args.municipalityEmail,
      municipalityPhone: args.municipalityPhone,
    });

    return municipalityId;
  },
});

/**
 * Internal function to find or create a municipality user based on JWT data
 */
export const ensureMunicipalityUser = internalMutation({
  args: {
    externalUserId: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    role: v.string(),
    municipalityId: v.id("municipalities"),
  },
  returns: v.id("municipalityUsers"),
  handler: async (ctx, args) => {
    // Check if user already exists for this municipality
    const existingUser = await ctx.db
      .query("municipalityUsers")
      .withIndex("by_external_user_id_and_municipality", (q) =>
        q.eq("externalUserId", args.externalUserId).eq("municipalityId", args.municipalityId)
      )
      .unique();

    if (existingUser) {
      // Update existing user with latest data
      await ctx.db.patch(existingUser._id, {
        firstName: args.firstName,
        lastName: args.lastName,
        email: args.email,
        role: args.role,
      });
      return existingUser._id;
    }

    // Create new municipality user
    const userId = await ctx.db.insert("municipalityUsers", {
      externalUserId: args.externalUserId,
      firstName: args.firstName,
      lastName: args.lastName,
      email: args.email,
      role: args.role,
      municipalityId: args.municipalityId,
    });

    return userId;
  },
});

/**
 * Internal function to process JWT payload and ensure user/municipality exist
 * This is called during token verification
 */
export const processJWTAuthentication = internalMutation({
  args: {
    jwtData: v.object({
      gemeinde_name: v.string(),
      gemeinde_kundennummer: v.number(),
      gemeinde_adresse: v.string(),
      gemeinde_plz: v.string(),
      gemeinde_ort: v.string(),
      gemeinde_email: v.string(),
      user_id: v.string(),
      user_vorname: v.string(),
      user_nachname: v.string(),
      user_email: v.string(),
      gemeinde_role: v.string(),
      gemeinde_telefon: v.optional(v.string()),
    }),
  },
  returns: v.object({
    municipalityId: v.id("municipalities"),
    municipalityUserId: v.id("municipalityUsers"),
  }),
  handler: async (ctx, args): Promise<{
    municipalityId: Id<"municipalities">;
    municipalityUserId: Id<"municipalityUsers">;
  }> => {
    const { jwtData } = args;

    // First, ensure municipality exists
    const municipalityId: Id<"municipalities"> = await ctx.runMutation(internal.portal.auth.ensureMunicipality, {
      municipalityNumber: jwtData.gemeinde_kundennummer,
      municipalityName: jwtData.gemeinde_name,
      municipalityAddress: jwtData.gemeinde_adresse,
      municipalityCity: jwtData.gemeinde_ort, // gemeinde_ort maps to municipalityCity
      municipalityZip: jwtData.gemeinde_plz,
      municipalityEmail: jwtData.gemeinde_email,
      municipalityPhone: jwtData.gemeinde_telefon,
    });

    // Then, ensure municipality user exists
    const municipalityUserId: Id<"municipalityUsers"> = await ctx.runMutation(internal.portal.auth.ensureMunicipalityUser, {
      externalUserId: jwtData.user_id,
      firstName: jwtData.user_vorname,
      lastName: jwtData.user_nachname,
      email: jwtData.user_email,
      role: jwtData.gemeinde_role,
      municipalityId,
    });

    return {
      municipalityId,
      municipalityUserId,
    };
  },
});

/**
 * Internal query to get municipality user by external user ID and municipality
 */
export const getMunicipalityUserByExternalId = internalQuery({
  args: {
    externalUserId: v.string(),
    municipalityId: v.id("municipalities"),
  },
  returns: v.union(
    v.object({
      _id: v.id("municipalityUsers"),
      _creationTime: v.number(),
      externalUserId: v.string(),
      firstName: v.string(),
      lastName: v.string(),
      email: v.string(),
      role: v.optional(v.string()),
      municipalityId: v.id("municipalities"),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("municipalityUsers")
      .withIndex("by_external_user_id_and_municipality", (q) =>
        q.eq("externalUserId", args.externalUserId).eq("municipalityId", args.municipalityId)
      )
      .unique();

    return user || null;
  },
});

/**
 * Internal query to get municipality by number
 */
export const getMunicipalityByNumber = internalQuery({
  args: {
    municipalityNumber: v.number(),
  },
  returns: v.union(
    v.object({
      _id: v.id("municipalities"),
      _creationTime: v.number(),
      municipalityNumber: v.number(),
      municipalityName: v.string(),
      municipalityAddress: v.string(),
      municipalityCity: v.string(),
      municipalityZip: v.string(),
      municipalityEmail: v.string(),
      municipalityPhone: v.optional(v.string()),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const municipality = await ctx.db
      .query("municipalities")
      .withIndex("by_municipality_number", (q) => 
        q.eq("municipalityNumber", args.municipalityNumber)
      )
      .unique();

    return municipality || null;
  },
});

/**
 * Public action to process JWT authentication data
 * This can be called from the frontend during token verification
 */
export const authenticateFromJWT = action({
  args: {
    jwtPayload: v.object({
      data: v.object({
        gemeinde_name: v.string(),
        gemeinde_kundennummer: v.number(),
        gemeinde_adresse: v.string(),
        gemeinde_plz: v.string(),
        gemeinde_ort: v.string(),
        gemeinde_email: v.string(),
        user_id: v.string(),
        user_vorname: v.string(),
        user_nachname: v.string(),
        user_email: v.string(),
        gemeinde_role: v.string(),
        gemeinde_telefon: v.optional(v.string()),
        bookings: v.optional(v.array(v.object({ assistant_id: v.optional(v.string()) }))),
        public_assistant_id: v.optional(v.string()),
      }),
    }),
  },
  returns: v.object({
    municipalityId: v.id("municipalities"),
    municipalityUserId: v.id("municipalityUsers"),
    success: v.boolean(),
  }),
  handler: async (ctx, args): Promise<{
    municipalityId: Id<"municipalities">;
    municipalityUserId: Id<"municipalityUsers">;
    success: boolean;
  }> => {
    const jwtData = args.jwtPayload.data;

    // Validate required fields
    if (!jwtData.gemeinde_kundennummer || !jwtData.user_id) {
      throw new Error("Missing required JWT data: gemeente_kundennummer or user_id");
    }

    try {
      const result: {
        municipalityId: Id<"municipalities">;
        municipalityUserId: Id<"municipalityUsers">;
      } = await ctx.runMutation(internal.portal.auth.processJWTAuthentication, {
        jwtData: {
          gemeinde_name: jwtData.gemeinde_name,
          gemeinde_kundennummer: jwtData.gemeinde_kundennummer,
          gemeinde_adresse: jwtData.gemeinde_adresse,
          gemeinde_plz: jwtData.gemeinde_plz,
          gemeinde_ort: jwtData.gemeinde_ort,
          gemeinde_email: jwtData.gemeinde_email,
          user_id: jwtData.user_id,
          user_vorname: jwtData.user_vorname,
          user_nachname: jwtData.user_nachname,
          user_email: jwtData.user_email,
          gemeinde_role: jwtData.gemeinde_role,
          gemeinde_telefon: jwtData.gemeinde_telefon,
        },
      });

      return {
        ...result,
        success: true,
      };
    } catch (error) {
      console.error("Error processing JWT authentication:", error);
      throw new Error(`Authentication processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
});
