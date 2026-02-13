import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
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
      return actor.getGelatoCatalog();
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
      return actor.syncGelatoCatalog();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gelatoCatalog'] });
      queryClient.invalidateQueries({ queryKey: ['storeStatus'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      try {
        return await actor.isCallerAdmin();
      } catch (error) {
        return false;
      }
    },
    enabled: !!actor && !isFetching,
    retry: false,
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
