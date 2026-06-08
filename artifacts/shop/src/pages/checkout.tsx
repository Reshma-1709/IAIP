import { Layout } from "@/components/layout";
import { useGetCart, useCreateOrder, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag } from "lucide-react";

export default function Checkout() {
  const { data: cart, isLoading } = useGetCart();
  const createOrder = useCreateOrder();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [country, setCountry] = useState("");

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !city || !zip || !country) {
      toast({
        title: "Missing fields",
        description: "Please fill out all shipping details.",
        variant: "destructive"
      });
      return;
    }

    const fullAddress = `${address}, ${city}, ${zip}, ${country}`;

    createOrder.mutate(
      { data: { shippingAddress: fullAddress } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({
            title: "Order placed successfully!",
            description: "You will receive a confirmation email shortly.",
          });
          setLocation("/orders");
        }
      }
    );
  };

  if (!isLoading && (!cart || cart.items.length === 0)) {
    return (
      <Layout>
        <div className="text-center py-20">
          <ShoppingBag className="w-16 h-16 text-muted mx-auto mb-4" />
          <h2 className="text-2xl font-serif font-medium mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-8">You cannot checkout with an empty cart.</p>
          <Button onClick={() => setLocation("/products")}>Go to Products</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="text-3xl font-serif font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif">Shipping Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePlaceOrder} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="address">Street Address</Label>
                  <Input 
                    id="address" 
                    value={address} 
                    onChange={(e) => setAddress(e.target.value)} 
                    placeholder="123 Main St" 
                    required 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input 
                      id="city" 
                      value={city} 
                      onChange={(e) => setCity(e.target.value)} 
                      placeholder="New York" 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zip">ZIP / Postal Code</Label>
                    <Input 
                      id="zip" 
                      value={zip} 
                      onChange={(e) => setZip(e.target.value)} 
                      placeholder="10001" 
                      required 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input 
                    id="country" 
                    value={country} 
                    onChange={(e) => setCountry(e.target.value)} 
                    placeholder="United States" 
                    required 
                  />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={createOrder.isPending || isLoading}>
                  {createOrder.isPending ? "Processing..." : "Place Order"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="border-border shadow-sm bg-muted/30">
            <CardHeader>
              <CardTitle className="font-serif">Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-12 bg-muted rounded-md w-full"></div>
                  <div className="h-12 bg-muted rounded-md w-full"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart?.items.map((item) => (
                    <div key={item.productId} className="flex justify-between items-center py-2 border-b border-border/50">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-card border border-border rounded flex items-center justify-center overflow-hidden">
                          {item.product.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px] text-muted-foreground font-serif">Img</span>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-medium text-sm">${(item.product.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                  <div className="pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">${cart?.total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium text-green-600">Free</span>
                    </div>
                    <div className="border-t border-border mt-4 pt-4 flex justify-between">
                      <span className="font-bold text-lg">Total</span>
                      <span className="font-bold text-lg text-primary">${cart?.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
