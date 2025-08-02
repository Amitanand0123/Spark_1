import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { cancelPooling } from '../../features/pool/poolSlice';
import CountdownTimer from './CountdownTimer';
import PoolingMap from './PoolingMap';

const PoolStatus = () => {
    const dispatch = useDispatch();
    const { poolDetails } = useSelector((state) => state.pool);
    console.log("From PolStatus:", poolDetails);
    

    // If for some reason this renders without details, show nothing.
    if (!poolDetails) return null;

    const handleCancelPooling = () => {
        dispatch(cancelPooling());
    };
    
    const { members = [], item_category, poolTimer, isConfirmed = false } = poolDetails;
    console.log("From Poolstatus:",poolTimer)
    
    // This is now ONLY the success UI.
    return (
        <div className="border-2 border-green-500 rounded-lg p-4 bg-green-50">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-bold text-lg text-green-800">You're in a delivery pool!</h3>
                    <p className="text-sm text-green-700">Your order is grouped to save time and emissions.</p>
                </div>
                {!isConfirmed && (
                    <button onClick={handleCancelPooling} className="text-sm text-gray-500 hover:text-red-600 hover:underline">
                        Leave Pool
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                    <div>
                        <h4 className="font-bold text-sm">Pool closes in:</h4>
                        <CountdownTimer expiryTimestamp={poolTimer} isConfirmed={isConfirmed} />
                    </div>
                    <div>
                        <h4 className="font-bold text-sm">Members ({members.length})</h4>
                        <p className="text-sm">{members.map(m => m.name).join(', ')}</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-sm">Item Categories</h4>
                        <p className="text-sm">{item_category}</p>
                    </div>
                </div>
                <div className="w-full h-48 rounded-lg overflow-hidden border">
                    <PoolingMap />
                </div>
            </div>
        </div>
    );
};

export default PoolStatus;