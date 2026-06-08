import { Layout } from "@/components/layout";
import { useGetOrder } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ArrowLeft, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge } from "./orders";
import { format } from "date-fns";

export default function OrderDetail({ params }: { params: { id: string } }) {
  const orderId = parseInt(params.id, 10);
  const { data: order, isLoading } = useGetOrder(orderId, {
    query: { enabled: !isNaN(orderId), queryKey: ["/api/orders", orderId] }
  });

  if (isNaN(orderId)) {
    return (
      <Layout>
        <div className="py-20 text-center">Invalid order ID</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Link href="/orders" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Orders
        </Link>
      </div>

      {isLoading ? (
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-64 bg-muted rounded-xl"></div>
        </div>
      ) : !order ? (
        <div className="py-20 text-center flex flex-col items-center">
          <Package className="w-16 h-16 text-muted mb-4" />
          <h2 className="text-2xl font-serif font-medium mb-2">Order not found</h2>
          <p className="text-muted-foreground">The order you're looking for doesn't exist or you don't have access to it.</p>
        </div>
      ) : (
        <div>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-serif font-bold mb-2">Order #{order.id}</h1>
              <p className="text-muted-foreground text-sm">
                Placed on {format(new Date(order.createdAt), 'MMMM d, yyyy \at h:mm a')}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif">Items</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-3 border-b border-border/50 last:border-0">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center text-xs font-serif text-muted-foreground">
                          Img
                        </div>
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-sm text-muted-foreground">${item.unitPrice.toFixed(2)} each</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground mb-1">Qty: {item.quantity}</p>
                        <p className="font-medium">${(item.unitPrice * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-border shadow-sm bg-muted/30">
                <CardHeader>
                  <CardTitle className="font-serif">Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">${order.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-medium text-green-600">Free</span>
                  </div>
                  <div className="border-t border-border mt-4 pt-4 flex justify-between">
                    <span className="font-bold text-lg">Total</span>
                    <span className="font-bold text-lg text-primary">${order.total.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif">Shipping Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium text-sm mb-1">{order.userName}</p>
                  <p className="text-sm text-muted-foreground mb-4">{order.userEmail}</p>
                  
                  <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2 font-medium">Address</p>
                  <p className="text-sm">{order.shippingAddress}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
