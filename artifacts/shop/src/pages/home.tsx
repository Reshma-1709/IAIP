import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";
import { RecentlyViewed } from "@/components/recently-viewed";

export default function Home() {
  const { data, isLoading } = useListProducts({ limit: 4 });

  return (
    <Layout>
      <section className="relative -mt-8 -mx-4 sm:-mx-6 lg:-mx-8 mb-16 overflow-hidden bg-primary text-primary-foreground min-h-[70vh] flex items-center">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-overlay"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight mb-6">
              Curated essentials for modern living.
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-lg">
              Discover our carefully selected collection of premium goods designed to elevate your everyday experience.
            </p>
            <div className="flex gap-4">
              <Link href="/products">
                <Button size="lg" variant="secondary" className="font-semibold text-primary">
                  Shop Collection
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-serif font-bold tracking-tight">Featured Arrivals</h2>
            <p className="text-muted-foreground mt-2">The latest additions to our collection.</p>
          </div>
          <Link href="/products">
            <Button variant="ghost" className="hidden sm:flex items-center gap-2">
              View All <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-4">
                  <Skeleton className="aspect-[4/5] w-full rounded-lg" />
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-5 w-1/4" />
                </div>
              ))
            : data?.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
        <div className="mt-8 flex justify-center sm:hidden">
          <Link href="/products">
            <Button variant="outline" className="w-full">
              View All Products
            </Button>
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div className="bg-secondary rounded-2xl p-8 flex flex-col justify-center items-start min-h-[400px] relative overflow-hidden group">
          <div className="z-10 max-w-sm">
            <h3 className="text-2xl font-serif font-bold mb-4 text-foreground">The Home Edit</h3>
            <p className="text-muted-foreground mb-6">Transform your space with our curated selection of homewares.</p>
            <Link href="/products?category=home">
              <Button variant="outline" className="bg-background/50 backdrop-blur-sm">Shop Home</Button>
            </Link>
          </div>
        </div>
        <div className="bg-muted rounded-2xl p-8 flex flex-col justify-center items-start min-h-[400px] relative overflow-hidden group">
          <div className="z-10 max-w-sm">
            <h3 className="text-2xl font-serif font-bold mb-4 text-foreground">Personal Care</h3>
            <p className="text-muted-foreground mb-6">Elevate your routine with premium care products.</p>
            <Link href="/products?category=care">
              <Button variant="outline" className="bg-background/50 backdrop-blur-sm">Shop Care</Button>
            </Link>
          </div>
        </div>
      </section>

      <RecentlyViewed />
    </Layout>
  );
}
