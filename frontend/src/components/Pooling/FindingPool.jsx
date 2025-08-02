import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Loader, XCircle } from 'lucide-react';
import PoolingMap from './PoolingMap';
import { cancelPooling } from '../../features/pool/poolSlice'; // Use the more robust cancel action

const FindingPool = () => {
    const dispatch = useDispatch();
    // NEW: This component now reads the state to decide what to render
    const { modalStep, viabilityResult } = useSelector((state) => state.pool);

    const handleReset = () => {
        dispatch(cancelPooling());
    };

    // --- RENDER FAILURE UI ---
    if (modalStep === 'failed') {
        return (
            <div className="border-2 border-dashed border-red-400 rounded-lg p-4 bg-red-50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    {/* Left Side: Failure Details */}
                    <div className="space-y-3 text-center md:text-left">
                        <XCircle className="w-12 h-12 text-red-600 mx-auto md:mx-0 mb-4" />
                        <h3 className="font-bold text-lg text-red-800">Pool Not Viable</h3>
                        <p className="text-sm text-red-700">
                           Unfortunately, we couldn't find enough demand nearby right now to form a viable pool.
                        </p>
                        <p className="text-xs text-gray-500">
                           Viability Score: {(viabilityResult?.pool_viability * 100).toFixed(0)}%
                        </p>
                        <button 
                            onClick={handleReset} 
                            className="text-sm font-bold text-red-600 hover:underline mt-2"
                        >
                            Try Again or Proceed with Normal Delivery
                        </button>
                    </div>
                    {/* Right Side: Map */}
                    <div className="w-full h-48 rounded-lg overflow-hidden border">
                        <PoolingMap />
                    </div>
                </div>
            </div>
        );
    }
    
    // --- RENDER LOADING UI (Default for this component) ---
    return (
        <div className="border-2 border-dashed border-walmart-blue rounded-lg p-4 bg-blue-50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* Left Side: Status Text */}
                <div className="space-y-4 text-center md:text-left">
                    <Loader className="w-12 h-12 text-walmart-blue animate-spin mx-auto md:mx-0 mb-4" />
                    <h3 className="font-bold text-lg text-gray-800">Finding the most suitable pool for you...</h3>
                    <p className="text-sm text-gray-700">
                        Our AI is analyzing real-time data to find the best group for your order. Please wait a moment.
                    </p>
                    <button 
                        onClick={handleReset}
                        className="text-sm text-gray-500 hover:text-red-600 hover:underline mt-2"
                    >
                        Cancel Search
                    </button>
                </div>

                {/* Right Side: Map */}
                <div className="w-full h-48 rounded-lg overflow-hidden border">
                    <PoolingMap />
                </div>
            </div>
        </div>
    );
};

export default FindingPool;