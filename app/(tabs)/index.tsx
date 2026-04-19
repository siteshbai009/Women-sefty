import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, Animated, Vibration } from 'react-native';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { useAudioPlayer } from 'expo-audio';
import * as Linking from 'expo-linking';
import { Accelerometer } from 'expo-sensors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FontAwesome from '@expo/vector-icons/FontAwesome';

// Threshold for shake detection
const THRESHOLD = 3.5;

interface Contact {
  id: string;
  name: string;
  number: string;
}

export default function HomeScreen() {
  const [isSosActive, setIsSosActive] = useState(false);
  const [isSirenPlaying, setIsSirenPlaying] = useState(false);
  const [shakeDetectorActive, setShakeDetectorActive] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const player = useAudioPlayer('https://raw.githubusercontent.com/freeCodeCamp/cdn/master/build/testable-projects-fcc/audio/BeepSound.wav');
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const countdownInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (player) {
      player.loop = true;
    }
  }, [player]);

  useEffect(() => {
    let checkInterval: ReturnType<typeof setInterval>;
    
    if (isSirenPlaying && player) {
      player.play();
      // Safety check to ensure it keeps looping
      checkInterval = setInterval(() => {
        if (isSirenPlaying && player && !player.playing) {
          player.play();
        }
      }, 1000);
    } else if (player) {
      player.pause();
    }

    return () => {
      if (checkInterval) clearInterval(checkInterval);
    };
  }, [isSirenPlaying, player]);

  useEffect(() => {
    // Pulse animation for panic button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      ])
    ).start();

    // Setup Accelerometer
    Accelerometer.setUpdateInterval(400); // 400ms interval
    
    // Request permissions on mount to be ready
    (async () => {
      await Location.requestForegroundPermissionsAsync();
    })();

    const subscription = Accelerometer.addListener(accelerometerData => {
      if (!shakeDetectorActive) return;
      
      const { x, y, z } = accelerometerData;
      // Calculate total acceleration
      const totalAcceleration = Math.sqrt(x * x + y * y + z * z);
      
      if (totalAcceleration > THRESHOLD) {
        handlePanic();
      }
    });

    return () => {
      subscription.remove();
      // expo-audio cleans up player using the hook automatically
    };
  }, [shakeDetectorActive]);

  const loadContacts = async () => {
    try {
      const storedContacts = await AsyncStorage.getItem('@emergency_contacts');
      if (storedContacts) {
        return JSON.parse(storedContacts) as Contact[];
      }
    } catch (e) {
      console.error('Error loading contacts', e);
    }
    return [];
  };

  const handlePanic = async () => {
    setIsSosActive(true);
    setIsSirenPlaying(true);
    Vibration.vibrate([0, 500, 200, 500]); // SOS pattern
    // 1. Play Beep/Siren logic now handled by useEffect logic state
    
    // 2. Fetch Location
    let locationMsg = "Unable to fetch location.";
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const isLocationEnabled = await Location.hasServicesEnabledAsync();
        if (isLocationEnabled) {
          // Get last known position first (fast) then try current (accurate)
          let location = await Location.getLastKnownPositionAsync({});
          if (!location) {
            location = await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            });
          }
          if (location) {
            locationMsg = `https://www.google.com/maps/search/?api=1&query=${location.coords.latitude},${location.coords.longitude}`;
          }
        }
      }
    } catch (err) {
      console.error("Location fetching error", err);
    }

    // 3. Get Contacts list
    const contacts = await loadContacts();
    
    if (contacts.length === 0) {
      Alert.alert(
        "No Contacts Found",
        "Please add emergency contacts in the 'Contacts' tab first to send SOS."
      );
      return;
    }

    const numbers = contacts.map(c => c.number);
    const primaryNumber = contacts[0].number;
    
    // 4. Send SMS
    const isSmsAvailable = await SMS.isAvailableAsync();
    if (isSmsAvailable) {
      await SMS.sendSMSAsync(
        numbers,
        `EMERGENCY: I am in trouble! My location: ${locationMsg}`
      ).catch(err => console.log('SMS Error:', err));
    } else {
      Alert.alert("SMS Unavailable", "Your device does not support SMS.");
    }
    
    // 5. Place Call to Primary Contact
    if (Platform.OS !== 'web') {
      // Small timeout to allow SMS screen to appear or process
      setTimeout(() => {
        Linking.openURL(`tel:${primaryNumber}`);
      }, 1500);
    }
  };

  const toggleSiren = async (forcePlay?: boolean) => {
    if (isSirenPlaying && !forcePlay) {
      setIsSirenPlaying(false);
    } else {
      setIsSirenPlaying(true);
    }
  };

  const startCountdown = () => {
    if (isSosActive) return;
    
    let count = 3;
    setCountdown(count);
    Vibration.vibrate(50); // Small feedback
    
    countdownInterval.current = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        Vibration.vibrate(50);
      } else {
        if (countdownInterval.current) {
          clearInterval(countdownInterval.current);
          countdownInterval.current = null;
        }
        setCountdown(null);
        handlePanic();
      }
    }, 1000);
  };

  const cancelCountdown = () => {
    if (countdownInterval.current) {
      clearInterval(countdownInterval.current);
      countdownInterval.current = null;
    }
    setCountdown(null);
  };

  const stopSos = () => {
    setIsSosActive(false);
    setIsSirenPlaying(false);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.greeting, isSosActive && styles.textDanger]}>
        {isSosActive ? "SOS ACTIVATED!" : "Are you safe?"}
      </Text>
      <Text style={styles.subtext}>
        {isSosActive 
          ? "Monitoring active. Tap STOP to turn off the beep." 
          : "HOLD SOS for 3 seconds to trigger emergency alerts."}
      </Text>
      
      <View style={styles.centerBox}>
        {/* @ts-ignore - React 19 / RN typings mismatch for Animated.View */}
        <Animated.View style={[styles.panicRing, isSosActive && styles.panicRingActive, { transform: [{ scale: pulseAnim }] }]}>
          <TouchableOpacity 
            style={[styles.panicButton, isSosActive && styles.panicButtonStop, countdown !== null && styles.panicButtonHolding]} 
            activeOpacity={0.8}
            onPressIn={startCountdown}
            onPressOut={cancelCountdown}
            onPress={() => {
              if (isSosActive) stopSos();
            }}
          >
            <Text style={styles.panicText}>
              {isSosActive ? "STOP" : (countdown !== null ? countdown : "SOS")}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      <View style={styles.controlsContainer}>
        <TouchableOpacity 
          style={[styles.controlBtn, isSirenPlaying && styles.controlBtnActiveSiren]} 
          onPress={() => toggleSiren()}
        >
          <FontAwesome name="bullhorn" size={32} color={isSirenPlaying ? "#fff" : "#e91e63"} />
          <Text style={[styles.controlText, isSirenPlaying && styles.controlTextActive]}>
            {isSirenPlaying ? "Stop Beep" : "Sound Beep"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.controlBtn, shakeDetectorActive && styles.controlBtnActiveShake]} 
          onPress={() => setShakeDetectorActive(!shakeDetectorActive)}
        >
          <FontAwesome name="mobile-phone" size={36} color={shakeDetectorActive ? "#fff" : "#ff9800"} />
          <Text style={[styles.controlText, shakeDetectorActive && styles.controlTextActive]}>
            {shakeDetectorActive ? "Shake Detection ON" : "Shake Detection OFF"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    textAlign: 'center',
  },
  subtext: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  panicRing: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(233, 30, 99, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  panicButton: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#e91e63',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#e91e63',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    borderWidth: 4,
    borderColor: '#ffebf0',
  },
  panicText: {
    color: '#fff',
    fontSize: 48,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  textDanger: {
    color: '#d32f2f',
  },
  panicRingActive: {
    backgroundColor: 'rgba(211, 47, 47, 0.2)',
  },
  panicButtonStop: {
    backgroundColor: '#333',
    borderColor: '#666',
    shadowColor: '#000',
  },
  panicButtonHolding: {
    backgroundColor: '#ff5722',
    borderColor: '#fff',
    transform: [{ scale: 1.05 }],
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 40,
  },
  controlBtn: {
    width: '45%',
    backgroundColor: '#f5f5f5',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  controlBtnActiveSiren: {
    backgroundColor: '#e91e63',
  },
  controlBtnActiveShake: {
    backgroundColor: '#ff9800',
  },
  controlText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    textAlign: 'center',
  },
  controlTextActive: {
    color: '#fff',
  }
});
