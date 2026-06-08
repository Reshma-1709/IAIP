import { Router, type IRouter } from "express";
import { db, ordersTable, productsTable, usersTable } from "@workspace/db";
import { eq, count, sum, sql } from "drizzle-orm";

const router: IRouter = Router();

async function requireAdmin(req: any, res: any): Promise<boolean> {
  const session = req.session as Record<string, unknown>;
  const userId = session.userId as number | undefined;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return false;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return false;
  }
  return true;
}

router.get("/dashboard/stats", async (req, res): Promise<void> => {
  if (!(await requireAdmin(req, res))) return;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    revenueResult,
    ordersResult,
    productsResult,
    usersResult,
    pendingResult,
    monthRevenueResult,
  ] = await Promise.all([
    db.select({ total: sum(ordersTable.total) }).from(ordersTable),
    db.select({ count: count() }).from(ordersTable),
    db.select({ count: count() }).from(productsTable),
    db.select({ count: count() }).from(usersTable),
    db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.status, "pending")),
    db
      .select({ total: sum(ordersTable.total) })
      .from(ordersTable)
      .where(sql`${ordersTable.createdAt} >= ${startOfMonth}`),
  ]);

  res.json({
    totalRevenue: parseFloat((revenueResult[0]?.total ?? "0") as string),
    totalOrders: revenueResult[0] ? ordersResult[0]?.count ?? 0 : 0,
    totalProducts: productsResult[0]?.count ?? 0,
    totalUsers: usersResult[0]?.count ?? 0,
    pendingOrders: pendingResult[0]?.count ?? 0,
    revenueThisMonth: parseFloat((monthRevenueResult[0]?.total ?? "0") as string),
  });
});

router.get("/dashboard/recent-orders", async (req, res): Promise<void> => {
  if (!(await requireAdmin(req, res))) return;

  const orders = await db
    .select()
    .from(ordersTable)
    .orderBy(sql`${ordersTable.createdAt} DESC`)
    .limit(10);

  const userIds = [...new Set(orders.map((o) => o.userId))];
  const users =
    userIds.length > 0
      ? await db
          .select({ id: usersTable.id, email: usersTable.email, name: usersTable.name })
          .from(usersTable)
          .where(sql`${usersTable.id} = ANY(${userIds})`)
      : [];

  const userMap = new Map(users.map((u) => [u.id, u]));

  res.json(
    orders.map((o) => {
      const user = userMap.get(o.userId) ?? { email: "unknown", name: "unknown" };
      return {
        id: o.id,
        userId: o.userId,
        userEmail: user.email,
        userName: user.name,
        status: o.status,
        items: o.items,
        total: parseFloat(o.total as unknown as string),
        shippingAddress: o.shippingAddress,
        createdAt: o.createdAt.toISOString(),
      };
    })
  );
});

router.get("/dashboard/top-products", async (req, res): Promise<void> => {
  if (!(await requireAdmin(req, res))) return;

  const products = await db.select().from(productsTable).limit(10);
  const orders = await db.select().from(ordersTable);

  const productStats = new Map<
    number,
    { totalSold: number; revenue: number }
  >();

  for (const order of orders) {
    for (const item of order.items) {
      const existing = productStats.get(item.productId) ?? { totalSold: 0, revenue: 0 };
      existing.totalSold += item.quantity;
      existing.revenue += item.unitPrice * item.quantity;
      productStats.set(item.productId, existing);
    }
  }

  const topProducts = products
    .map((p) => {
      const stats = productStats.get(p.id) ?? { totalSold: 0, revenue: 0 };
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        imageUrl: p.imageUrl ?? null,
        totalSold: stats.totalSold,
        revenue: stats.revenue,
      };
    })
    .sort((a, b) => b.totalSold - a.totalSold)
    .slice(0, 5);

  res.json(topProducts);
});

export default router;
