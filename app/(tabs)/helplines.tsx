import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, ScrollView } from 'react-native';

const helplines = [
  { name: 'Women Helpline (Distress)', number: '1091', icon: '🚨' },
  { name: 'Domestic Abuse', number: '181', icon: '✋' },
  { name: 'Police', number: '100', icon: '🚓' },
  { name: 'Student/Child Helpline', number: '1098', icon: '👶' },
  { name: 'Ambulance', number: '108', icon: '🚑' },
];

export default function HelplinesScreen() {
  const handleCall = (number: string) => {
    Linking.openURL(`tel:${number}`);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Emergency Helplines</Text>
      
      <View style={styles.listContainer}>
        {helplines.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.card} 
            onPress={() => handleCall(item.number)}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.icon}>{item.icon}</Text>
              <Text style={styles.name}>{item.name}</Text>
            </View>
            <View style={styles.callButton}>
              <Text style={styles.number}>{item.number}</Text>
              <Text style={styles.callText}>Tap to Call</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e91e63',
    marginBottom: 20,
    textAlign: 'center',
    marginTop: 10,
  },
  listContainer: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 28,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flexShrink: 1,
  },
  callButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff0f5',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  number: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e91e63',
  },
  callText: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
});
