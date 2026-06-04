import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, ScrollView } from 'react-native';

const COMPANIONS = ['axolotl', 'cat', 'crab', 'dog', 'octopus', 'penguin'];

// Using require to load local processed images statically
const images = {
  axolotl: require('../../assets/images/axolotl_happy.png'),
  cat: require('../../assets/images/cat_happy.png'),
  crab: require('../../assets/images/crab_happy.png'),
  dog: require('../../assets/images/dog_happy.png'),
  octopus: require('../../assets/images/octopus_happy.png'),
  penguin: require('../../assets/images/penguin_happy.png'),
};

export default function OnboardingScreen({ onComplete }) {
  const [selected, setSelected] = useState('cat');
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('60');

  const handleNext = () => {
    if (name.trim() === '') return alert('Please name your companion!');
    const limitNum = parseInt(limit, 10);
    if (isNaN(limitNum) || limitNum <= 0) return alert('Enter a valid minute limit.');
    
    onComplete({ companionType: selected, companionName: name.trim(), dailyLimit: limitNum });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Welcome to Sprout</Text>
      <Text style={styles.subtitle}>Choose your companion. They will thrive or wither based on your screen time.</Text>
      
      <View style={styles.grid}>
        {COMPANIONS.map(pet => (
          <TouchableOpacity 
            key={pet} 
            style={[styles.card, selected === pet && styles.selectedCard]}
            onPress={() => setSelected(pet)}
            activeOpacity={0.7}
          >
            <Image source={images[pet]} style={styles.petImage} resizeMode="contain" />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Name your Companion</Text>
        <TextInput 
          style={styles.input} 
          placeholder="e.g., Barnaby" 
          placeholderTextColor="#475569"
          value={name} 
          onChangeText={setName} 
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Daily Target Limit (Minutes)</Text>
        <TextInput 
          style={styles.input} 
          keyboardType="numeric" 
          placeholder="60"
          placeholderTextColor="#475569"
          value={limit} 
          onChangeText={setLimit} 
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleNext} activeOpacity={0.8}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flexGrow: 1, 
    padding: 24, 
    justifyContent: 'center' 
  },
  title: { 
    fontSize: 34, 
    fontWeight: '900', 
    color: '#f8fafc', 
    marginBottom: 12, 
    textAlign: 'center',
    letterSpacing: -1,
  },
  subtitle: { 
    fontSize: 16, 
    color: '#94a3b8', 
    marginBottom: 36, 
    textAlign: 'center', 
    lineHeight: 24 
  },
  grid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'center', 
    gap: 16, 
    marginBottom: 40 
  },
  card: { 
    width: 90, 
    height: 90, 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    borderRadius: 24, 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderWidth: 2, 
    borderColor: 'rgba(255,255,255,0.05)' 
  },
  selectedCard: { 
    borderColor: '#10b981', 
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4
  },
  petImage: { 
    width: 60, 
    height: 60 
  },
  inputGroup: { 
    marginBottom: 24 
  },
  label: { 
    color: '#cbd5e1', 
    fontSize: 15, 
    marginBottom: 10, 
    fontWeight: '600' 
  },
  input: { 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 16, 
    padding: 18, 
    color: '#fff', 
    fontSize: 18, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)' 
  },
  button: { 
    backgroundColor: '#10b981', 
    padding: 20, 
    borderRadius: 16, 
    alignItems: 'center', 
    marginTop: 16, 
    shadowColor: '#10b981', 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.4, 
    shadowRadius: 12, 
    elevation: 8 
  },
  buttonText: { 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: '800' 
  }
});
