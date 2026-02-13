import { Alert, AlertDescription } from '@/components/ui/alert';
import { Package } from 'lucide-react';

export default function PhysicalFulfillmentNotice() {
  return (
    <Alert>
      <Package className="h-4 w-4" />
      <AlertDescription className="text-sm">
        This is a physical print that will be shipped to your address. No digital downloads are included.
      </AlertDescription>
    </Alert>
  );
}
