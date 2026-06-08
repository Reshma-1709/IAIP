import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function ProductCard({ product }: { product: Product }) {
  const addToCart = useAddToCart();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart.mutate(
      { data: { productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({
            title: "Added to cart",
            description: `${product.name} has been added to your cart.`,
          });
        },
      }
    );
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <Link href={`/products/${product.id}`} className="group relative flex flex-col bg-card rounded-lg overflow-hidden border border-border shadow-sm hover-elevate transition-all duration-300">
      <div className="aspect-[4/5] overflow-hidden bg-muted relative">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 font-serif text-4xl">
            Boutique.
          </div>
        )}
        {isOutOfStock && (
          <div className="absolute top-2 right-2">
            <Badge variant="destructive">Out of Stock</Badge>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{product.category}</div>
        <h3 className="font-medium text-foreground text-lg leading-tight mb-2 line-clamp-1">{product.name}</h3>
        <p className="font-medium text-primary mt-auto">${product.price.toFixed(2)}</p>
      </div>
      <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <Button 
          size="icon" 
          variant="secondary" 
          className="rounded-full shadow-md"
          onClick={handleAddToCart}
          disabled={isOutOfStock || addToCart.isPending}
        >
          <ShoppingCart className="w-4 h-4" />
        </Button>
      </div>
    </Link>
  );
}
