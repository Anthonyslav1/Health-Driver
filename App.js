import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp, STATES } from './src/context/AppContext';
import DashboardScreen from './src/screens/DashboardScreen';
import ProcessingScreen from './src/screens/ProcessingScreen';
import DispatchScreen from './src/screens/DispatchScreen';

// Main navigator — simple state-based routing for hackathon
// No react-navigation dependency needed, keeps Expo Go compatibility clean
function AppNavigator() {
  const { state } = useApp();

  switch (state.appState) {
    case STATES.PROCESSING:
      return <ProcessingScreen />;
    case STATES.DISPATCHED:
      return <DispatchScreen />;
    case STATES.IDLE:
    case STATES.RECORDING:
    default:
      return <DashboardScreen />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <StatusBar style="light" />
      <AppNavigator />
    </AppProvider>
  );
}
