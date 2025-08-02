import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { cancelPoolCreation } from '../../features/pool/poolSlice';
import PoolingMap from './PoolingMap';
import { XCircle, CheckCircle, Loader } from 'lucide-react';

const PoolCreationStatus = () => {
    const dispatch = useDispatch();
    const { modalStep, viabilityResult } = useSelector((state) => state.pool);

    const renderContent = () => {
        switch (modalStep) {
            case 'loading':
                return (
                    <div className='text-center'>
                        <Loader className="w-16 h-16 text-walmart-blue animate-spin mx-auto mb-4" />
                        <h3 className="text-xl font-bold">Checking Pool Viability...</h3>
                        <p className="text-gray-600">Our model is analyzing nearby conditions.</p>
                        {/* Blurry map background */}
                        <div className='absolute inset-0 filter blur-sm -z-10'>
                           <PoolingMap />
                        </div>
                    </div>
                );
            case 'failed':
                return (
                     <div className='text-center'>
                        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-red-700">Pool Not Viable</h3>
                        <p className="text-gray-600">Unfortunately, there isn't enough demand nearby right now.</p>
                        <p className="text-sm text-gray-500 mt-1">Viability Score: {viabilityResult?.pool_viability.toFixed(2)}</p>
                        <button onClick={() => dispatch(cancelPoolCreation())} className="mt-6 px-6 py-2 rounded-full font-bold text-white bg-red-600 hover:bg-red-700">
                            Proceed with Normal Delivery
                        </button>
                    </div>
                );
             case 'success':
                return (
                     <div className='text-center relative'>
                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-green-700">Pool Created Successfully!</h3>
                        <p className="text-gray-600">You are now in the pool. Your map below shows the active area.</p>
                         <p className="text-sm text-gray-500 mt-1">Viability Score: {viabilityResult?.pool_viability.toFixed(2)}</p>
                         <div className='mt-4 h-64 w-full rounded-lg overflow-hidden border'>
                            <PoolingMap />
                         </div>
                    </div>
                );
            default:
                return null;
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-8 relative">
                {renderContent()}
            </div>
        </div>
    );
};

export default PoolCreationStatus;