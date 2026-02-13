import { useState, useEffect } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsStripeConfigured, useSetStripeConfiguration, useIsCallerAdmin } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Alert, AlertDescription } from '../components/ui/alert';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function StripeSetup() {
  const { identity } = useInternetIdentity();
  const { data: isStripeConfigured, isLoading: configLoading } = useIsStripeConfigured();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const setConfiguration = useSetStripeConfiguration();

  const [open, setOpen] = useState(false);
  const [secretKey, setSecretKey] = useState('');
  const [countries, setCountries] = useState('US,CA,GB,AU,DE,FR,IT,ES');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!configLoading && !adminLoading && identity && isAdmin && !isStripeConfigured) {
      setOpen(true);
    }
  }, [isStripeConfigured, isAdmin, identity, configLoading, adminLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    try {
      const allowedCountries = countries.split(',').map((c) => c.trim()).filter(c => c.length > 0);
      
      if (allowedCountries.length === 0) {
        setError('Please provide at least one country code');
        return;
      }
      
      if (!secretKey.trim()) {
        setError('Please provide a Stripe secret key');
        return;
      }
      
      await setConfiguration.mutateAsync({ secretKey: secretKey.trim(), allowedCountries });
      
      // Clear the secret key from state after successful submission
      setSecretKey('');
      setOpen(false);
    } catch (error: any) {
      console.error('Failed to configure Stripe:', error);
      setError(error?.message || 'Failed to configure Stripe. Please check your credentials and try again.');
    }
  };

  // Only show for authenticated admins when Stripe is not configured
  if (!identity || !isAdmin || isStripeConfigured) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Configure Stripe Payments</DialogTitle>
          <DialogDescription>
            Set up Stripe to accept payments for your photography prints. Your secret key is transmitted securely and never logged.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="secretKey">Stripe Secret Key</Label>
            <Input
              id="secretKey"
              type="password"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder="sk_test_... or sk_live_..."
              required
              autoComplete="off"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Find this in your Stripe Dashboard under Developers → API keys
            </p>
          </div>
          <div>
            <Label htmlFor="countries">Allowed Countries (comma-separated)</Label>
            <Input
              id="countries"
              value={countries}
              onChange={(e) => setCountries(e.target.value)}
              placeholder="US,CA,GB,AU,DE,FR"
              required
            />
            <p className="mt-1 text-xs text-muted-foreground">
              ISO 3166-1 alpha-2 country codes for shipping addresses
            </p>
          </div>
          
          {setConfiguration.isSuccess && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>Stripe configured successfully!</AlertDescription>
            </Alert>
          )}
          
          {(setConfiguration.isError || error) && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error || 'Failed to configure Stripe. Please verify your credentials and try again.'}
              </AlertDescription>
            </Alert>
          )}
          
          <Button type="submit" className="w-full" disabled={setConfiguration.isPending}>
            {setConfiguration.isPending ? 'Saving Configuration...' : 'Save Configuration'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
