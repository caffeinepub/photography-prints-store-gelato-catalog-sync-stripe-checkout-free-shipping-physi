import { SiX, SiInstagram, SiFacebook } from 'react-icons/si';
import { Heart } from 'lucide-react';

export default function SiteFooter() {
  const appIdentifier = encodeURIComponent(window.location.hostname || 'photography-prints');
  const caffeineUrl = `https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`;

  return (
    <footer className="border-t bg-muted/30">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="mb-4 font-semibold">About</h3>
            <p className="text-sm text-muted-foreground">
              Premium photography prints delivered to your door. Each piece is museum-quality and carefully crafted.
            </p>
          </div>
          <div>
            <h3 className="mb-4 font-semibold">Shipping</h3>
            <p className="text-sm text-muted-foreground">
              All orders are physical prints shipped directly to your address. Free shipping on all orders. No digital
              downloads available.
            </p>
          </div>
          <div>
            <h3 className="mb-4 font-semibold">Connect</h3>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                <SiInstagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                <SiFacebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                <SiX className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Photography Prints. Built with{' '}
            <Heart className="inline h-4 w-4 text-red-500" /> using{' '}
            <a href={caffeineUrl} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
