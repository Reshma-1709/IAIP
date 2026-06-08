import { Link, useLocation } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { LayoutDashboard, Package, ShoppingBag, Users, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useGetMe();
  const [location] = useLocation();

  if (isLoading) return <div className="min-h-screen bg-muted/20"></div>;

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-muted/20 flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-serif font-bold mb-4">Unauthorized</h1>
        <p className="text-muted-foreground mb-8">You do not have permission to access the admin dashboard.</p>
        <Link href="/">
          <Button>Return to Store</Button>
        </Link>
      </div>
    );
  }

  const isActive = (path: string) => location === path;

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-muted/20">
      <aside className="w-full md:w-64 bg-card border-b md:border-r border-border md:min-h-screen p-6 flex flex-col">
        <div className="mb-8">
          <Link href="/" className="flex items-center text-muted-foreground hover:text-foreground mb-6 text-sm font-medium transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Store
          </Link>
          <div className="font-serif text-2xl font-bold tracking-tight text-primary">Boutique Admin</div>
        </div>
        
        <nav className="space-y-2 flex-1">
          <Link href="/admin">
            <Button variant={isActive("/admin") ? "secondary" : "ghost"} className="w-full justify-start font-medium">
              <LayoutDashboard className="w-4 h-4 mr-3" /> Dashboard
            </Button>
          </Link>
          <Link href="/admin/orders">
            <Button variant={isActive("/admin/orders") ? "secondary" : "ghost"} className="w-full justify-start font-medium">
              <ShoppingBag className="w-4 h-4 mr-3" /> Orders
            </Button>
          </Link>
          <Link href="/admin/products">
            <Button variant={isActive("/admin/products") ? "secondary" : "ghost"} className="w-full justify-start font-medium">
              <Package className="w-4 h-4 mr-3" /> Products
            </Button>
          </Link>
        </nav>
        
        <div className="mt-8 pt-6 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-medium font-serif">
              {user.name.charAt(0)}
            </div>
            <div className="text-sm">
              <p className="font-medium">{user.name}</p>
              <p className="text-muted-foreground text-xs">{user.email}</p>
            </div>
          </div>
        </div>
      </aside>
      
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
