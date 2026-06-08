import { Router, type IRouter } from "express";
import { db, ordersTable, cartItemsTable, productsTable, usersTable } from "@workspace/db";
import { eq, and, count, sql } from "drizzle-orm";
import {
  CreateOrderBody,
  ListOrdersQueryParams,
  GetOrderParams,
  UpdateOrderStatusParams,
  UpdateOrderStatusBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function requireAuth(req: any): number | null {
  const session = req.session as Record<string, unknown>;
  return (session.userId as number) ?? null;
}

async function isAdmin(userId: number): Promise<boolean> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  return user?.role === "admin";
}

function serializeOrder(order: typeof ordersTable.$inferSelect, user: { email: string; name: string }) {
  return {
    id: order.id,
    userId: order.userId,
    userEmail: user.email,
    userName: user.name,
    status: order.status,
    items: order.items,
    total: parseFloat(order.total as unknown as string),
    shippingAddress: order.shippingAddress,
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", async (req, res): Promise<void> => {
  const userId = requireAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = ListOrdersQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};
  const page = params.page ?? 1;
  const limit = 10;
  const offset = (page - 1) * limit;

  const admin = await isAdmin(userId);

  const conditions: ReturnType<typeof eq>[] = [];
  if (!admin) {
    conditions.push(eq(ordersTable.userId, userId));
  }
  if (params.status) {
    conditions.push(eq(ordersTable.status, params.status as any));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [orders, users, totalResult] = await Promise.all([
    db.select().from(ordersTable).where(where).orderBy(sql`${ordersTable.createdAt} DESC`).limit(limit).offset(offset),
    db.select({ id: usersTable.id, email: usersTable.email, name: usersTable.name }).from(usersTable),
    db.select({ count: count() }).from(ordersTable).where(where),
  ]);

  const userMap = new Map(users.map((u) => [u.id, u]));
  const total = totalResult[0]?.count ?? 0;

  res.json({
    orders: orders.map((o) => {
      const user = userMap.get(o.userId) ?? { email: "unknown", name: "unknown" };
      return serializeOrder(o, user);
    }),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

router.post("/orders", async (req, res): Promise<void> => {
  const userId = requireAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const cartItems = await db
    .select({
      quantity: cartItemsTable.quantity,
      productId: productsTable.id,
      productName: productsTable.name,
      productPrice: productsTable.price,
      productStock: productsTable.stock,
    })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.userId, userId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const orderItems = cartItems.map((item) => ({
    productId: item.productId,
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: parseFloat(item.productPrice as unknown as string),
  }));

  const total = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const [order] = await db
    .insert(ordersTable)
    .values({
      userId,
      status: "pending",
      total: String(total),
      shippingAddress: parsed.data.shippingAddress,
      items: orderItems,
    })
    .returning();

  // Clear the cart
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));

  const [user] = await db.select({ email: usersTable.email, name: usersTable.name }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);

  res.status(201).json(serializeOrder(order, user ?? { email: "unknown", name: "unknown" }));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const userId = requireAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id)).limit(1);

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const admin = await isAdmin(userId);
  if (!admin && order.userId !== userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  const [user] = await db.select({ email: usersTable.email, name: usersTable.name }).from(usersTable).where(eq(usersTable.id, order.userId)).limit(1);

  res.json(serializeOrder(order, user ?? { email: "unknown", name: "unknown" }));
});

router.patch("/orders/:id/status", async (req, res): Promise<void> => {
  const userId = requireAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  if (!(await isAdmin(userId))) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const params = UpdateOrderStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOrderStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db
    .update(ordersTable)
    .set({ status: parsed.data.status as any })
    .where(eq(ordersTable.id, params.data.id))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const [user] = await db.select({ email: usersTable.email, name: usersTable.name }).from(usersTable).where(eq(usersTable.id, order.userId)).limit(1);

  res.json(serializeOrder(order, user ?? { email: "unknown", name: "unknown" }));
});

export default router;
