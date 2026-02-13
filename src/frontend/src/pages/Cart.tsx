import { useNavigate } from '@tanstack/react-router';
import { useCartStore } from '../store/cart';
import { useCreateCheckoutSession } from '../hooks/useCreateCheckoutSession';
import { useIsStripeConfigured } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Minus, Plus, Trash2, ShoppingBag, AlertCircle } from 'lucide-react';
import ShippingBadge from '../components/ShippingBadge';
import PhysicalFulfillmentNotice from '../components/PhysicalFulfillmentNotice';
import type { ShoppingItem } from '../backend';
import { useState } from 'react';

export default function Cart() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, getTotalPrice } = useCartStore();
  const createCheckoutSession = useCreateCheckoutSession();
  const { data: isStripeConfigured, isLoading: stripeConfigLoading } = useIsStripeConfigured();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) return;

    // Check Stripe configuration before attempting checkout
    if (!isStripeConfigured) {
      alert('Payment system is not configured. Please contact the store administrator.');
      return;
    }

    setIsProcessing(true);
    try {
      const shoppingItems: ShoppingItem[] = items.map((item) => ({
        productName: `${item.product.title} - ${item.selectedSize.name}`,
        productDescription: item.product.description,
        priceInCents: item.selectedSize.priceCents,
        quantity: BigInt(item.quantity),
        currency: 'USD',
      }));

      const session = await createCheckoutSession.mutateAsync(shoppingItems);
      if (!session?.url) throw new Error('Stripe session missing url');
      window.location.href = session.url;
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to create checkout session. Please try again.');
      setIsProcessing(false);
    }
  };

  const totalPrice = getTotalPrice() / 100;

  if (items.length === 0) {
    return (
      <div className="container py-20">
        <div className="mx-auto max-w-2xl text-center">
          <ShoppingBag className="mx-auto mb-6 h-16 w-16 text-muted-foreground" />
          <h1 className="mb-4 text-3xl font-bold">Your cart is empty</h1>
          <p className="mb-8 text-lg text-muted-foreground">
            Discover our collection of beautiful photography prints
          </p>
          <Button size="lg" onClick={() => navigate({ to: '/store' })}>
            Browse Collection
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={`${item.product.id}-${item.selectedSize.name}`}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img
                        src={item.product.imageUrl || '/assets/placeholder-print.svg'}
                        alt={item.product.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <h3 className="font-semibold">{item.product.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {item.selectedSize.name} ({item.selectedSize.widthCm} × {item.selectedSize.heightCm} cm)
                        </p>
                        <p className="mt-1 font-semibold">${(Number(item.selectedSize.priceCents) / 100).toFixed(2)}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.product.id, item.selectedSize.name, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.product.id, item.selectedSize.name, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => removeItem(item.product.id, item.selectedSize.name)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-semibold text-primary">Free</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <ShippingBadge />
              
              {!stripeConfigLoading && !isStripeConfigured && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Payment system not configured. Please contact the administrator.
                  </AlertDescription>
                </Alert>
              )}
              
              <Button 
                onClick={handleCheckout} 
                disabled={isProcessing || stripeConfigLoading || !isStripeConfigured} 
                size="lg" 
                className="w-full"
              >
                {isProcessing ? 'Processing...' : 'Proceed to Checkout'}
              </Button>
              <PhysicalFulfillmentNotice />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
