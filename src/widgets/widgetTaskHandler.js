import React from 'react';
import { SproutPetWidget } from './SproutPetWidget';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTodayUsageForDangerApps } from '../services/UsageTracker';
import { calculatePetState } from '../utils/healthEngine';

export async function widgetTaskHandler(props) {
  try {
    const stored = await AsyncStorage.getItem('@sprout_settings');
    if (!stored) {
       props.renderWidget(<SproutPetWidget />);
       return;
    }
    
    const settings = JSON.parse(stored);
    const { companionType, dailyLimit, dangerApps } = settings;
    
    const usedMinutes = await getTodayUsageForDangerApps(dangerApps || []);
    const petState = calculatePetState(usedMinutes, dailyLimit);

    props.renderWidget(
      <SproutPetWidget 
        petState={petState} 
        companionType={companionType || 'cat'} 
        usedMinutes={usedMinutes} 
        limit={dailyLimit || 60} 
      />
    );
  } catch (e) {
    console.error("Widget render error:", e);
    props.renderWidget(<SproutPetWidget />);
  }
}
