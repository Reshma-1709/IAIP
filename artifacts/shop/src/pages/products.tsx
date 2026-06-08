import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useListProducts } from "@workspace/api-client-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { SearchAutocomplete } from "@/components/search-autocomplete";

export default function Products() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useListProducts({
    search: search || undefined,
    page,
    limit: 12,
  });

  const handleSearch = (term: string) => {
    setSearch(term);
    setPage(1);
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-4xl font-serif font-bold tracking-tight mb-4">All Products</h1>
        <SearchAutocomplete
          initialValue={search}
          onSearch={handleSearch}
          className="max-w-md"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-4">
              <Skeleton className="aspect-[4/5] w-full rounded-lg" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-5 w-1/4" />
            </div>
          ))}
        </div>
      ) : data?.products.length === 0 ? (
        <div className="py-20 text-center flex flex-col items-center">
          <Search className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
          <h2 className="text-xl font-medium mb-2">No products found</h2>
          <p className="text-muted-foreground mb-6">We couldn't find anything matching your search.</p>
          <Button variant="outline" onClick={() => handleSearch("")}>Clear Search</Button>
        </div>
      ) : (
        <>
          {search && (
            <p className="text-sm text-muted-foreground mb-4">
              {data?.total ?? 0} result{(data?.total ?? 0) !== 1 ? "s" : ""} for &ldquo;{search}&rdquo;
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
            {data?.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {data && data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <div className="flex items-center px-4 text-sm font-medium">
                Page {page} of {data.totalPages}
              </div>
              <Button
                variant="outline"
                disabled={page === data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
