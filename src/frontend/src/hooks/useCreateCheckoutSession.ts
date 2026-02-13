import { useMutation } from '@tanstack/react-query';
import { useActor } from './useActor';
import { generateSafeReturnUrl } from '../utils/urlParams';
import type { ShoppingItem } from '../backend';

export type CheckoutSession = {
  id: string;
  url: string;
};

export function useCreateCheckoutSession() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (items: ShoppingItem[]): Promise<CheckoutSession> => {
      if (!actor) throw new Error('Actor not available');
      
      // Generate production-safe URLs that preserve non-secret routing params
      const successUrl = generateSafeReturnUrl('/payment-success');
      const cancelUrl = generateSafeReturnUrl('/payment-failure');
      
      const result = await actor.createCheckoutSession(items, successUrl, cancelUrl);
      const session = JSON.parse(result) as CheckoutSession;
      
      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }
      
      return session;
    },
  });
}
