import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProducts } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Minus, Plus, ShoppingCart, ArrowLeft } from 'lucide-react';
import ShippingBadge from '../components/ShippingBadge';
import PhysicalFulfillmentNotice from '../components/PhysicalFulfillmentNotice';
import CheckoutButton from '../components/CheckoutButton';
import { useCartStore } from '../store/cart';
import type { PrintSize } from '../backend';

export default function ProductDetail() {
  const { productId } = useParams({ from: '/product/$productId' });
  const navigate = useNavigate();
  const { data: products = [] } = useGetProducts();
  const product = products.find((p) => p.id === productId);
  const addToCart = useCartStore((state) => state.addItem);

  const [selectedSize, setSelectedSize] = useState<PrintSize | null>(product?.sizes[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  if (!product) {
    return (
      <div className="container py-20 text-center">
        <h1 className="mb-4 text-2xl font-bold">Product not found</h1>
        <Button onClick={() => navigate({ to: '/store' })}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Store
        </Button>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (selectedSize) {
      addToCart(product, selectedSize, quantity);
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  return (
    <div className="container py-12">
      <Button variant="ghost" onClick={() => navigate({ to: '/store' })} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Store
      </Button>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Product Image */}
        <div className="overflow-hidden rounded-lg bg-muted">
          <img
            src={product.imageUrl || '/assets/placeholder-print.svg'}
            alt={product.title}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Product Details */}
        <div className="flex flex-col">
          <div className="mb-6">
            <h1 className="mb-2 text-3xl font-bold tracking-tight">{product.title}</h1>
            <p className="text-lg text-muted-foreground">{product.description}</p>
          </div>

          <div className="mb-6">
            <ShippingBadge />
          </div>

          <Card className="mb-6">
            <CardContent className="p-6">
              {/* Size Selection */}
              <div className="mb-6">
                <Label className="mb-3 block text-base font-semibold">Select Size</Label>
                <RadioGroup
                  value={selectedSize?.name || ''}
                  onValueChange={(value) => {
                    const size = product.sizes.find((s) => s.name === value);
                    if (size) setSelectedSize(size);
                  }}
                  className="grid gap-3"
                >
                  {product.sizes.map((size) => (
                    <div key={size.name} className="flex items-center space-x-3">
                      <RadioGroupItem value={size.name} id={size.name} />
                      <Label
                        htmlFor={size.name}
                        className="flex flex-1 cursor-pointer items-center justify-between font-normal"
                      >
                        <span>
                          {size.name} ({size.widthCm} × {size.heightCm} cm)
                        </span>
                        <span className="font-semibold">${(Number(size.priceCents) / 100).toFixed(2)}</span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <Label className="mb-3 block text-base font-semibold">Quantity</Label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center text-lg font-semibold">{quantity}</span>
                  <Button variant="outline" size="icon" onClick={() => setQuantity(quantity + 1)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Price */}
              <div className="mb-6 flex items-center justify-between border-t pt-4">
                <span className="text-lg font-semibold">Total Price</span>
                <span className="text-2xl font-bold">
                  ${selectedSize ? ((Number(selectedSize.priceCents) * quantity) / 100).toFixed(2) : '0.00'}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3">
                <Button onClick={handleAddToCart} disabled={!selectedSize} size="lg" className="w-full">
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
                </Button>
                <CheckoutButton
                  product={product}
                  selectedSize={selectedSize}
                  quantity={quantity}
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>

          <PhysicalFulfillmentNotice />
        </div>
      </div>
    </div>
  );
}
