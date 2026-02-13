import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCartStore } from '../store/cart';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { CheckCircle2, Home, Store } from 'lucide-react';
import PhysicalFulfillmentNotice from '../components/PhysicalFulfillmentNotice';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  const getSessionId = () => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    if (sessionId) return sessionId;
    
    const hash = window.location.hash;
    if (hash.includes('session_id=')) {
      const hashParams = new URLSearchParams(hash.split('?')[1]);
      return hashParams.get('session_id');
    }
    
    return null;
  };

  const sessionId = getSessionId();

  return (
    <div className="container py-20">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <CheckCircle2 className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-3xl">Payment Successful!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <p className="text-lg text-muted-foreground">
              Thank you for your order. Your payment has been processed successfully.
            </p>
            {sessionId && (
              <div className="rounded-lg bg-muted p-4">
                <p className="text-sm text-muted-foreground">Order Reference</p>
                <p className="font-mono text-sm">{sessionId}</p>
              </div>
            )}
            <PhysicalFulfillmentNotice />
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button onClick={() => navigate({ to: '/' })} variant="outline">
                <Home className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
              <Button onClick={() => navigate({ to: '/store' })}>
                <Store className="mr-2 h-4 w-4" />
                Continue Shopping
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
