import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addToCart, updateQuantity, removeFromCart } from '../../features/cart/cartSlice';
import { Plus, Minus, Heart, Star } from 'lucide-react';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { items: cartItems } = useSelector((state) => state.cart);
  const { name, price, discount, imageUrl, id } = product;
  const discountedPrice = discount ? price - (price * (discount / 100)) : price;
  
  const cartItem = cartItems.find(item => item.productId?._id === id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  const handleIncrement = () => {
    if (quantityInCart === 0) {
      dispatch(addToCart(product)); 
    } else {
      dispatch(updateQuantity({ productId: id, amount: 1 }));
    }
  };

  const handleDecrement = () => {
    if (quantityInCart === 1) {
      dispatch(removeFromCart(id));
    } else if (quantityInCart > 1) {
      dispatch(updateQuantity({ productId: id, amount: -1 }));
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden w-full max-w-xs mx-auto">
      {/* Image section with heart overlay */}
      <div className="relative w-full h-48 bg-gray-50">
        <img 
          src={imageUrl} 
          alt={name} 
          className="w-full h-full object-cover" 
        />
        {/* Heart icon positioned on top-right */}
        <button className="absolute top-3 right-3 p-2 rounded-full bg-white shadow-md">
          <Heart className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {/* Content section */}
      <div className="p-4">
        {/* Deal badge */}
        <div className="mb-3">
          {discount > 0 && (
            <span className="bg-gradient-to-r from-blue-600 to-blue-800 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md inline-block">
              Deal
            </span>
          )}
          {discount > 15 && (
            <span className="bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md inline-block ml-2">
              Hot Deal
            </span>
          )}
        </div>

        {/* Product name */}
        <div className="mb-3">
          <p className="text-sm font-semibold text-gray-800 line-clamp-2 h-10 leading-tight">
            {name}
          </p>
        </div>

        {/* Rating section */}
        <div className="flex items-center mb-3">
          <div className="flex items-center space-x-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-3 h-3 text-yellow-400 fill-current" />
            ))}
          </div>
          <span className="text-xs text-gray-500 ml-2">(4.5)</span>
        </div>

        {/* Price section */}
        <div className="mb-3">
          {discount > 0 ? (
            <div className="flex items-center space-x-3 mb-2">
              <p className="text-2xl font-bold text-green-600">
                ${discountedPrice.toFixed(2)}
              </p>
              <p className="text-lg text-gray-500 line-through">
                ${price.toFixed(2)}
              </p>
              <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">
                {discount}% OFF
              </span>
            </div>
          ) : (
            <div className="flex items-center space-x-3 mb-2">
              <p className="text-2xl font-bold text-green-600">
                ${discountedPrice.toFixed(2)}
              </p>
              <p className="text-lg text-gray-500 line-through">
                ${(price * 1.2).toFixed(2)}
              </p>
            </div>
          )}
        </div>

        {/* Product description */}
        <div className="mb-4">
          <p className="text-sm text-gray-600 line-clamp-3 h-14 leading-tight">
            {product.description || "High-quality product with excellent features and great value for money."}
          </p>
        </div>
        
        {/* Cart controls */}
        <div className="h-10">
          {quantityInCart === 0 ? (
            <button
              onClick={handleIncrement}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-full font-bold text-white bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg h-full"
            >
              <Plus className="w-5 h-5" />
              Add to Cart
            </button>
          ) : (
            <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-blue-700 rounded-full px-4 shadow-lg h-full">
              <button
                onClick={handleDecrement}
                className="flex items-center justify-center w-7 h-7 rounded-full bg-white text-blue-600 shadow-md"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center">
                <span className="text-white font-bold text-base px-2">
                  {quantityInCart}
                </span>
              </div>
              <button
                onClick={handleIncrement}
                className="flex items-center justify-center w-7 h-7 rounded-full bg-white text-blue-600 shadow-md"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;