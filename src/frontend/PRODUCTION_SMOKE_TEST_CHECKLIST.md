# Production Smoke Test Checklist

After deploying to production, verify the following functionality:

## 1. Basic Page Load
- [ ] Home page loads without errors
- [ ] Store page loads and displays products
- [ ] Cart page loads
- [ ] All images and assets load correctly

## 2. Authentication Flow
- [ ] Login button is visible
- [ ] Clicking login opens Internet Identity
- [ ] Successfully authenticate with Internet Identity
- [ ] User profile setup modal appears on first login
- [ ] Can save user profile name
- [ ] Logout button appears after login
- [ ] Logout clears session and returns to logged-out state

## 3. Gelato Sync Access (Any Authenticated User)
- [ ] After logging in, "Gelato Sync" link appears in header navigation
- [ ] Clicking "Gelato Sync" navigates to /admin/sync
- [ ] Page displays catalog sync UI (no admin check, no bootstrap card)
- [ ] Can view last sync time and product count
- [ ] Can click "Sync Catalog Now" button
- [ ] Sync operation completes successfully
- [ ] Catalog products list updates after sync
- [ ] When logged out, /admin/sync shows login-required message (not admin-specific copy)

## 4. Stripe Configuration (Admin Only)
- [ ] Admin can access Stripe setup modal
- [ ] Can enter Stripe secret key
- [ ] Can select allowed countries
- [ ] Configuration saves successfully
- [ ] "Stripe not configured" warning disappears after setup

## 5. Shopping Flow
- [ ] Can browse products in store
- [ ] Can view product details
- [ ] Can select size and quantity
- [ ] Can add items to cart
- [ ] Cart icon shows correct item count
- [ ] Cart page displays added items correctly
- [ ] Can update quantities in cart
- [ ] Can remove items from cart
- [ ] Cart total calculates correctly

## 6. Checkout Flow (Requires Stripe Configuration)
- [ ] Checkout button is enabled when Stripe is configured
- [ ] Clicking checkout creates Stripe session
- [ ] Redirects to Stripe checkout page
- [ ] Can complete test payment on Stripe
- [ ] Redirects back to success page after payment
- [ ] Success page displays order confirmation
- [ ] Cart is cleared after successful payment
- [ ] Canceling payment redirects to failure page
- [ ] Can return to store from failure page

## 7. Error Handling
- [ ] Invalid routes show appropriate error messages
- [ ] Network errors display user-friendly messages
- [ ] Failed API calls show retry options
- [ ] Loading states display correctly during operations

## 8. Responsive Design
- [ ] Site works on mobile viewport
- [ ] Navigation is accessible on mobile
- [ ] Product grid adapts to screen size
- [ ] Cart and checkout work on mobile

## Troubleshooting

### If Gelato Sync Page Shows "Unauthorized" Error
- Verify you are logged in (not anonymous)
- Check browser console for specific error messages
- Try logging out and back in
- Verify the backend has been deployed with the updated access control

### If Checkout Fails
- Verify Stripe is configured (admin must complete setup)
- Check that Stripe secret key is valid
- Verify allowed countries are set correctly
- Check browser console for error messages
- Ensure test mode is enabled in Stripe dashboard

### If Images Don't Load
- Check that assets are deployed to the canister
- Verify asset paths in code match deployed files
- Check browser console for 404 errors
- Clear browser cache and reload

### If Login Fails
- Verify Internet Identity service is accessible
- Check that canister IDs are correct in deployment
- Try clearing browser cache and cookies
- Check browser console for authentication errors
