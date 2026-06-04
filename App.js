import React, { useState, useEffect } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import OnboardingScreen from './src/screens/OnboardingScreen';
import DangerAppsChecklist from './src/screens/DangerAppsChecklist';
import DashboardScreen from './src/screens/DashboardScreen';

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('ONBOARDING');
  
  // Master App State
  const [appState, setAppState] = useState({
    companionType: null,
    companionName: '',
    dailyLimit: 60,
    dangerApps: []
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem('@sprout_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        setAppState(parsed);
        // Basic Routing Logic
        if (parsed.dangerApps && parsed.dangerApps.length > 0) {
          setCurrentScreen('DASHBOARD');
        } else if (parsed.companionType) {
          setCurrentScreen('CHECKLIST');
        } else {
          setCurrentScreen('ONBOARDING');
        }
      }
    } catch (e) {
      console.error("Failed to load settings:", e);
    }
    setIsReady(true);
  };

  const updateSettings = async (newSettings) => {
    const updated = { ...appState, ...newSettings };
    setAppState(updated);
    await AsyncStorage.setItem('@sprout_settings', JSON.stringify(updated));
  };

  if (!isReady) return <View style={styles.container} />;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      {currentScreen === 'ONBOARDING' && (
        <OnboardingScreen 
          onComplete={(settings) => {
            updateSettings(settings);
            setCurrentScreen('CHECKLIST');
          }} 
        />
      )}
      
      {currentScreen === 'CHECKLIST' && (
        <DangerAppsChecklist 
          onComplete={(apps) => {
            updateSettings({ dangerApps: apps });
            setCurrentScreen('DASHBOARD');
          }} 
        />
      )}
      
      {currentScreen === 'DASHBOARD' && (
        <DashboardScreen appState={appState} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a', // Rich Slate 900 background
  },
});
