import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, AppState, Animated, ScrollView, Platform } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { getTodayUsageForDangerApps } from '../services/UsageTracker';
import { calculatePetState } from '../utils/healthEngine';

// Central map of images
const PET_IMAGES = {
  axolotl: {
    happy: require('../../assets/images/axolotl_happy.png'),
    worried: require('../../assets/images/axolotl_worried.png'),
    begging: require('../../assets/images/axolotl_begging.png'),
    withered: require('../../assets/images/axolotl_withered.png')
  },
  cat: {
    happy: require('../../assets/images/cat_happy.png'),
    worried: require('../../assets/images/cat_worried.png'),
    begging: require('../../assets/images/cat_begging.png'),
    withered: require('../../assets/images/cat_withered.png')
  },
  crab: {
    happy: require('../../assets/images/crab_happy.png'),
    worried: require('../../assets/images/crab_worried.png'),
    begging: require('../../assets/images/crab_begging.png'),
    withered: require('../../assets/images/crab_withered.png')
  },
  dog: {
    happy: require('../../assets/images/dog_happy.png'),
    worried: require('../../assets/images/dog_worried.png'),
    begging: require('../../assets/images/dog_begging.png'),
    withered: require('../../assets/images/dog_withered.png')
  },
  octopus: {
    happy: require('../../assets/images/octopus_happy.png'),
    worried: require('../../assets/images/octopus_worried.png'),
    begging: require('../../assets/images/octopus_begging.png'),
    withered: require('../../assets/images/octopus_withered.png')
  },
  penguin: {
    happy: require('../../assets/images/penguin_happy.png'),
    worried: require('../../assets/images/penguin_worried.png'),
    begging: require('../../assets/images/penguin_begging.png'),
    withered: require('../../assets/images/penguin_withered.png')
  }
};

const COLOR_MAP = {
  happy: '#3b82f6',   // Blue (updated from green per demo)
  worried: '#f59e0b', // Amber
  begging: '#ef4444', // Red
  withered: '#68778d' // Slate/Grey
};

