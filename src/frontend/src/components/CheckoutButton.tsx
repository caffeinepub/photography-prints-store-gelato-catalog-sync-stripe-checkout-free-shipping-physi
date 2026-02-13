import { useState } from 'react';
import { Button } from '../components/ui/button';
import { useCreateCheckoutSession } from '../hooks/useCreateCheckoutSession';
import { useIsStripeConfigured } from '../hooks/useQueries';
import type { Print, PrintSize, ShoppingItem } from '../backend';

type CheckoutButtonProps = {
  product: Print;
  selectedSize: PrintSize | null;
  quantity: number;
  className?: string;
};

export default function CheckoutButton({ product, selectedSize, quantity, className }: CheckoutButtonProps) {
  const createCheckoutSession = useCreateCheckoutSession();
  const { data: isStripeConfigured, isLoading: stripeConfigLoading } = useIsStripeConfigured();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = async () => {
    if (!selectedSize) return;

    // Check Stripe configuration before attempting checkout
    if (!isStripeConfigured) {
      alert('Payment system is not configured. Please contact the store administrator.');
      return;
    }

    setIsProcessing(true);
    try {
      const shoppingItems: ShoppingItem[] = [
        {
          productName: `${product.title} - ${selectedSize.name}`,
          productDescription: product.description,
          priceInCents: selectedSize.priceCents,
          quantity: BigInt(quantity),
          currency: 'USD',
        },
      ];

      const session = await createCheckoutSession.mutateAsync(shoppingItems);
      if (!session?.url) throw new Error('Stripe session missing url');
      window.location.href = session.url;
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to create checkout session. Please try again.');
      setIsProcessing(false);
    }
  };

  const isDisabled = !selectedSize || isProcessing || stripeConfigLoading || !isStripeConfigured;

  return (
    <Button onClick={handleCheckout} disabled={isDisabled} className={className}>
      {isProcessing ? 'Processing...' : 'Buy Now'}
    </Button>
  );
}
