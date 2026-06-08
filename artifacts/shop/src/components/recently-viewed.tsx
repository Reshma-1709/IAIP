import { useRecentlyViewed } from "@/hooks/use-recently-viewed";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";

export function RecentlyViewed() {
  const { items, clear } = useRecentlyViewed();

  if (items.length === 0) return null;

  return (
    <section className="mt-16 pt-12 border-t border-border">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold">Recently Viewed</h2>
          <p className="text-sm text-muted-foreground mt-1">Products you've looked at</p>
        </div>
        <Button variant="ghost" size="sm" onClick={clear} className="text-muted-foreground">
          Clear
        </Button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {items.slice(0, 5).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
