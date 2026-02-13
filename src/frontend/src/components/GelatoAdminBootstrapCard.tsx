import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ShieldCheck, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useSelfBootstrapAdmin } from '../hooks/useQueries';
import { useActor } from '../hooks/useActor';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

export default function GelatoAdminBootstrapCard() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const bootstrapMutation = useSelfBootstrapAdmin();

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();
  const isActorReady = !!actor && !actorFetching && isAuthenticated;

  const handleBootstrap = async () => {
    try {
      await bootstrapMutation.mutateAsync();
    } catch (error: any) {
      console.error('Bootstrap error:', error);
    }
  };

  return (
    <div className="container py-20">
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-2xl">Admin Setup Required</CardTitle>
            <CardDescription>
              You need admin access to view the Gelato sync page
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This is a one-time setup. If no admin exists yet, you can grant yourself admin rights by clicking the button below.
            </p>

            {!isActorReady && (
              <Alert>
                <Loader2 className="h-4 w-4 animate-spin" />
                <AlertDescription>
                  Connecting to the network...
                </AlertDescription>
              </Alert>
            )}

            <Button
              onClick={handleBootstrap}
              disabled={!isActorReady || bootstrapMutation.isPending || bootstrapMutation.isSuccess}
              className="w-full"
              size="lg"
            >
              {!isActorReady ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Preparing...
                </>
              ) : bootstrapMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Setting up admin access...
                </>
              ) : bootstrapMutation.isSuccess ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Admin access granted!
                </>
              ) : (
                <>
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Grant Myself Admin Access
                </>
              )}
            </Button>

            {bootstrapMutation.isSuccess && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Admin access granted successfully! The page will update automatically.
                </AlertDescription>
              </Alert>
            )}

            {bootstrapMutation.isError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {bootstrapMutation.error instanceof Error
                    ? bootstrapMutation.error.message
                    : 'Failed to grant admin access. Please try again.'}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
