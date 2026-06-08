import { Layout } from "@/components/layout";
import { useListOrders } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { Package } from "lucide-react";
import type { OrderStatus } from "@workspace/api-client-react";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const statusConfig = {
    pending: { color: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100", label: "Pending" },
    processing: { color: "bg-blue-100 text-blue-800 hover:bg-blue-100", label: "Processing" },
    shipped: { color: "bg-purple-100 text-purple-800 hover:bg-purple-100", label: "Shipped" },
    delivered: { color: "bg-green-100 text-green-800 hover:bg-green-100", label: "Delivered" },
    cancelled: { color: "bg-red-100 text-red-800 hover:bg-red-100", label: "Cancelled" },
  };

  const config = statusConfig[status];

  return (
    <Badge className={`${config.color} border-transparent shadow-none`}>
      {config.label}
    </Badge>
  );
}

export default function Orders() {
  const { data, isLoading } = useListOrders();

  return (
    <Layout>
      <h1 className="text-3xl font-serif font-bold mb-8">Order History</h1>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-32 bg-muted rounded-xl animate-pulse"></div>
          <div className="h-32 bg-muted rounded-xl animate-pulse"></div>
        </div>
      ) : !data || data.orders.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center bg-card border border-border rounded-xl shadow-sm">
          <Package className="w-16 h-16 text-muted mb-4" />
          <h2 className="text-2xl font-serif font-medium mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-8">You haven't placed any orders with us yet.</p>
          <Link href="/products">
            <Button>Start Shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {data.orders.map((order) => (
            <Card key={order.id} className="overflow-hidden border-border shadow-sm">
              <div className="bg-muted/50 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border">
                <div className="flex gap-8">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Order Placed</p>
                    <p className="font-medium text-sm">{format(new Date(order.createdAt), 'MMM d, yyyy')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total</p>
                    <p className="font-medium text-sm">${order.total.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Order #</p>
                    <p className="font-medium text-sm">{order.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="ml-auto sm:ml-0">
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <Link href={`/orders/${order.id}`}>
                    <Button variant="outline" size="sm">View Details</Button>
                  </Link>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="flex flex-wrap gap-4">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-3 pr-6 py-2">
                      <div className="w-12 h-12 bg-muted rounded flex items-center justify-center text-xs font-serif text-muted-foreground">
                        Item
                      </div>
                      <div>
                        <p className="font-medium text-sm">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
