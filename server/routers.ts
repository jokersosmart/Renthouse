import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  createBooking,
  getBookingsByLandlord,
  getBookingsByTenant,
  getBookedSlots,
  updateBookingStatus,
  getBookingById,
} from "./bookings.db";
import {
  getAllActiveProperties,
  getPropertyById,
  getPropertiesByLandlord,
  createProperty,
} from "./properties.db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  properties: router({
    list: publicProcedure.query(() => getAllActiveProperties()),
    byId: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getPropertyById(input.id)),
    myListings: protectedProcedure.query(({ ctx }) =>
      getPropertiesByLandlord(ctx.user.id)
    ),
    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1),
          location: z.string().min(1),
          price: z.number().positive(),
          bedrooms: z.number().int().min(1),
          bathrooms: z.number().int().min(1),
          area: z.number().int().min(0),
          type: z.enum(["Apartment", "Studio", "Loft", "Penthouse"]),
          image: z.string().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        createProperty({ ...input, landlordId: ctx.user.id })
      ),
  }),

  bookings: router({
    create: protectedProcedure
      .input(
        z.object({
          propertyId: z.number().int(),
          tenantName: z.string().min(1),
          tenantEmail: z.string().email(),
          tenantPhone: z.string().optional(),
          visitDate: z.string(),
          timeSlot: z.string().min(1),
          message: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const property = await getPropertyById(input.propertyId);
        if (!property) throw new Error("Property not found");
        return createBooking({
          ...input,
          tenantId: ctx.user.id,
          visitDate: new Date(input.visitDate + "T00:00:00.000Z"),
        });
      }),
    myBookings: protectedProcedure.query(({ ctx }) =>
      getBookingsByTenant(ctx.user.id)
    ),
    landlordBookings: protectedProcedure.query(({ ctx }) =>
      getBookingsByLandlord(ctx.user.id)
    ),
    updateStatus: protectedProcedure
      .input(
        z.object({
          bookingId: z.number().int(),
          status: z.enum(["approved", "rejected", "cancelled"]),
          landlordNote: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const row = await getBookingById(input.bookingId);
        if (!row) throw new Error("Booking not found");
        if (row.property?.landlordId !== ctx.user.id) throw new Error("Unauthorized");
        return updateBookingStatus(input.bookingId, input.status, input.landlordNote);
      }),
    bookedSlots: publicProcedure
      .input(z.object({ propertyId: z.number().int(), date: z.string() }))
      .query(({ input }) => getBookedSlots(input.propertyId, input.date)),
  }),
});

export type AppRouter = typeof appRouter;
