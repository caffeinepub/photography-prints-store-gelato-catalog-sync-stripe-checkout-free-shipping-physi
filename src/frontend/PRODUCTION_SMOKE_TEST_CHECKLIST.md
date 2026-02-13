# Production Smoke Test & Configuration Checklist

This checklist should be completed after deploying to production to verify the application is working correctly.

## 1. Initial Smoke Test (Before Configuration)

### Public Pages (No Login Required)
- [ ] **Home page** loads successfully at `/`
  - Hero banner displays
  - Featured prints grid renders
  - Features section visible
  - Navigation and footer present

- [ ] **Store page** loads at `/store`
  - Product grid displays
  - Products show images (or placeholder)
  - Product titles and prices visible
  - Free shipping badge appears

- [ ] **Product detail page** loads when clicking a product
  - Product image displays
  - Title and description render
  - Size options are selectable
  - Quantity controls work
  - "Add to Cart" and "Buy Now" buttons present
  - Physical fulfillment notice visible

- [ ] **Cart page** loads at `/cart`
  - Empty cart shows "Your cart is empty" message
  - "Browse Collection" button navigates to store
  - After adding items: cart displays products correctly
  - Quantity controls (+/-) work
  - Remove item button works
  - Order summary calculates correctly
  - Free shipping indicator shows

### Payment Flow (Before Stripe Configuration)
- [ ] **Checkout button behavior** when Stripe NOT configured
  - Cart page shows warning: "Payment system not configured"
  - Checkout button is disabled
  - Product detail "Buy Now" button is disabled
  - User sees clear feedback about configuration needed

## 2. Admin Configuration Steps

### Login as Admin
- [ ] Click "Login" button in header
- [ ] Complete Internet Identity authentication
- [ ] Verify successful login (button changes to "Logout")

### Profile Setup (First Login Only)
- [ ] If first login: profile setup modal appears
- [ ] Enter name and submit
- [ ] Modal closes after successful save

### Stripe Configuration (Admin Only)
- [ ] Stripe setup modal appears automatically for admin on first login (if not configured)
- [ ] Enter Stripe secret key (format: `sk_test_...` or `sk_live_...`)
- [ ] Verify allowed countries field (default: `US,CA,GB,AU,DE,FR,IT,ES`)
- [ ] Adjust countries if needed (comma-separated ISO 3166-1 alpha-2 codes)
- [ ] Click "Save Configuration"
- [ ] Verify success message appears
- [ ] Modal closes automatically

### Verify Stripe Configuration
- [ ] Refresh the page
- [ ] Stripe setup modal should NOT appear again
- [ ] Cart page checkout button should now be enabled
- [ ] No "Payment system not configured" warning visible

## 3. Full Checkout Flow (After Stripe Configuration)

### Cart Checkout
- [ ] Add product(s) to cart
- [ ] Navigate to `/cart`
- [ ] Verify checkout button is enabled
- [ ] Click "Proceed to Checkout"
- [ ] Redirects to Stripe-hosted checkout page (URL starts with `https://checkout.stripe.com/`)
- [ ] Stripe checkout page loads successfully

### Buy Now (Direct Checkout)
- [ ] Navigate to product detail page
- [ ] Select a size
- [ ] Click "Buy Now" button
- [ ] Redirects to Stripe-hosted checkout page
- [ ] Stripe checkout page loads successfully

### Payment Success Flow
- [ ] Complete payment on Stripe (use test card if in test mode: `4242 4242 4242 4242`)
- [ ] After successful payment, redirects to `/payment-success`
- [ ] Success page displays confirmation message
- [ ] Cart is cleared (cart icon shows 0 items)
- [ ] Physical fulfillment notice is visible
- [ ] "Continue Shopping" button navigates to store

### Payment Cancellation Flow
- [ ] Start checkout process
- [ ] On Stripe page, click "Back" or cancel
- [ ] Redirects to `/payment-failure`
- [ ] Failure page displays appropriate message
- [ ] "Return to Cart" button navigates back to cart
- [ ] Cart items are preserved (not cleared)

## 4. Admin Access Control Verification

### Admin Sync Page - Admin Access
- [ ] While logged in as admin, navigate to `/admin/sync`
- [ ] Page loads successfully (no access denied screen)
- [ ] "Gelato Catalog Sync" heading visible
- [ ] Last sync status displays
- [ ] Product count displays
- [ ] "Sync Catalog Now" button is clickable
- [ ] Click sync button and verify it works
- [ ] Success/error feedback appears

### Admin Sync Page - Non-Admin Access
- [ ] Log out (click "Logout" button)
- [ ] Navigate to `/admin/sync` while logged out OR
- [ ] Log in with a different (non-admin) Internet Identity
- [ ] Navigate to `/admin/sync`
- [ ] **Access Denied screen** should appear
- [ ] Message: "Access Denied - You don't have permission to access this page"
- [ ] "Go to Home" button navigates to `/`

## 5. Physical Fulfillment Notices

Verify the physical fulfillment notice appears in these locations:
- [ ] Product detail page (below size/quantity selection)
- [ ] Cart page (in order summary card)
- [ ] Payment success page (after order confirmation)

Notice should clearly state:
- Products are physical prints
- No digital downloads available
- Prints will be shipped to provided address

## 6. Production URL Validation

### Canister Routing (IC Production)
- [ ] Verify the production URL includes canister ID routing if applicable
- [ ] Stripe redirect URLs preserve routing parameters
- [ ] Success/failure redirects return to correct canister-hosted pages
- [ ] No "undefined" or broken URLs in redirect flow

### Secret Parameter Safety
- [ ] Verify no admin tokens or secret parameters appear in URLs
- [ ] Stripe redirect URLs are clean (no sensitive data in query params)

## Configuration Summary

After completing this checklist, confirm:
- ✅ Stripe is configured with valid secret key
- ✅ Allowed countries are set appropriately for your business
- ✅ All public pages load correctly
- ✅ Checkout flow completes successfully
- ✅ Admin access control works as expected
- ✅ Physical fulfillment notices are visible
- ✅ Payment success and failure flows work correctly

## Troubleshooting

### Checkout Button Disabled
- Verify Stripe is configured (admin login → check for setup modal)
- Check browser console for errors
- Verify `isStripeConfigured()` returns `true`

### Stripe Redirect Fails
- Check that success/cancel URLs are reachable
- Verify URLs include proper canister routing if on IC
- Check browser console for navigation errors

### Access Denied Issues
- Verify Internet Identity login completed successfully
- Check that admin role was assigned correctly
- Try logging out and back in

### Products Not Displaying
- Run Gelato catalog sync from `/admin/sync`
- Verify sync completes successfully
- Check that products appear in catalog list
