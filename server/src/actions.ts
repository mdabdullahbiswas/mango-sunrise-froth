import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const orderItemSchema = z.object({
  productId: z.string().min(1).max(60),
  name: z.string().min(1).max(120),
  size: z.string().min(1).max(20),
  sugar: z.string().min(1).max(20),
  ice: z.string().min(1).max(20),
  qty: z.number().int().min(1).max(50),
  unitPrice: z.number().min(0).max(1000),
});

// Only non-personal order fields leave the server: customer name, phone,
// address, payment method and notes stay in the database and are never
// returned to viewers.
const orderShape = z.object({
  id: z.number(),
  items: z.array(orderItemSchema),
  total: z.number(),
  status: z.string(),
  created_at: z.string(),
});

const reviewShape = z.object({
  id: z.number(),
  productId: z.string(),
  author: z.string(),
  rating: z.number(),
  text: z.string(),
  created_at: z.string(),
});

export const Actions = {
  listShopData: defineAction({
    description: "Lists saved orders, favorite product ids and all customer reviews for the mango shop.",
    request: z.object({}),
    response: z.object({
      orders: z.array(orderShape),
      favorites: z.array(z.string()),
      reviews: z.array(reviewShape),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const [orderRows, favRows, reviewRows] = await Promise.all([
        db.select().from(schema.orders).orderBy(desc(schema.orders.id)).limit(50),
        db.select().from(schema.favorites),
        db.select().from(schema.reviews).orderBy(desc(schema.reviews.id)).limit(100),
      ]);
      return {
        orders: orderRows.map((o) => {
          let items: z.infer<typeof orderItemSchema>[] = [];
          try {
            const parsed = z.array(orderItemSchema).safeParse(JSON.parse(o.itemsJson));
            if (parsed.success) items = parsed.data;
          } catch { items = []; }
          return {
            id: o.id,
            items,
            total: o.total,
            status: o.status,
            created_at: o.createdAt.toISOString(),
          };
        }),
        favorites: favRows.map((f) => f.productId),
        reviews: reviewRows.map((r) => ({
          id: r.id,
          productId: r.productId,
          author: r.author,
          rating: r.rating,
          text: r.text,
          created_at: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  createOrder: defineAction({
    description: "Saves a checkout order with its customized drink items and returns the new order id.",
    request: z.object({
      customerName: z.string().trim().min(1).max(80),
      phone: z.string().trim().min(5).max(30),
      address: z.string().trim().min(5).max(300),
      payment: z.enum(["Cash on Delivery", "bKash", "Nagad", "Card"]),
      note: z.string().trim().max(300).default(""),
      deliveryFee: z.number().min(0).max(500).default(0),
      discount: z.number().min(0).max(10000).default(0),
      items: z.array(orderItemSchema).min(1).max(30),
    }),
    response: z.object({ id: z.number(), total: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const itemsTotal = args.items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
      const total = Math.max(0, itemsTotal + args.deliveryFee - Math.min(args.discount, itemsTotal));
      const rounded = Math.round(total * 100) / 100;
      const [row] = await db.insert(schema.orders).values({
        customerName: args.customerName,
        phone: args.phone,
        address: args.address,
        payment: args.payment,
        note: args.note,
        itemsJson: JSON.stringify(args.items),
        total: rounded,
        status: "Confirmed",
      }).returning();
      if (!row) throw new Error("Order could not be saved. Please try again.");
      ctx.invalidateQueries();
      return { id: row.id, total: rounded };
    },
  }),

  toggleFavorite: defineAction({
    description: "Adds or removes a product from the saved favorites list.",
    request: z.object({ productId: z.string().min(1).max(60) }),
    response: z.object({ favorites: z.array(z.string()) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.favorites).where(eq(schema.favorites.productId, args.productId));
      if (existing.length > 0) {
        await db.delete(schema.favorites).where(eq(schema.favorites.productId, args.productId));
      } else {
        await db.insert(schema.favorites).values({ productId: args.productId });
      }
      const rows = await db.select().from(schema.favorites);
      ctx.invalidateQueries();
      return { favorites: rows.map((r) => r.productId) };
    },
  }),

  addReview: defineAction({
    description: "Saves a customer review with a star rating for one drink.",
    request: z.object({
      productId: z.string().min(1).max(60),
      author: z.string().trim().min(1).max(60),
      rating: z.number().int().min(1).max(5),
      text: z.string().trim().min(2).max(500),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.reviews).values({
        productId: args.productId,
        author: args.author,
        rating: args.rating,
        text: args.text,
      }).returning();
      if (!row) throw new Error("Review could not be saved. Please try again.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),
} satisfies ActionsModule;
