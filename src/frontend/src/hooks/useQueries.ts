import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { Print, UserProfile, StoreStatus, GelatoProduct, CatalogSyncResponse, StripeSessionStatus, ShoppingItem } from '../backend';

export function useGetProducts() {
  const { actor, isFetching } = useActor();

  return useQuery<Print[]>({
    queryKey: ['products'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['stripeConfigured'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetStripeConfiguration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: { secretKey: string; allowedCountries: string[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setStripeConfiguration(config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stripeConfigured'] });
    },
  });
}

export function useGetStoreStatus() {
  const { actor, isFetching } = useActor();

  return useQuery<StoreStatus>({
    queryKey: ['storeStatus'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getStoreStatus();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetGelatoCatalog() {
  const { actor, isFetching } = useActor();

  return useQuery<{ products: GelatoProduct[]; lastSyncTime?: bigint; lastSyncSuccessful: boolean }>({
    queryKey: ['gelatoCatalog'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      try {
        return await actor.getGelatoCatalog();
      } catch (error: any) {
        // Map backend errors to user-friendly messages
        if (error?.message && typeof error.message === 'string') {
          if (error.message.includes('Unauthorized') || error.message.includes('trap')) {
            throw new Error('Failed to load catalog. Please try again.');
          }
        }
        throw error;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSyncGelatoCatalog() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<CatalogSyncResponse> => {
      if (!actor) throw new Error('Actor not available');
      try {
        const result = await actor.syncGelatoCatalog();
        return result;
      } catch (error: any) {
        // Map backend errors to user-friendly messages
        if (error?.message && typeof error.message === 'string') {
          if (error.message.includes('Unauthorized')) {
            throw new Error('You do not have permission to sync the catalog.');
          } else if (error.message.includes('trap') || error.message.includes('failed')) {
            throw new Error('Failed to sync catalog. Please check your Gelato API configuration and try again.');
          }
        }
        throw new Error('Failed to sync catalog. Please try again.');
      }
    },
    onSuccess: () => {
      // Invalidate and refetch all related queries
      queryClient.invalidateQueries({ queryKey: ['gelatoCatalog'] });
      queryClient.invalidateQueries({ queryKey: ['storeStatus'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      
      // Force refetch to ensure UI updates immediately
      queryClient.refetchQueries({ queryKey: ['gelatoCatalog'] });
      queryClient.refetchQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      console.error('Sync mutation error:', error);
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  // Scope the query key by principal to prevent cross-session leakage
  const principalKey = identity?.getPrincipal().toString() || 'anonymous';

  const query = useQuery<boolean>({
    queryKey: ['isAdmin', principalKey],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      // Don't swallow errors - let them surface so UI can handle loading/error states
      return await actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
    retry: (failureCount, error) => {
      // Retry on transient actor/identity timing errors
      if (error instanceof Error && error.message.includes('Actor not available')) {
        return failureCount < 2;
      }
      return false;
    },
    retryDelay: 500,
  });

  return {
    ...query,
    // Properly reflect actor dependency in loading state
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSelfBootstrapAdmin() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      if (!identity) throw new Error('Identity not available');
      // Call bootstrapAdmin with empty tokens for self-bootstrap
      await actor.bootstrapAdmin('', '');
    },
    onSuccess: () => {
      // Invalidate and refetch the scoped admin-status query
      const principalKey = identity?.getPrincipal().toString() || 'anonymous';
      queryClient.invalidateQueries({ queryKey: ['isAdmin', principalKey] });
      queryClient.refetchQueries({ queryKey: ['isAdmin', principalKey] });
    },
    onError: (error: any) => {
      // Map backend errors to clear English messages
      if (error?.message) {
        if (error.message.includes('already exists') || error.message.includes('already initialized')) {
          throw new Error('An admin already exists. Please contact the existing administrator for access.');
        }
      }
      throw error;
    },
  });
}

export function useGetStripeSessionStatus(sessionId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<StripeSessionStatus | null>({
    queryKey: ['stripeSessionStatus', sessionId],
    queryFn: async () => {
      if (!actor || !sessionId) return null;
      return actor.getStripeSessionStatus(sessionId);
    },
    enabled: !!actor && !isFetching && !!sessionId,
  });
}
