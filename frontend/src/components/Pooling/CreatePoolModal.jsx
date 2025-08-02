import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { cancelPooling, findOrCreatePool } from '../../features/pool/poolSlice';
import { X, Loader } from 'lucide-react';

// Helper to wrap the callback-based Geolocation API in a Promise
const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error('Geolocation is not supported by your browser.'));
    }
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
};

const CreatePoolModal = () => {
  const dispatch = useDispatch();
  // NEW: Get user and cart data from Redux
  const { user } = useSelector((state) => state.auth);
  const { items: cartItems } = useSelector((state) => state.cart);
  
  // NEW: Local loading state for the submission process
  const [isSubmitting, setIsSubmitting] = useState(false);

  // The form now only manages data the user must provide
  const [formData, setFormData] = useState({
    regionType: 'Suburban',
    itemCategory: 'Groceries',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1. Get Location
      const position = await getCurrentLocation();
      const { latitude, longitude } = position.coords;

      // 2. Calculate Cart Value
      const cartValue = cartItems.reduce(
        (total, item) => total + item.productId.price * item.quantity,
        0
      );

      // 3. Assemble all data for the backend
      const poolData = {
        userId: user.id,
        latitude,
        longitude,
        item_category: formData.itemCategory,
        region_type: formData.regionType,
        cart_items: cartItems.map(item => item.productId.name), // Example: sending item names
        cart_value: cartValue,
      };
      console.log(poolData)
      
      // 4. Dispatch the action
      dispatch(findOrCreatePool(poolData));
      
      // No need to set isSubmitting to false, as the modal will close on success/failure
    } catch (error) {
      console.error("Failed to create pool:", error);
      alert(`Error: ${error.message}`);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Create a Delivery Pool</h2>
          <button onClick={() => dispatch(cancelPooling())} className="p-1 rounded-full hover:bg-gray-200">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-gray-600 mb-4">Confirm the details for the pool to check its viability.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Region Type</label>
              <select name="regionType" value={formData.regionType} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                <option>Suburban</option>
                <option>Urban</option>
                <option>Rural</option>
              </select>
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700">Primary Item Category</label>
              <select name="itemCategory" value={formData.itemCategory} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                <option>Groceries</option>
                <option>Electronics</option>
                <option>Home Goods</option>
                <option>Clothing</option>
              </select>
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 border-t mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => dispatch(cancelPooling())} className="px-6 py-2 rounded-full font-bold text-gray-700 bg-gray-200 hover:bg-gray-300" disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="px-6 py-2 rounded-full font-bold text-white bg-blue-400 hover:bg-blue-600 disabled:bg-blue-400 w-52 text-center" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader className="animate-spin mx-auto w-5 h-5" />
              ) : (
                'Create & Check Viability'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePoolModal;