import { useNavigate } from '@tanstack/react-router';
import { useGetProducts } from '../hooks/useQueries';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import ShippingBadge from '../components/ShippingBadge';
import { ArrowRight } from 'lucide-react';

export default function Store() {
  const navigate = useNavigate();
  const { data: products = [], isLoading } = useGetProducts();

  return (
    <div className="container py-12">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-bold tracking-tight">Print Collection</h1>
          <p className="text-lg text-muted-foreground">Discover our curated selection of photography prints</p>
        </div>
        <ShippingBadge />
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Card key={i} className="overflow-hidden">
              <div className="aspect-[3/4] animate-pulse bg-muted" />
              <CardContent className="p-4">
                <div className="mb-2 h-5 animate-pulse rounded bg-muted" />
                <div className="mb-2 h-4 animate-pulse rounded bg-muted" />
                <div className="h-6 animate-pulse rounded bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <Card
              key={product.id}
              className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg"
              onClick={() => navigate({ to: '/product/$productId', params: { productId: product.id } })}
            >
              <div className="aspect-[3/4] overflow-hidden bg-muted">
                <img
                  src={product.imageUrl || '/assets/placeholder-print.svg'}
                  alt={product.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <CardContent className="p-4">
                <h3 className="mb-1 font-semibold">{product.title}</h3>
                <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
                <div className="flex items-center justify-between">
                  <span className="font-bold">
                    From ${(Number(product.sizes[0]?.priceCents || 0) / 100).toFixed(2)}
                  </span>
                  <Button variant="ghost" size="sm" className="group/btn h-8 px-2">
                    View
                    <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed p-16 text-center">
          <p className="mb-4 text-lg text-muted-foreground">No products available yet.</p>
          <p className="text-sm text-muted-foreground">Check back soon for our latest collection!</p>
        </div>
      )}
    </div>
  );
}
