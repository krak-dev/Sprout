import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';

const POPULAR_APPS = [
  { name: 'TikTok', id: 'com.zhiliaoapp.musically' },
  { name: 'Instagram', id: 'com.instagram.android' },
  { name: 'YouTube', id: 'com.google.android.youtube' },
  { name: 'X / Twitter', id: 'com.twitter.android' },
  { name: 'Reddit', id: 'com.reddit.frontpage' },
  { name: 'Facebook', id: 'com.facebook.katana' },
];

export default function DangerAppsChecklist({ onComplete }) {
  const [selected, setSelected] = useState(new Set());
  const [customPackage, setCustomPackage] = useState('');

  const toggleApp = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const handleFinish = () => {
    const apps = Array.from(selected);
    if (customPackage.trim() !== '') {
      apps.push(customPackage.trim());
    }
    if (apps.length === 0) return alert('Select at least one Danger App to track.');
    onComplete(apps);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Danger Apps</Text>
      <Text style={styles.subtitle}>Select the apps that drain your time. Your companion will monitor these apps to survive.</Text>
      
      <View style={styles.list}>
        {POPULAR_APPS.map(app => (
          <TouchableOpacity 
            key={app.id} 
            style={[styles.item, selected.has(app.id) && styles.selectedItem]}
            onPress={() => toggleApp(app.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, selected.has(app.id) && styles.checkedBox]}>
              {selected.has(app.id) && <View style={styles.checkMark} />}
            </View>
            <View>
              <Text style={styles.appName}>{app.name}</Text>
              <Text style={styles.appId}>{app.id}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Other App (Package Name)</Text>
        <TextInput 
          style={styles.input} 
          placeholder="e.g., com.example.app" 
          placeholderTextColor="#475569"
          value={customPackage} 
          onChangeText={setCustomPackage} 
          autoCapitalize="none"
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleFinish} activeOpacity={0.8}>
        <Text style={styles.buttonText}>Complete Setup</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 34, fontWeight: '900', color: '#f8fafc', marginBottom: 12 },
  subtitle: { fontSize: 16, color: '#94a3b8', marginBottom: 36, lineHeight: 24 },
  list: { marginBottom: 32 },
  item: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    padding: 16, 
    borderRadius: 16, 
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  selectedItem: { 
    backgroundColor: 'rgba(239, 68, 68, 0.1)', 
    borderColor: '#ef4444' 
  },
  checkbox: { 
    width: 24, height: 24, 
    borderRadius: 6, 
    borderWidth: 2, 
    borderColor: '#64748b', 
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkedBox: { borderColor: '#ef4444', backgroundColor: '#ef4444' },
  checkMark: { width: 10, height: 10, backgroundColor: '#fff', borderRadius: 2 },
  appName: { color: '#f8fafc', fontSize: 18, fontWeight: 'bold' },
  appId: { color: '#64748b', fontSize: 12, marginTop: 4 },
  inputGroup: { marginBottom: 32 },
  label: { color: '#cbd5e1', fontSize: 15, marginBottom: 10, fontWeight: '600' },
  input: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 18, color: '#fff', fontSize: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  button: { backgroundColor: '#10b981', padding: 20, borderRadius: 16, alignItems: 'center', shadowColor: '#10b981', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '800' }
});
