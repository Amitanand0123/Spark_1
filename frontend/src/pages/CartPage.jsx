import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from 'react-router-dom';
import { HiOutlineShoppingBag } from 'react-icons/hi';

import CartItem from "../components/Cart/CartItem";
import CheckoutSummary from "../components/Cart/CheckoutSummary";
import PoolingOptIn from "../components/Pooling/PoolingOptIn";
import PoolStatus from "../components/Pooling/PoolStatus";
import { fetchCart } from "../features/cart/cartSlice";
import CreatePoolModal from "../components/Pooling/CreatePoolModal";
// NEW: Import the new loading component and the cancellation action
import FindingPool from "../components/Pooling/FindingPool";
const CartPage = () => {
  const dispatch = useDispatch();
  const { isPooling, modalStep } = useSelector((state) => state.pool);
  const { items: cartItems, status: cartStatus } = useSelector((state) => state.cart);
  const { isLoggedIn } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isLoggedIn && cartStatus === 'idle') {
      dispatch(fetchCart());
    }
  }, [isLoggedIn, cartStatus, dispatch]);

  const cartTotalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

  // NEW: Effect to handle the failure case
  const renderPoolingComponent = () => {
    // Show the processing view for both loading and failure states
    if (modalStep === 'loading' || modalStep === 'failed') {
      return <FindingPool />;
    }
    // Show the active pool status only on success
    if (isPooling) {
      return <PoolStatus />;
    }
    // Default to the initial opt-in card
    return <PoolingOptIn />;
  };

  // This function decides which component to render in the pooling section

  return (
    <>
      {/* The form modal still appears when triggered */}
      {modalStep === 'form' && <CreatePoolModal />}

      <div className="container mx-auto max-w-6xl p-4">
        <h1 className="text-3xl font-bold mb-4">Cart ({cartTotalItems} item{cartTotalItems !== 1 && 's'})</h1>
        
        {cartItems.length === 0 ? (
          <div className="text-center bg-white p-10 rounded-lg shadow-sm">
              <h2 className="text-2xl font-semibold">Your cart is empty!</h2>
              <p className="text-gray-600 mt-2">Looks like you haven't added anything to your cart yet.</p>
              <Link to="/" className="mt-6 inline-block px-8 py-3 rounded-full font-bold text-white bg-walmart-blue hover:bg-walmart-blue-hover">
                  Continue Shopping
              </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="w-full lg:w-2/3 space-y-4">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <HiOutlineShoppingBag className="h-6 w-6" />
                  Pickup and delivery options
                </h2>
                {/* The main logic change is here */}
                {renderPoolingComponent()}
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm space-y-6">
                {cartItems.map(item => (
                  <CartItem key={item.productId._id} item={item} />
                ))}
              </div>
            </div>
            <div className="w-full lg:w-1/3">
              <CheckoutSummary />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CartPage;