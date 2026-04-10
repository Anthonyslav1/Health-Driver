import React, { createContext, useContext, useReducer } from 'react';
import { PATIENT, HOSPITAL } from '../constants/theme';

// App states for the golden path flow
const STATES = {
  IDLE: 'IDLE',
  RECORDING: 'RECORDING',
  PROCESSING: 'PROCESSING',
  DISPATCHED: 'DISPATCHED',
};

const initialState = {
  appState: STATES.IDLE,
  patient: PATIENT,
  hospital: HOSPITAL,
  recordingUri: null,
  transcription: null,
  medicalPayload: null,
  error: null,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'START_RECORDING':
      return { ...state, appState: STATES.RECORDING, error: null };
    case 'STOP_RECORDING':
      return {
        ...state,
        appState: STATES.PROCESSING,
        recordingUri: action.payload,
      };
    case 'SET_TRANSCRIPTION':
      return { ...state, transcription: action.payload };
    case 'DISPATCH_SUCCESS':
      return {
        ...state,
        appState: STATES.DISPATCHED,
        medicalPayload: action.payload,
      };
    case 'SET_ERROR':
      return { ...state, appState: STATES.IDLE, error: action.payload };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

const AppContext = createContext();

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export { STATES };
