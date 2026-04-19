import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FontAwesome from '@expo/vector-icons/FontAwesome';

interface Contact {
  id: string;
  name: string;
  number: string;
}

export default function ContactsScreen() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const storedContacts = await AsyncStorage.getItem('@emergency_contacts');
      if (storedContacts) {
        setContacts(JSON.parse(storedContacts));
      }
    } catch (e) {
      console.error('Error loading contacts:', e);
    }
  };

  const saveContacts = async (newContacts: Contact[]) => {
    try {
      await AsyncStorage.setItem('@emergency_contacts', JSON.stringify(newContacts));
      setContacts(newContacts);
    } catch (e) {
      console.error('Error saving contacts:', e);
    }
  };

  const addContact = () => {
    if (!name.trim() || !number.trim()) {
      Alert.alert('Error', 'Please enter both name and number.');
      return;
    }
    
    // Only digits, +, spaces for number check (basic)
    if (!/^[0-9+\s]+$/.test(number)) {
      Alert.alert('Error', 'Please enter a valid phone number.');
      return;
    }

    const newContact: Contact = {
      id: Date.now().toString(),
      name: name.trim(),
      number: number.trim(),
    };
    
    const newContactsList = [...contacts, newContact];
    saveContacts(newContactsList);
    setName('');
    setNumber('');
  };

  const deleteContact = (id: string) => {
    Alert.alert(
      'Delete Contact',
      'Are you sure you want to remove this contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            const newContactsList = contacts.filter(c => c.id !== id);
            saveContacts(newContactsList);
          }
        }
      ]
    );
  };

  const renderContactItem = ({ item, index }: { item: Contact, index: number }) => (
    <View style={styles.contactCard}>
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>
          {item.name} {index === 0 && <Text style={styles.badge}>(Primary)</Text>}
        </Text>
        <Text style={styles.contactNumber}>{item.number}</Text>
      </View>
      <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteContact(item.id)}>
        <FontAwesome name="trash" size={24} color="#ff3b30" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Emergency Contacts</Text>
      
      <View style={styles.inputCard}>
        <Text style={styles.cardTitle}>Add New Contact</Text>
        <TextInput 
          style={styles.input}
          placeholder="Contact Name"
          value={name}
          onChangeText={setName}
        />
        <TextInput 
          style={styles.input}
          placeholder="Phone Number"
          value={number}
          onChangeText={setNumber}
          keyboardType="phone-pad"
        />
        <TouchableOpacity style={styles.addBtn} onPress={addContact}>
          <Text style={styles.addBtnText}>Add Contact</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.listTitle}>Saved Contacts ({contacts.length})</Text>

      {contacts.length === 0 ? (
        <View style={styles.emptyState}>
          <FontAwesome name="user-times" size={48} color="#ccc" />
          <Text style={styles.emptyStateText}>No contacts added yet.</Text>
          <Text style={styles.emptyStateSub}>Add trusted contacts who can help you in emergency situations.</Text>
        </View>
      ) : (
        <FlatList 
          data={contacts}
          keyExtractor={item => item.id}
          renderItem={renderContactItem}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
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
  inputCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  addBtn: {
    backgroundColor: '#e91e63',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  addBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  listContainer: {
    paddingBottom: 20,
  },
  contactCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  badge: {
    fontSize: 12,
    color: '#e91e63',
    fontWeight: 'normal',
  },
  contactNumber: {
    fontSize: 16,
    color: '#666',
  },
  deleteBtn: {
    padding: 10,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
    fontWeight: '600',
  },
  emptyStateSub: {
    color: '#aaa',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 30,
  }
});
