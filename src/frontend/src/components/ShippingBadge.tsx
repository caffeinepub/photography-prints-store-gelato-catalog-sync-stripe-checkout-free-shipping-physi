import { Badge } from '@/components/ui/badge';
import { Truck } from 'lucide-react';

export default function ShippingBadge() {
  return (
    <Badge variant="secondary" className="gap-2 px-3 py-1.5 text-sm font-medium">
      <Truck className="h-4 w-4" />
      Free Shipping
    </Badge>
  );
}
