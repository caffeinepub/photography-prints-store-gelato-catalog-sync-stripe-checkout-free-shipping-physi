import { useIsCallerAdmin, useGetGelatoCatalog, useSyncGelatoCatalog } from '../../hooks/useQueries';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { RefreshCw, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import AccessDeniedScreen from '../../components/AccessDeniedScreen';

export default function AdminSync() {
  const { data: isAdmin, isLoading: isAdminLoading } = useIsCallerAdmin();
  const { data: catalog, isLoading: catalogLoading } = useGetGelatoCatalog();
  const syncMutation = useSyncGelatoCatalog();

  if (isAdminLoading) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return <AccessDeniedScreen />;
  }

  const handleSync = async () => {
    try {
      await syncMutation.mutateAsync();
    } catch (error: any) {
      console.error('Sync error:', error);
      // Error is already handled by mutation state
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

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold">Admin: Gelato Catalog Sync</h1>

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
                    {catalogLoading ? 'Loading...' : `${catalog?.products.length || 0} products`}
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

              {syncMutation.isSuccess && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>Catalog synced successfully!</AlertDescription>
                </Alert>
              )}

              {syncMutation.isError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Failed to sync catalog. {syncMutation.error instanceof Error ? syncMutation.error.message : 'Please try again.'}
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
                      <div>
                        <p className="font-medium">{product.name}</p>
                        {product.description && (
                          <p className="text-sm text-muted-foreground">{product.description}</p>
                        )}
                      </div>
                      <span className="text-sm font-semibold">${product.price.toFixed(2)}</span>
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
