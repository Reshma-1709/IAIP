import { Layout } from "@/components/layout";
import { Link, useLocation } from "wouter";
import { useGetProduct, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, ArrowLeft, Minus, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRecentlyViewed } from "@/hooks/use-recently-viewed";
import { RecentlyViewed } from "@/components/recently-viewed";

export default function ProductDetail({ params }: { params: { id: string } }) {
  const productId = parseInt(params.id, 10);
  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !isNaN(productId), queryKey: ["/api/products", productId] }
  });
  const addToCart = useAddToCart();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [quantity, setQuantity] = useState(1);
  const { track } = useRecentlyViewed();

  // Track this product once it's loaded
  useEffect(() => {
    if (product) {
      track(product);
    }
  }, [product, track]);

  if (isNaN(productId)) {
    return (
      <Layout>
        <div className="py-20 text-center">Invalid product ID</div>
      </Layout>
    );
  }

  const handleAddToCart = () => {
    if (!product) return;
    addToCart.mutate(
      { data: { productId: product.id, quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({
            title: "Added to cart",
            description: `${quantity}x ${product.name} added to your cart.`,
          });
        }
      }
    );
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart.mutate(
      { data: { productId: product.id, quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setLocation("/cart");
        }
      }
    );
  };

  return (
    <Layout>
      <div className="mb-6">
        <Link href="/products" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Products
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <div className="space-y-4">
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      ) : !product ? (
        <div className="py-20 text-center">Product not found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="bg-muted rounded-xl overflow-hidden aspect-square border border-border shadow-sm flex items-center justify-center relative">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <span className="font-serif text-6xl text-muted-foreground/30">Boutique.</span>
            )}
            {product.stock <= 0 && (
              <div className="absolute top-4 right-4">
                <Badge variant="destructive" className="px-3 py-1 text-sm">Out of Stock</Badge>
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div className="mb-2">
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{product.category}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight mb-4">{product.name}</h1>
            <p className="text-2xl font-medium text-primary mb-6">${product.price.toFixed(2)}</p>

            <div className="prose prose-sm sm:prose-base text-muted-foreground mb-8">
              <p>{product.description}</p>
            </div>

            <div className="mt-auto space-y-6">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">Quantity</span>
                <div className="flex items-center border border-border rounded-md bg-background w-32">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-none rounded-l-md"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || product.stock <= 0}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="flex-1 text-center font-medium">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-none rounded-r-md"
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock || product.stock <= 0}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <span className="text-sm text-muted-foreground">
                  {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  variant="outline"
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0 || addToCart.isPending}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={handleBuyNow}
                  disabled={product.stock <= 0 || addToCart.isPending}
                >
                  Buy Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <RecentlyViewed />
    </Layout>
  );
}
