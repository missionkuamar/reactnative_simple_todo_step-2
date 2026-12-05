import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@quick_notes_items_v1';

export default function App() {
  const [noteText, setNoteText] = useState('');
  const [notes, setNotes] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. App start hone par AsyncStorage se notes load karna
  useEffect(() => {
    const loadNotes = async () => {
      try {
        const savedJson = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedJson !== null) {
          setNotes(JSON.parse(savedJson));
        }
      } catch (error) {
        console.error('Notes load karne mein error:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadNotes();
  }, []);

  // 2. Jab bhi `notes` update ho, AsyncStorage mein save karna
  useEffect(() => {
    if (!isLoaded) return;

    const saveNotes = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      } catch (error) {
        console.error('Notes save karne mein error:', error);
      }
    };

    saveNotes();
  }, [notes, isLoaded]);

  const addNote = () => {
    const trimmed = noteText.trim();
    if (!trimmed) return;

    const newNote = {
      id: Date.now().toString(),
      text: trimmed,
    };

    setNotes((prev) => [newNote, ...prev]);
    setNoteText('');
  };

  const deleteNote = (id) => {
    setNotes((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAllNotes = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setNotes([]);
    } catch (error) {
      console.error('Notes clear karne mein error:', error);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.noteText}>{item.text}</Text>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => deleteNote(item.id)}
      >
        <Text style={styles.deleteText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.loaderWrap}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loaderText}>Saved notes load ho rahe hain...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.headerRow}>
        <Text style={styles.heading}>Quick Notes</Text>
        {notes.length > 0 && (
          <TouchableOpacity onPress={clearAllNotes}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Kuch note likhein..."
          placeholderTextColor="#888"
          value={noteText}
          onChangeText={setNoteText}
          onSubmitEditing={addNote}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.addBtn} onPress={addNote}>
          <Text style={styles.addBtnText}>Save</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Koi saved note nahi hai. Naya note add karein aur app reload karke check karein!
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fb',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  loaderWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fb',
    gap: 10,
  },
  loaderText: {
    fontSize: 15,
    color: '#4b5563',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
  },
  clearAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#dc2626',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  input: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  addBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 24,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 10,
  },
  noteText: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  deleteBtn: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteText: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 13,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 40,
    fontSize: 15,
  },
});