import React from 'react';
import { FlexWidget, TextWidget, ImageWidget } from 'react-native-android-widget';

export function SproutPetWidget({ petState = 'happy', companionType = 'cat', usedMinutes = 0, limit = 60 }) {
  const imageName = `${companionType}_${petState}`; // Matches android drawable
  
  const stateColor = petState === 'happy' ? '#10b981' : 
                     petState === 'worried' ? '#f59e0b' : 
                     petState === 'begging' ? '#ef4444' : '#475569';
  
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#0f172a',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8
      }}
    >
      <ImageWidget
        image={imageName}
        style={{ width: 70, height: 70, marginBottom: 4 }}
      />
      <TextWidget
        text={`${usedMinutes} / ${limit}m`}
        style={{ fontSize: 16, color: stateColor, fontWeight: 'bold' }}
      />
    </FlexWidget>
  );
}
