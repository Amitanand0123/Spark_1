import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ConfirmationModal from '../shared/ConfirmationModal';
import { openPoolCreationModal } from '../../features/pool/poolSlice';
import { HiOutlineUserGroup } from 'react-icons/hi';

const PoolingOptIn = () => {
    const dispatch = useDispatch();
    // We now get loading state from the modalStep
    const { modalStep } = useSelector((state) => state.pool);
    const isLoading = modalStep === 'loading';

    // This handler now just opens the form modal
    const handlePoolRequest = () => {
        dispatch(openPoolCreationModal());
    };

    return (
        <div className="border border-walmart-blue rounded-lg p-4 bg-blue-50 flex flex-col md:flex-row items-center gap-4">
            <HiOutlineUserGroup className="h-12 w-12 text-walmart-blue" />
            <div className="flex-grow text-center md:text-left">
                <h3 className="font-bold text-lg">Opt for Order Pooling & Save!</h3>
                <p className="text-sm text-gray-700">Group your order with neighbors to save on fees and reduce delivery emissions.</p>
            </div>
            <button
                onClick={handlePoolRequest}
                disabled={isLoading}
                className="w-full md:w-auto px-6 py-2 rounded-full font-bold text-white bg-yellow-500 hover:bg-walmart-blue-hover transition-colors disabled:bg-gray-400"
            >
                {isLoading ? 'Checking...' : 'Find or Create a Pool'}
            </button>
        </div>
        // The old ConfirmationModal is no longer needed here
    );
};

export default PoolingOptIn;