export default function DashboardScreen({ appState }) {
  const { companionType, companionName, dailyLimit, dangerApps } = appState;
  
  const [usedMinutes, setUsedMinutes] = useState(0);
  const [petState, setPetState] = useState('happy');
  const [isReflecting, setIsReflecting] = useState(false);
  const [reflectTimer, setReflectTimer] = useState(300); // 5 minutes
  const [showRevivedNotice, setShowRevivedNotice] = useState(false);

  // For the dashboard idle animation
  const dashboardFloatAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(dashboardFloatAnim, { toValue: -10, duration: 1500, useNativeDriver: true }),
        Animated.timing(dashboardFloatAnim, { toValue: 0, duration: 1500, useNativeDriver: true })
      ])
    ).start();
  }, [dashboardFloatAnim]);

  // For the revived notice animation
  const revivedFloatAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(revivedFloatAnim, { toValue: -15, duration: 1500, useNativeDriver: true }),
        Animated.timing(revivedFloatAnim, { toValue: 0, duration: 1500, useNativeDriver: true })
      ])
    ).start();
  }, [revivedFloatAnim]);

  // Question fading logic for reflection
  const questions = [
    "What do you think would happen if, instead of using your time on that app, you spent that time chasing your goals?",
    "How would you rather be spending your time right now?",
    "What feeling were you trying to soothe by opening that app?",
    "What is one small, positive action you could take after this timer ends?",
    "If you could design your perfect day, how much screen time would it have?"
  ];
  const questionIndex = Math.floor((300 - reflectTimer) / 60);
  const currentQuestion = questions[Math.min(questionIndex, questions.length - 1)];
  const [displayedQuestion, setDisplayedQuestion] = useState(currentQuestion);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isReflecting && displayedQuestion !== currentQuestion) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start(() => {
        setDisplayedQuestion(currentQuestion);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [currentQuestion, displayedQuestion, fadeAnim, isReflecting]);

  useEffect(() => {
    refreshStats();
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        refreshStats();
      } else if (nextAppState.match(/inactive|background/) && isReflecting) {
        failReflection();
      }
    });

    return () => subscription.remove();
  }, [isReflecting, showRevivedNotice]);

  useEffect(() => {
    let interval;
    if (isReflecting && reflectTimer > 0) {
      interval = setInterval(() => setReflectTimer(t => t - 1), 1000); // 1-second real-time native speed
    } else if (isReflecting && reflectTimer <= 0) {
      completeReflection();
    }
    return () => clearInterval(interval);
  }, [isReflecting, reflectTimer]);

  const refreshStats = async () => {
    if (isReflecting || showRevivedNotice) return; 
    const mins = await getTodayUsageForDangerApps(dangerApps);
    setUsedMinutes(mins);
    const newState = calculatePetState(mins, dailyLimit);
    setPetState(newState);
  };

  const startReflection = () => {
    setIsReflecting(true);
    setReflectTimer(300);
  };

  const failReflection = () => {
    setIsReflecting(false);
    setPetState('withered');
  };

  const completeReflection = () => {
    setIsReflecting(false);
    setShowRevivedNotice(true);
  };

  const finishRevival = () => {
    setShowRevivedNotice(false);
    setPetState('happy');
    // Note: The next time the app triggers refreshStats it will fetch real stats again.
  };

  // --- RENDERS ---

  if (isReflecting) {
    const mins = Math.floor(reflectTimer / 60);
    const secs = reflectTimer % 60;
    return (
      <View style={[styles.page, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#111827', padding: 32 }]}>
        <Image source={PET_IMAGES[companionType]['begging']} style={styles.petImageLarge} resizeMode="contain" />
        <Text style={styles.recoveryTitle}>Time to Reflect</Text>
        <Text style={styles.recoverySubtitle}>
          {companionName} is begging for you to put the phone down! Wait 5 minutes to prove you can stay offline, or {companionName} will wither!
        </Text>
        
        <Text style={styles.timerText}>
          {mins}:{secs < 10 ? '0' : ''}{secs}
        </Text>

        <Animated.Text style={[styles.questionText, { opacity: fadeAnim }]}>"{displayedQuestion}"</Animated.Text>
      </View>
    );
  }

  if (showRevivedNotice) {
    return (
      <View style={[styles.page, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#fef3c7', padding: 32 }]}>
        <Animated.View style={{ transform: [{ translateY: revivedFloatAnim }] }}>
          <Image source={PET_IMAGES[companionType]['happy']} style={styles.petImageLarge} resizeMode="contain" />
        </Animated.View>
        <Text style={[styles.recoveryTitle, { color: '#92400e' }]}>{companionName} is Revived!</Text>
        <Text style={[styles.recoverySubtitle, { color: '#b45309' }]}>
          "Please take care of me better next time!"
        </Text>

        <TouchableOpacity style={[styles.recoverBtn, { backgroundColor: '#f59e0b', paddingHorizontal: 32, marginTop: 40 }]} onPress={finishRevival}>
          <Text style={styles.recoverBtnText}>I WILL!</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Normal Dashboard
  const size = 240;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percent = Math.min(usedMinutes / dailyLimit, 1);
  const strokeDashoffset = circumference - percent * circumference;
  
  const ringColor = COLOR_MAP[petState];

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.helloText}>Hello, user</Text>
          <Text style={styles.nameText}>{companionName}</Text>
        </View>
        <TouchableOpacity style={styles.settingsBtn}>
          <Text style={{fontSize: 20}}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Pet Avatar */}
      <View style={styles.avatarContainer}>
        <View style={styles.circleContainer}>
          <Svg width={size} height={size}>
            <Circle stroke="#f3f4f6" cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} fill="none" />
            <Circle 
              stroke={ringColor} 
              cx={size / 2} cy={size / 2} r={radius} 
              strokeWidth={strokeWidth} 
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="none" 
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          </Svg>
          
          <Animated.View style={[styles.centerImageWrapper, { transform: [{ translateY: dashboardFloatAnim }] }]}>
            <Image 
              source={PET_IMAGES[companionType][petState]} 
              style={styles.petImage} 
              resizeMode="contain" 
            />
            <View style={styles.petShadow} />
          </Animated.View>
        </View>
      </View>

      {/* Usage Card */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>TODAY'S USAGE</Text>
        <Text style={styles.cardValue}>{usedMinutes}m</Text>
        <Text style={styles.cardSubtext}>of {dailyLimit}m limit</Text>
      </View>

      {/* App Breakdown */}
      <View style={styles.breakdownContainer}>
        <Text style={styles.breakdownTitle}>App Breakdown</Text>
        <View style={styles.breakdownCard}>
          <View style={styles.breakdownRow}>
            <Text style={styles.appName}>Danger Apps</Text>
            <Text style={styles.appUsage}>{usedMinutes}m / {dailyLimit}m</Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${(Math.min(usedMinutes / dailyLimit, 1) * 100).toFixed(0)}%`, backgroundColor: '#ef4444' }]} />
          </View>
        </View>
      </View>

      {/* Recover Button */}
      {(petState === 'begging' || petState === 'withered') && (
        <TouchableOpacity style={styles.recoverBtn} onPress={startReflection} activeOpacity={0.8}>
          <Text style={styles.recoverBtnText}>Recover Companion</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  pageContent: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 20,
    marginBottom: 40,
  },
  helloText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  nameText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827',
  },
  settingsBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  circleContainer: { 
    width: 240, 
    height: 240, 
    justifyContent: 'center', 
    alignItems: 'center'
  },
  centerImageWrapper: {
    position: 'absolute',
    alignItems: 'center',
  },
  petImage: {
    width: 140,
    height: 140,
    marginBottom: 10,
  },
  petShadow: {
    width: 80,
    height: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 50,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 30,
    borderWidth: Platform.OS === 'web' ? 1 : 0,
    borderColor: '#f3f4f6',
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6b7280',
    letterSpacing: 2,
    marginBottom: 12,
  },
  cardValue: {
    fontSize: 56,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 4,
  },
  cardSubtext: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
  },
  breakdownContainer: {
    flex: 1,
  },
  breakdownTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  breakdownCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    borderWidth: Platform.OS === 'web' ? 1 : 0,
    borderColor: '#f3f4f6',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  appName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  appUsage: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 3,
  },
  progressBarFill: {
    height: 6,
    borderRadius: 3,
  },
  recoverBtn: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20
  },
  recoverBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  
  // Recovery Mode Styles
  petImageLarge: {
    width: 200,
    height: 200,
    marginBottom: 40,
  },
  recoveryTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  recoverySubtitle: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  timerText: {
    fontSize: 64,
    fontWeight: '200',
    color: '#fff',
    marginBottom: 24,
  },
  questionText: {
    fontSize: 18,
    color: '#9ca3af',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 26,
    paddingHorizontal: 20,
  }
});
