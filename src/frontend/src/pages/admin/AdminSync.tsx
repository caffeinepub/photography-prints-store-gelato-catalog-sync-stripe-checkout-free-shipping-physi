import { useGetGelatoCatalog, useSyncGelatoCatalog } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { RefreshCw, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

export default function AdminSync() {
  const { identity } = useInternetIdentity();
  const { data: catalog, isLoading: catalogLoading, refetch } = useGetGelatoCatalog();
  const syncMutation = useSyncGelatoCatalog();

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  // Show login required message for anonymous users
  if (!isAuthenticated) {
    return (
      <div className="container py-20 text-center">
        <Alert className="mx-auto max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Please log in to access the Gelato catalog sync page.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const handleSync = async () => {
    try {
      const result = await syncMutation.mutateAsync();
      // Refetch catalog to show updated data
      await refetch();
    } catch (error: any) {
      console.error('Sync error:', error);
    }
  };

  const formatDate = (timestamp?: bigint) => {
    if (!timestamp) return 'Never';
    try {
      const date = new Date(Number(timestamp) / 1000000);
      return date.toLocaleString();
    } catch (error) {
      return 'Invalid date';
    }
  };

  const formatPrice = (price: number): string => {
    // Guard against non-finite values
    if (!isFinite(price) || isNaN(price)) {
      return '$0.00';
    }
    return `$${price.toFixed(2)}`;
  };

  const getSyncStatusMessage = () => {
    if (syncMutation.isSuccess && syncMutation.data) {
      const { status, productCount } = syncMutation.data;
      if (status === 'success') {
        return `Catalog synced successfully! ${Number(productCount)} product${Number(productCount) !== 1 ? 's' : ''} imported.`;
      } else {
        return 'Sync completed but no products were imported. Please check your Gelato API configuration.';
      }
    }
    return null;
  };

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold">Gelato Catalog Sync</h1>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Catalog Synchronization</CardTitle>
              <CardDescription>Sync your Gelato product catalog to update available prints</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Last Sync</p>
                  <p className="text-sm text-muted-foreground">
                    {catalogLoading ? 'Loading...' : formatDate(catalog?.lastSyncTime)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {catalog?.lastSyncSuccessful ? (
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive" />
                  )}
                  <span className="text-sm font-medium">
                    {catalog?.lastSyncSuccessful ? 'Success' : 'Failed'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Products in Catalog</p>
                  <p className="text-sm text-muted-foreground">
                    {catalogLoading ? 'Loading...' : `${catalog?.products.length || 0} product${catalog?.products.length !== 1 ? 's' : ''}`}
                  </p>
                </div>
              </div>

              <Button
                onClick={handleSync}
                disabled={syncMutation.isPending}
                className="w-full"
                size="lg"
              >
                {syncMutation.isPending ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Sync Catalog Now
                  </>
                )}
              </Button>

              {syncMutation.isSuccess && getSyncStatusMessage() && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>{getSyncStatusMessage()}</AlertDescription>
                </Alert>
              )}

              {syncMutation.isError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {syncMutation.error instanceof Error 
                      ? syncMutation.error.message 
                      : 'Failed to sync catalog. Please try again.'}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Catalog Products</CardTitle>
              <CardDescription>Products currently available from Gelato</CardDescription>
            </CardHeader>
            <CardContent>
              {catalogLoading ? (
                <p className="text-sm text-muted-foreground">Loading products...</p>
              ) : catalog?.products && catalog.products.length > 0 ? (
                <div className="space-y-2">
                  {catalog.products.map((product) => (
                    <div key={product.id} className="flex items-center justify-between rounded border p-3">
                      <div className="flex-1">
                        <p className="font-medium">{product.name || 'Untitled Product'}</p>
                        {product.description && product.description.trim() && (
                          <p className="text-sm text-muted-foreground">{product.description}</p>
                        )}
                      </div>
                      <span className="ml-4 text-sm font-semibold">{formatPrice(product.price)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No products in catalog. Run a sync to fetch products.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
