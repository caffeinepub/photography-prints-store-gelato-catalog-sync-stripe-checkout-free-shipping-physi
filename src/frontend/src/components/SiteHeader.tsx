import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsCallerAdmin } from '../hooks/useQueries';
import { useCartStore } from '../store/cart';
import { Button } from '../components/ui/button';
import { ShoppingCart } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

export default function SiteHeader() {
  const navigate = useNavigate();
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: isAdmin } = useIsCallerAdmin();
  const totalItems = useCartStore((state) => state.getTotalItems());

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <button onClick={() => navigate({ to: '/' })} className="flex items-center gap-2">
            <img
              src="/assets/generated/logo-wordmark.dim_512x256.png"
              alt="Logo"
              className="h-8 w-auto"
            />
          </button>
          <nav className="hidden items-center gap-6 md:flex">
            <button
              onClick={() => navigate({ to: '/' })}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Home
            </button>
            <button
              onClick={() => navigate({ to: '/store' })}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Store
            </button>
            {isAdmin && (
              <button
                onClick={() => navigate({ to: '/admin/sync' })}
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                Admin
              </button>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => navigate({ to: '/cart' })}
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {totalItems}
              </span>
            )}
          </Button>
          <Button
            onClick={handleAuth}
            disabled={isLoggingIn}
            variant={isAuthenticated ? 'outline' : 'default'}
          >
            {isLoggingIn ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Login'}
          </Button>
        </div>
      </div>
    </header>
  );
}
