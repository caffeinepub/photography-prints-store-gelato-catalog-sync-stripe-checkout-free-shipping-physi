import { useNavigate } from '@tanstack/react-router';
import { useGetProducts } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ArrowRight, Sparkles } from 'lucide-react';
import ShippingBadge from '../components/ShippingBadge';

export default function Home() {
  const navigate = useNavigate();
  const { data: products = [], isLoading } = useGetProducts();

  const featuredProducts = products.slice(0, 3);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] overflow-hidden bg-gradient-to-br from-accent via-background to-muted">
        <div className="absolute inset-0">
          <img
            src="/assets/generated/hero-banner.dim_1920x900.png"
            alt="Photography prints hero"
            className="h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>
        <div className="container relative z-10 flex h-full flex-col items-center justify-center text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-medium text-primary">
            <Sparkles className="h-4 w-4" />
            Premium Photography Prints
          </div>
          <h1 className="mb-6 max-w-4xl text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Capture Moments,
            <br />
            <span className="text-primary">Frame Memories</span>
          </h1>
          <p className="mb-8 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Museum-quality prints delivered to your door. Each piece is carefully crafted to bring your walls to life.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Button size="lg" onClick={() => navigate({ to: '/store' })} className="group">
              Browse Collection
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
          <div className="mt-8">
            <ShippingBadge />
          </div>
        </div>
      </section>

      {/* Featured Prints Section */}
      <section className="container py-20">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Featured Collection</h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Handpicked prints that transform any space into a gallery
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden">
                <div className="aspect-[3/4] animate-pulse bg-muted" />
                <CardContent className="p-6">
                  <div className="mb-2 h-6 animate-pulse rounded bg-muted" />
                  <div className="h-4 animate-pulse rounded bg-muted" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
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
                <CardContent className="p-6">
                  <h3 className="mb-2 text-xl font-semibold">{product.title}</h3>
                  <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold">
                      From ${(Number(product.sizes[0]?.priceCents || 0) / 100).toFixed(2)}
                    </span>
                    <Button variant="ghost" size="sm" className="group/btn">
                      View Details
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-12 text-center">
            <p className="text-muted-foreground">No products available yet. Check back soon!</p>
          </div>
        )}

        <div className="mt-12 text-center">
          <Button size="lg" variant="outline" onClick={() => navigate({ to: '/store' })}>
            View Full Collection
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t bg-muted/30 py-20">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-semibold">Museum Quality</h3>
              <p className="text-sm text-muted-foreground">
                Archival-grade materials that preserve your memories for generations
              </p>
            </div>
            <div className="text-center">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-semibold">Fast Delivery</h3>
              <p className="text-sm text-muted-foreground">
                Your prints are carefully packaged and shipped with free delivery
              </p>
            </div>
            <div className="text-center">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-semibold">Multiple Sizes</h3>
              <p className="text-sm text-muted-foreground">
                Choose from various sizes to perfectly fit your space
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
