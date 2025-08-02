import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api.js'

export const findOrCreatePool = createAsyncThunk(
  'pool/findOrCreate',
  async (poolData, { rejectWithValue }) => {
    try {
      // The payload here MUST match what your backend's poolController.getPool expects
      console.log("Sending to backend:", poolData);
      const response = await api.post('/pools/get-pool', poolData);
      console.log("Response from backend:", response.data);
      return response.data; // This will contain `matchResult` and `expiryDetails`
      
    } catch (error) {
      const errorData = error.response ? error.response.data : { message: error.message };
      return rejectWithValue(errorData);
    }
  }
);

const poolSlice = createSlice({
  name: 'pool',
  initialState: {
    isPooling: false,
    poolDetails: null,
    modalStep: 'idle',
    error: null,
    viabilityResult: null,
    poolTimer:null
  },
  reducers: {
    openPoolCreationModal: (state) => {
      state.modalStep = 'form';
    },
    // UNIVERSAL RESET
    cancelPooling: (state) => {
      state.isPooling = false;
      state.poolDetails = null;
      state.modalStep = 'idle';
      state.viabilityResult = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(findOrCreatePool.pending, (state) => {
        state.modalStep = 'loading'; // Show the "FindingPool" loading component
        state.error = null;
      })
      .addCase(findOrCreatePool.fulfilled, (state, action) => {
        state.viabilityResult = action.payload; // Store the full response
        
        // The API call was successful, now decide the UI state based on the result
        const { action: poolAction } = action.payload.matchResult;
        
        if (poolAction === 'join_pool' || poolAction === 'create_pool') {
          // SUCCESS CASE: A pool was either found or created
          state.isPooling = true;
          state.modalStep = 'success'; // This will close the modal
          
          // Get member count from Redis response
          const memberCount = parseInt(
            action.payload.expiryDetails.redisResponse.updatedFields?.members || 
            action.payload.expiryDetails.matchedPool.members || 
            1
          );
          
          // Create a members array with the current user and placeholder data for other members
          const members = [];
          const currentUserId = action.payload.expiryDetails.matchedPool.userId;
          
          // Add current user as first member
          members.push({
            id: currentUserId,
            name: 'You',
            isCurrentUser: true
          });
          
          // Add placeholder members for the remaining count
          for (let i = 1; i < memberCount; i++) {
            members.push({
              id: `member_${i}`,
              name: `Member ${i + 1}`,
              isCurrentUser: false
            });
          }
          const pool_viability=action.payload.expiryDetails.modelResponse.pool_viability;
          const pool_expiry_time=action.payload.expiryDetails.modelResponse.suggested_expiry_time;
          
          // Store the details needed for the PoolStatus component
          state.poolDetails = {
            ...action.payload.expiryDetails.matchedPool,
            members: members, // Now it's an array that can be mapped
            memberCount: memberCount,
            viabilityResult:pool_viability,
            poolTimer:pool_expiry_time
          };
        } else {
          // FAILURE CASE: The backend determined no pool was viable
          state.isPooling = false;
          state.modalStep = 'failed';
        }
      })
      .addCase(findOrCreatePool.rejected, (state, action) => {
        // This handles network errors or server exceptions
        state.isPooling = false;
        state.modalStep = 'failed';
        state.error = action.payload.message || 'An unknown error occurred.';
      })
  },
});

export const { openPoolCreationModal, cancelPoolCreation, cancelPooling } = poolSlice.actions;
export default poolSlice.reducer;