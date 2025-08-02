import React from 'react';
// NEW: Import useSelector to read the auth state
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom'; // Import Link for better navigation
import Button from '../shared/Button';

const CheckoutSummary = () => {
    // Get both cart and auth state from Redux
    const { items: cartItems } = useSelector((state) => state.cart);
    // NEW: Get the authentication status
    const { isLoggedIn } = useSelector((state) => state.auth);

    // Calculate totals directly from the cart items in the Redux store
    const cartTotalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
    const cartSubtotal = cartItems.reduce(
        (total, item) => total + item.productId.price * item.quantity,
        0
    );

    const shipping = cartSubtotal > 35.00 ? 0 : 6.99;
    const estimatedTotal = cartSubtotal + shipping;

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm sticky top-24">
        <Button>Continue to checkout</Button>
        
        {/*
          *  THE FIX:
          *  This block will now only render if the user is NOT logged in.
          */}
        {!isLoggedIn && (
          <div className="text-sm text-gray-600 text-center my-2">
            For the best shopping experience,{' '}
            <Link to="/login" className="underline font-bold text-walmart-blue">
              sign in
            </Link>
          </div>
        )}

        <div className="mt-4 space-y-2 border-t pt-4">
            <div className="flex justify-between">
                <span>Subtotal ({cartTotalItems} item{cartTotalItems !== 1 && 's'})</span>
                <span>${cartSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping > 0 ? `$${shipping.toFixed(2)}` : 'Free'}</span>
            </div>
            <div className="flex justify-between font-bold">
                <span>Taxes</span>
                <span>Calculated at checkout</span>
            </div>
        </div>
        <div className="flex justify-between font-bold text-xl border-t mt-4 pt-4">
            <span>Estimated total</span>
            <span>${estimatedTotal.toFixed(2)}</span>
        </div>
    </div>
  );
};

export default CheckoutSummary;