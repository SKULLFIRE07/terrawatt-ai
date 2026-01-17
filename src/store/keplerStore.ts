import { createStore, combineReducers } from 'redux';
// Temporarily disable Kepler.gl reducer to avoid version conflicts
// import { keplerGlReducer } from '@kepler.gl/reducers';

// Simple reducer placeholder
const keplerGlReducer = (state = {}, action: any) => state;

const reducers = combineReducers({
  keplerGl: keplerGlReducer,
});

export const store = createStore(reducers);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

