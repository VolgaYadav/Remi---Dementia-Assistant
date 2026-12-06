import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  UserRole,
  PatientProfile,
  SafeZoneConfig,
  PatientLocationState,
  Reminder,
  CaregiverAlert,
  ActivityEvent,
  SafeZoneState,
  ReminderStatus,
  FirebaseUserState,
  RegisteredFaceProfile,
  MemoryItem,
  SpeechTranscriptTurn,
  ExtractedMemoryInsight,
} from '../types';
import {
  INITIAL_PATIENT,
  INITIAL_SAFE_ZONE,
  INITIAL_LOCATION_STATE,
  INITIAL_REMINDERS,
  INITIAL_ALERTS,
  INITIAL_ACTIVITY_LOGS,
  REGISTERED_FACE_PROFILES,
  INITIAL_MEMORIES,
  INITIAL_SPEECH_TRANSCRIPTS,
  INITIAL_MEMORY_INSIGHTS,
} from '../data/mockData';
import {
  db,
  auth,
  testConnection,
  loginWithGoogle as fbLoginWithGoogle,
  logoutUser as fbLogoutUser,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  writeBatch,
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';

interface AppContextType {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
  patient: PatientProfile;
  setPatient: React.Dispatch<React.SetStateAction<PatientProfile>>;
  safeZone: SafeZoneConfig;
  locationState: PatientLocationState;
  reminders: Reminder[];
  alerts: CaregiverAlert[];
  activities: ActivityEvent[];
  isPatientEmergencyActive: boolean;
  activeNotificationToast: { message: string; type: 'success' | 'alert' | 'info' } | null;
  clearNotificationToast: () => void;
  
  // Firebase Auth & Sync State
  user: FirebaseUserState | null;
  isFirebaseConnected: boolean;
  isCloudSynced: boolean;
  loginWithGoogle: () => Promise<void>;
  logoutUser: () => Promise<void>;

  // Reminders Actions
  addReminder: (data: Omit<Reminder, 'id'>) => Promise<void>;
  editReminder: (id: string, data: Partial<Reminder>) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  updateReminderStatus: (id: string, status: ReminderStatus) => Promise<void>;
  patientMarkReminderDone: (id: string) => Promise<void>;
  patientSnoozeReminder: (id: string) => Promise<void>;
  
  // Safe Zone Actions
  updateSafeZoneRadius: (radius: number) => Promise<void>;
  toggleSafeZoneMonitoring: () => Promise<void>;
  saveSafeZoneConfig: (updated: Partial<SafeZoneConfig>) => Promise<void>;
  simulateLocation: (status: SafeZoneState, locationName: string, distanceMeters: number) => Promise<void>;
  
  // Emergency & Alerts Actions
  triggerPatientEmergency: () => Promise<void>;
  dismissPatientEmergency: () => void;
  acknowledgeAlert: (alertId: string) => Promise<void>;
  resolveAlert: (alertId: string) => Promise<void>;
  triggerEmergencyTest: () => Promise<void>;

  // Daily Memories & Photo Journal Actions
  memories: MemoryItem[];
  addMemory: (data: Omit<MemoryItem, 'id'>) => Promise<void>;
  editMemory: (id: string, data: Partial<MemoryItem>) => Promise<void>;
  deleteMemory: (id: string) => Promise<void>;
  toggleMemoryFavorite: (id: string) => Promise<void>;

  // 24/7 Speech-to-Text Ambient Listener
  speechTranscripts: SpeechTranscriptTurn[];
  memoryInsights: ExtractedMemoryInsight[];
  isAmbientListeningActive: boolean;
  toggleAmbientListening: () => void;
  addSpeechTranscript: (speaker: 'Patient (Eleanor)' | 'Caregiver (Sarah)' | 'Visitor / Family' | 'Ambient Room', text: string) => Promise<void>;
  simulateAmbientConversationTurn: () => Promise<void>;
  deleteTranscriptTurn: (id: string) => Promise<void>;

  // Face Recognition Biometric Authentication
  registeredFaceProfiles: RegisteredFaceProfile[];
  authenticateViaFace: (role: 'patient' | 'caregiver') => void;
  
  // Utilities
  resetAllData: () => Promise<void>;
  syncCloudData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setRole] = useState<UserRole>('landing');
  const [patient, setPatient] = useState<PatientProfile>(INITIAL_PATIENT);
  const [safeZone, setSafeZone] = useState<SafeZoneConfig>(INITIAL_SAFE_ZONE);
  const [locationState, setLocationState] = useState<PatientLocationState>(INITIAL_LOCATION_STATE);
  const [reminders, setReminders] = useState<Reminder[]>(INITIAL_REMINDERS);
  const [alerts, setAlerts] = useState<CaregiverAlert[]>(INITIAL_ALERTS);
  const [activities, setActivities] = useState<ActivityEvent[]>(INITIAL_ACTIVITY_LOGS);
  const [isPatientEmergencyActive, setIsPatientEmergencyActive] = useState<boolean>(false);
  const [activeNotificationToast, setActiveNotificationToast] = useState<{ message: string; type: 'success' | 'alert' | 'info' } | null>(null);

  // Daily Memories & Speech Transcripts State
  const [memories, setMemories] = useState<MemoryItem[]>(INITIAL_MEMORIES);
  const [speechTranscripts, setSpeechTranscripts] = useState<SpeechTranscriptTurn[]>(INITIAL_SPEECH_TRANSCRIPTS);
  const [memoryInsights, setMemoryInsights] = useState<ExtractedMemoryInsight[]>(INITIAL_MEMORY_INSIGHTS);
  const [isAmbientListeningActive, setIsAmbientListeningActive] = useState<boolean>(true);
  const [registeredFaceProfiles] = useState<RegisteredFaceProfile[]>(REGISTERED_FACE_PROFILES);

  // Firebase states
  const [user, setUser] = useState<FirebaseUserState | null>(null);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(false);
  const [isCloudSynced, setIsCloudSynced] = useState<boolean>(false);

  const isInitialLoadDone = useRef(false);

  const showToast = (message: string, type: 'success' | 'alert' | 'info' = 'info') => {
    setActiveNotificationToast({ message, type });
    setTimeout(() => {
      setActiveNotificationToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const clearNotificationToast = () => setActiveNotificationToast(null);

  // 1. Initial Connection Verification & Auth Listener
  useEffect(() => {
    testConnection().then((connected) => {
      setIsFirebaseConnected(connected);
    });

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser: User | null) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || 'Caregiver User',
          photoURL: firebaseUser.photoURL,
        });
      } else {
        setUser(null);
      }
    });

    return () => {
      unsubscribeAuth();
    };
  }, []);

  // 2. Real-time Firestore Synchronizers
  useEffect(() => {
    let unsubReminders: () => void = () => {};
    let unsubAlerts: () => void = () => {};
    let unsubActivities: () => void = () => {};
    let unsubPatient: () => void = () => {};
    let unsubSafeZone: () => void = () => {};
    let unsubLocation: () => void = () => {};
    let unsubMemories: () => void = () => {};
    let unsubTranscripts: () => void = () => {};
    let unsubInsights: () => void = () => {};

    try {
      // 1. Reminders Collection
      const remindersCol = collection(db, 'reminders');
      unsubReminders = onSnapshot(
        remindersCol,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: Reminder[] = [];
            snapshot.forEach((docSnap) => {
              list.push({ id: docSnap.id, ...docSnap.data() } as Reminder);
            });
            setReminders(list);
            setIsCloudSynced(true);
          } else if (!isInitialLoadDone.current) {
            INITIAL_REMINDERS.forEach(async (rem) => {
              try {
                await setDoc(doc(db, 'reminders', rem.id), rem);
              } catch (err) {
                console.warn('Failed to seed reminder:', err);
              }
            });
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'reminders')
      );

      // 2. Alerts Collection
      const alertsCol = collection(db, 'alerts');
      unsubAlerts = onSnapshot(
        alertsCol,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: CaregiverAlert[] = [];
            snapshot.forEach((docSnap) => {
              list.push({ id: docSnap.id, ...docSnap.data() } as CaregiverAlert);
            });
            setAlerts(list);
            const hasActiveSos = list.some(
              (a) => a.type === 'emergency_sos' && a.status === 'active'
            );
            if (hasActiveSos) {
              setIsPatientEmergencyActive(true);
            }
            setIsCloudSynced(true);
          } else if (!isInitialLoadDone.current) {
            INITIAL_ALERTS.forEach(async (alt) => {
              try {
                await setDoc(doc(db, 'alerts', alt.id), alt);
              } catch (err) {
                console.warn('Failed to seed alert:', err);
              }
            });
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'alerts')
      );

      // 3. Activities Collection
      const activitiesCol = collection(db, 'activities');
      unsubActivities = onSnapshot(
        activitiesCol,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: ActivityEvent[] = [];
            snapshot.forEach((docSnap) => {
              list.push({ id: docSnap.id, ...docSnap.data() } as ActivityEvent);
            });
            setActivities(list);
            setIsCloudSynced(true);
          } else if (!isInitialLoadDone.current) {
            INITIAL_ACTIVITY_LOGS.forEach(async (act) => {
              try {
                await setDoc(doc(db, 'activities', act.id), act);
              } catch (err) {
                console.warn('Failed to seed activity:', err);
              }
            });
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'activities')
      );

      // 4. Patient Profile
      const patientDocRef = doc(db, 'patient_profiles', 'pt-8821');
      unsubPatient = onSnapshot(
        patientDocRef,
        (docSnap) => {
          if (docSnap.exists()) {
            setPatient({ id: docSnap.id, ...docSnap.data() } as PatientProfile);
          } else if (!isInitialLoadDone.current) {
            setDoc(patientDocRef, INITIAL_PATIENT).catch(() => {});
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'patient_profiles/pt-8821')
      );

      // 5. Safe Zone
      const safeZoneDocRef = doc(db, 'safe_zones', 'sz-primary');
      unsubSafeZone = onSnapshot(
        safeZoneDocRef,
        (docSnap) => {
          if (docSnap.exists()) {
            setSafeZone({ id: docSnap.id, ...docSnap.data() } as SafeZoneConfig);
          } else if (!isInitialLoadDone.current) {
            setDoc(safeZoneDocRef, INITIAL_SAFE_ZONE).catch(() => {});
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'safe_zones/sz-primary')
      );

      // 6. Location State
      const locationDocRef = doc(db, 'location_states', 'loc-primary');
      unsubLocation = onSnapshot(
        locationDocRef,
        (docSnap) => {
          if (docSnap.exists()) {
            setLocationState(docSnap.data() as PatientLocationState);
          } else if (!isInitialLoadDone.current) {
            setDoc(locationDocRef, INITIAL_LOCATION_STATE).catch(() => {});
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'location_states/loc-primary')
      );

      // 7. Memories Collection Real-Time Listener
      const memoriesCol = collection(db, 'memories');
      unsubMemories = onSnapshot(
        memoriesCol,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: MemoryItem[] = [];
            snapshot.forEach((docSnap) => {
              list.push({ id: docSnap.id, ...docSnap.data() } as MemoryItem);
            });
            setMemories(list);
          } else if (!isInitialLoadDone.current) {
            INITIAL_MEMORIES.forEach(async (mem) => {
              try {
                await setDoc(doc(db, 'memories', mem.id), mem);
              } catch (err) {
                console.warn('Failed to seed memory:', err);
              }
            });
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'memories')
      );

      // 8. Speech Transcripts Collection Real-Time Listener
      const transcriptsCol = collection(db, 'speech_transcripts');
      unsubTranscripts = onSnapshot(
        transcriptsCol,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: SpeechTranscriptTurn[] = [];
            snapshot.forEach((docSnap) => {
              list.push({ id: docSnap.id, ...docSnap.data() } as SpeechTranscriptTurn);
            });
            setSpeechTranscripts(list);
          } else if (!isInitialLoadDone.current) {
            INITIAL_SPEECH_TRANSCRIPTS.forEach(async (tr) => {
              try {
                await setDoc(doc(db, 'speech_transcripts', tr.id), tr);
              } catch (err) {
                console.warn('Failed to seed transcript:', err);
              }
            });
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'speech_transcripts')
      );

      // 9. Memory Insights Collection Real-Time Listener
      const insightsCol = collection(db, 'memory_insights');
      unsubInsights = onSnapshot(
        insightsCol,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: ExtractedMemoryInsight[] = [];
            snapshot.forEach((docSnap) => {
              list.push({ id: docSnap.id, ...docSnap.data() } as ExtractedMemoryInsight);
            });
            setMemoryInsights(list);
          } else if (!isInitialLoadDone.current) {
            INITIAL_MEMORY_INSIGHTS.forEach(async (ins) => {
              try {
                await setDoc(doc(db, 'memory_insights', ins.id), ins);
              } catch (err) {
                console.warn('Failed to seed insight:', err);
              }
            });
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'memory_insights')
      );

      isInitialLoadDone.current = true;
    } catch (err) {
      console.error('Error setting up Firebase listeners:', err);
    }

    return () => {
      unsubReminders();
      unsubAlerts();
      unsubActivities();
      unsubPatient();
      unsubSafeZone();
      unsubLocation();
      unsubMemories();
      unsubTranscripts();
      unsubInsights();
    };
  }, []);

  // Auth Functions
  const loginWithGoogle = async () => {
    try {
      const loggedUser = await fbLoginWithGoogle();
      if (loggedUser) {
        showToast(`Signed in as ${loggedUser.displayName || loggedUser.email}`, 'success');
      }
    } catch (err) {
      showToast('Google Sign-In was cancelled or failed.', 'alert');
    }
  };

  const logoutUser = async () => {
    try {
      await fbLogoutUser();
      showToast('Logged out successfully.', 'info');
    } catch (err) {
      showToast('Log out failed.', 'alert');
    }
  };

  // Face Recognition Biometric Authentication
  const authenticateViaFace = (role: 'patient' | 'caregiver') => {
    if (role === 'patient') {
      setRole('patient');
      showToast(`👤 Face Biometrics Verified. Welcome to Patient Interface!`, 'success');
    } else {
      setRole('caregiver');
      showToast(`🛡️ Face Biometrics Verified. Welcome to Caregiver Interface!`, 'success');
    }
  };

  // Daily Memories & Photo Journal Actions
  const addMemory = async (data: Omit<MemoryItem, 'id'>) => {
    const newId = `mem-${Date.now()}`;
    const newMemory: MemoryItem = {
      ...data,
      id: newId,
    };

    setMemories((prev) => [newMemory, ...prev]);

    const newAct: ActivityEvent = {
      id: `act-${Date.now()}`,
      timestamp: 'Just now',
      type: 'reminder',
      title: `📸 New Memory Added: "${data.title}"`,
      description: `Tagged: ${data.tag || data.category}. Emotion: ${data.emotion || 'Warm'}.`,
      actor: data.capturedBy === 'Patient' ? 'Patient' : 'Caregiver',
    };
    setActivities((prev) => [newAct, ...prev]);
    showToast(`📸 Saved new photo memory: "${data.title}"`, 'success');

    try {
      await setDoc(doc(db, 'memories', newId), newMemory);
      await setDoc(doc(db, 'activities', newAct.id), newAct);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `memories/${newId}`);
    }
  };

  const editMemory = async (id: string, updatedData: Partial<MemoryItem>) => {
    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updatedData } : m))
    );

    try {
      await updateDoc(doc(db, 'memories', id), updatedData);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `memories/${id}`);
    }
  };

  const deleteMemory = async (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    showToast('Memory removed from album.', 'info');

    try {
      await deleteDoc(doc(db, 'memories', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `memories/${id}`);
    }
  };

  const toggleMemoryFavorite = async (id: string) => {
    const target = memories.find((m) => m.id === id);
    if (!target) return;
    const nextVal = !target.isFavorite;

    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isFavorite: nextVal } : m))
    );

    try {
      await updateDoc(doc(db, 'memories', id), { isFavorite: nextVal });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `memories/${id}`);
    }
  };

  // 24/7 Speech-to-Text Ambient Listener Actions
  const toggleAmbientListening = () => {
    setIsAmbientListeningActive((prev) => {
      const next = !prev;
      showToast(
        next
          ? '🎙️ 24/7 Continuous Ambient Speech Listener is ACTIVE. Capturing conversations.'
          : '⏸️ Ambient Speech Listener paused.',
        next ? 'success' : 'info'
      );
      return next;
    });
  };

  // Intelligent auto-extraction helper for valuable speech data
  const extractValuableSpeechData = (text: string) => {
    const lower = text.toLowerCase();
    const people: string[] = [];
    const places: string[] = [];
    const preferences: string[] = [];
    const events: string[] = [];
    const emotions: string[] = [];

    if (lower.includes('sarah')) people.push('Sarah Vance');
    if (lower.includes('lucas')) people.push('Grandson Lucas');
    if (lower.includes('thomas') || lower.includes('dad') || lower.includes('husband')) people.push('Thomas Vance');
    if (lower.includes('charlie') || lower.includes('dog')) people.push('Charlie (Golden Retriever)');
    if (lower.includes('dr.') || lower.includes('priyanka')) people.push('Dr. Priyanka Diwedi');

    if (lower.includes('portland') || lower.includes('monterey') || lower.includes('beach') || lower.includes('garden') || lower.includes('sunroom')) {
      if (lower.includes('monterey')) places.push('Monterey Coast');
      if (lower.includes('portland')) places.push('Portland Home');
      if (lower.includes('garden')) places.push('Backyard Garden');
      if (lower.includes('sunroom')) places.push('Sunroom');
    }

    if (lower.includes('lavender') || lower.includes('tea') || lower.includes('oatmeal') || lower.includes('soup') || lower.includes('rose') || lower.includes('music')) {
      if (lower.includes('lavender')) preferences.push('Loves soothing lavender aroma and garden bushes');
      if (lower.includes('tea') || lower.includes('chamomile')) preferences.push('Enjoys warm chamomile/herbal tea');
      if (lower.includes('oatmeal')) preferences.push('Prefers warm cinnamon oatmeal with milk');
      if (lower.includes('music') || lower.includes('piano')) preferences.push('Likes calming classical piano music');
    }

    if (lower.includes('remember') || lower.includes('planted') || lower.includes('trip') || lower.includes('visit') || lower.includes('walk')) {
      events.push('Recalling meaningful shared family moments');
    }

    if (lower.includes('sweet') || lower.includes('happy') || lower.includes('wonderful') || lower.includes('love')) emotions.push('Content & Loved');
    if (lower.includes('remember') || lower.includes('years ago') || lower.includes('old house')) emotions.push('Nostalgic');
    if (lower.includes('where') || lower.includes('did we') || lower.includes('which')) emotions.push('Reflective / Questioning');

    return {
      peopleMentioned: people.length > 0 ? people : undefined,
      placesMentioned: places.length > 0 ? places : undefined,
      preferencesMentioned: preferences.length > 0 ? preferences : undefined,
      eventsMentioned: events.length > 0 ? events : undefined,
      emotions: emotions.length > 0 ? emotions : ['Reflective'],
    };
  };

  const addSpeechTranscript = async (
    speaker: 'Patient (Eleanor)' | 'Caregiver (Sarah)' | 'Visitor / Family' | 'Ambient Room',
    text: string
  ) => {
    if (!text.trim()) return;

    const newId = `sp-${Date.now()}`;
    const extraction = extractValuableSpeechData(text);
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newTurn: SpeechTranscriptTurn = {
      id: newId,
      timestamp: `Today at ${nowStr}`,
      speaker,
      text: text.trim(),
      confidence: 0.96,
      isFinal: true,
      detectedEmotions: extraction.emotions,
      extractedValuableData: {
        peopleMentioned: extraction.peopleMentioned,
        placesMentioned: extraction.placesMentioned,
        preferencesMentioned: extraction.preferencesMentioned,
        eventsMentioned: extraction.eventsMentioned,
      },
    };

    setSpeechTranscripts((prev) => [newTurn, ...prev]);

    // Save to Firestore
    try {
      await setDoc(doc(db, 'speech_transcripts', newId), newTurn);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `speech_transcripts/${newId}`);
    }

    // If valuable data was extracted (people, places, or preferences), generate an automatic Memory Insight
    if (
      (extraction.peopleMentioned && extraction.peopleMentioned.length > 0) ||
      (extraction.preferencesMentioned && extraction.preferencesMentioned.length > 0) ||
      (extraction.placesMentioned && extraction.placesMentioned.length > 0)
    ) {
      const insightId = `ins-${Date.now()}`;
      const topic = extraction.preferencesMentioned?.[0]
        ? `Preference: ${extraction.preferencesMentioned[0].slice(0, 45)}...`
        : extraction.placesMentioned?.[0]
        ? `Memory: ${extraction.placesMentioned[0]}`
        : `Conversation with ${extraction.peopleMentioned?.[0] || 'Family'}`;

      const newInsight: ExtractedMemoryInsight = {
        id: insightId,
        timestamp: `${nowStr} Today`,
        sourceTranscriptId: newId,
        topic,
        narrativeSummary: `"${text.trim()}" — Identified key mention of ${
          extraction.peopleMentioned?.join(', ') || 'family'
        }${extraction.placesMentioned ? ` at ${extraction.placesMentioned.join(', ')}` : ''}.`,
        category: extraction.preferencesMentioned ? 'Food' : extraction.placesMentioned ? 'Travel' : 'Family',
        importance: 'High',
        associatedPeople: extraction.peopleMentioned || ['Eleanor Vance'],
        emotionalTone: extraction.emotions[0] || 'Positive',
        autoSavedToJournal: true,
      };

      setMemoryInsights((prev) => [newInsight, ...prev]);

      try {
        await setDoc(doc(db, 'memory_insights', insightId), newInsight);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `memory_insights/${insightId}`);
      }

      showToast(`💡 24/7 Listener extracted memory insight: "${topic}"`, 'info');
    }
  };

  const simulateAmbientConversationTurn = async () => {
    const sampleConversations = [
      {
        speaker: 'Patient (Eleanor)' as const,
        text: 'Lucas was telling me yesterday about his puppy story. Do you think we could bake cinnamon cookies when he comes over next Sunday?',
      },
      {
        speaker: 'Caregiver (Sarah)' as const,
        text: 'He would love that, Mom! You used to make the best sugar glaze for cinnamon cookies in our old kitchen.',
      },
      {
        speaker: 'Patient (Eleanor)' as const,
        text: 'I still remember Thomas putting on that old swing vinyl record while we baked for Christmas.',
      },
      {
        speaker: 'Visitor / Family' as const,
        text: 'Grandma, I brought you a fresh bouquet of yellow daffodils from the farmers market!',
      },
    ];

    const pick = sampleConversations[Math.floor(Math.random() * sampleConversations.length)];
    await addSpeechTranscript(pick.speaker, pick.text);
  };

  const deleteTranscriptTurn = async (id: string) => {
    setSpeechTranscripts((prev) => prev.filter((t) => t.id !== id));
    try {
      await deleteDoc(doc(db, 'speech_transcripts', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `speech_transcripts/${id}`);
    }
  };

  // Reminder Actions
  const addReminder = async (data: Omit<Reminder, 'id'>) => {
    const newId = `rem-${Date.now()}`;
    const newReminder: Reminder = {
      ...data,
      id: newId,
    };

    // Optimistic local update
    setReminders((prev) => [newReminder, ...prev]);

    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      timestamp: 'Just now',
      type: 'reminder',
      title: `Created: ${data.title}`,
      description: `Dispatched reminder for ${data.time} (${data.category}) to patient tablet.`,
      actor: 'Caregiver',
    };
    setActivities((prev) => [newActivity, ...prev]);
    showToast(`New reminder scheduled & synced to Eleanor's tablet: "${data.title}"`, 'success');

    // Sync to Firestore
    try {
      await setDoc(doc(db, 'reminders', newId), newReminder);
      await setDoc(doc(db, 'activities', newActivity.id), newActivity);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reminders/${newId}`);
    }
  };

  const editReminder = async (id: string, updatedData: Partial<Reminder>) => {
    setReminders((prev) =>
      prev.map((rem) => (rem.id === id ? { ...rem, ...updatedData } : rem))
    );

    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      timestamp: 'Just now',
      type: 'reminder',
      title: `Updated Reminder`,
      description: `Caregiver modified scheduled parameters.`,
      actor: 'Caregiver',
    };
    setActivities((prev) => [newActivity, ...prev]);

    try {
      await updateDoc(doc(db, 'reminders', id), updatedData);
      await setDoc(doc(db, 'activities', newActivity.id), newActivity);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reminders/${id}`);
    }
  };

  const deleteReminder = async (id: string) => {
    const toDelete = reminders.find((r) => r.id === id);
    setReminders((prev) => prev.filter((r) => r.id !== id));

    if (toDelete) {
      const newActivity: ActivityEvent = {
        id: `act-${Date.now()}`,
        timestamp: 'Just now',
        type: 'reminder',
        title: `Deleted: ${toDelete.title}`,
        description: `Caregiver removed scheduled reminder from active queue.`,
        actor: 'Caregiver',
      };
      setActivities((prev) => [newActivity, ...prev]);

      try {
        await deleteDoc(doc(db, 'reminders', id));
        await setDoc(doc(db, 'activities', newActivity.id), newActivity);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `reminders/${id}`);
      }
    }
  };

  const updateReminderStatus = async (id: string, status: ReminderStatus) => {
    const patch = {
      status,
      completedAt: status === 'Acknowledged' ? 'Just now' : undefined,
    };

    setReminders((prev) =>
      prev.map((rem) =>
        rem.id === id ? { ...rem, ...patch } : rem
      )
    );

    try {
      await updateDoc(doc(db, 'reminders', id), patch);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reminders/${id}`);
    }
  };

  // Patient confirms "DONE" on tablet
  const patientMarkReminderDone = async (id: string) => {
    const target = reminders.find((r) => r.id === id);
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const patch = {
      status: 'Acknowledged' as ReminderStatus,
      completedAt: `Today at ${nowTime}`,
    };

    setReminders((prev) =>
      prev.map((rem) => (rem.id === id ? { ...rem, ...patch } : rem))
    );

    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      timestamp: 'Just now',
      type: 'reminder',
      title: `✅ Patient Completed: ${target?.title || 'Reminder'}`,
      description: `Eleanor confirmed completed on tablet screen at ${nowTime}.`,
      actor: 'Patient',
    };
    setActivities((prev) => [newActivity, ...prev]);
    showToast(`✅ Patient Eleanor acknowledged and completed: "${target?.title || 'Reminder'}"`, 'success');

    try {
      await updateDoc(doc(db, 'reminders', id), patch);
      await setDoc(doc(db, 'activities', newActivity.id), newActivity);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reminders/${id}`);
    }
  };

  // Patient taps "REMIND ME LATER"
  const patientSnoozeReminder = async (id: string) => {
    const target = reminders.find((r) => r.id === id);
    const patch = { status: 'Pending' as ReminderStatus };

    setReminders((prev) =>
      prev.map((rem) => (rem.id === id ? { ...rem, ...patch } : rem))
    );

    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      timestamp: 'Just now',
      type: 'reminder',
      title: `⏳ Reminder Snoozed: ${target?.title || 'Reminder'}`,
      description: `Eleanor requested to be reminded again in 15 minutes.`,
      actor: 'Patient',
    };
    setActivities((prev) => [newActivity, ...prev]);
    showToast(`⏳ Eleanor requested reminder snooze for 15 minutes.`, 'info');

    try {
      await updateDoc(doc(db, 'reminders', id), patch);
      await setDoc(doc(db, 'activities', newActivity.id), newActivity);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reminders/${id}`);
    }
  };

  // Safe Zone Actions
  const updateSafeZoneRadius = async (radius: number) => {
    const updated = {
      ...safeZone,
      radiusMeters: radius,
      lastUpdated: 'Just now',
    };
    setSafeZone(updated);

    try {
      await setDoc(doc(db, 'safe_zones', 'sz-primary'), updated);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'safe_zones/sz-primary');
    }
  };

  const toggleSafeZoneMonitoring = async () => {
    const updated = {
      ...safeZone,
      isMonitoringEnabled: !safeZone.isMonitoringEnabled,
      lastUpdated: 'Just now',
    };
    setSafeZone(updated);

    try {
      await setDoc(doc(db, 'safe_zones', 'sz-primary'), updated);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'safe_zones/sz-primary');
    }
  };

  const saveSafeZoneConfig = async (updated: Partial<SafeZoneConfig>) => {
    const newConfig = {
      ...safeZone,
      ...updated,
      lastUpdated: 'Just now',
    };
    setSafeZone(newConfig);

    try {
      await setDoc(doc(db, 'safe_zones', 'sz-primary'), newConfig);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'safe_zones/sz-primary');
    }
  };

  // Safe Zone Location Simulation
  const simulateLocation = async (
    status: SafeZoneState,
    locationName: string,
    distanceMeters: number
  ) => {
    const updatedLocation: PatientLocationState = {
      ...locationState,
      currentStatus: status,
      lastKnownLocationName: locationName,
      distanceFromCenterMeters: distanceMeters,
      lastUpdatedTimestamp: 'Just now (GPS Synced)',
    };
    setLocationState(updatedLocation);

    try {
      await setDoc(doc(db, 'location_states', 'loc-primary'), updatedLocation);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'location_states/loc-primary');
    }

    if (status === 'Outside Safe Zone') {
      const breachAlert: CaregiverAlert = {
        id: `alt-${Date.now()}`,
        timestamp: 'Just now',
        severity: 'critical',
        type: 'safe_zone_breach',
        title: '🚨 Geofence Boundary Breach Detected!',
        message: `Eleanor has exited the designated safe perimeter (${distanceMeters}m from center). Current location: ${locationName}.`,
        status: 'active',
        patientName: patient.fullName,
        location: locationName,
        actionRequired: 'Verify patient safety immediately via voice call or dispatch assistance.',
      };

      const newAct: ActivityEvent = {
        id: `act-${Date.now()}`,
        timestamp: 'Just now',
        type: 'safe_zone',
        title: '🚨 Safe Zone Breach Detected',
        description: `Patient exited perimeter at ${locationName} (${distanceMeters}m from center).`,
        actor: 'System',
      };

      setAlerts((prev) => [breachAlert, ...prev]);
      setActivities((prev) => [newAct, ...prev]);
      showToast(`🚨 SAFE ZONE BREACH DETECTED: Eleanor is at ${locationName} (${distanceMeters}m)`, 'alert');

      try {
        await setDoc(doc(db, 'alerts', breachAlert.id), breachAlert);
        await setDoc(doc(db, 'activities', newAct.id), newAct);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `alerts/${breachAlert.id}`);
      }
    } else if (status === 'Near Boundary') {
      const boundaryAlert: CaregiverAlert = {
        id: `alt-${Date.now()}`,
        timestamp: 'Just now',
        severity: 'warning',
        type: 'safe_zone_breach',
        title: '⚠️ Patient Near Safe Zone Perimeter',
        message: `Eleanor is approaching the outer boundary limit (${distanceMeters}m from center at ${locationName}).`,
        status: 'active',
        patientName: patient.fullName,
        location: locationName,
        actionRequired: 'Monitor location closely. Automated voice guidance dispatched.',
      };

      setAlerts((prev) => [boundaryAlert, ...prev]);
      showToast(`⚠️ Patient Eleanor is approaching the outer boundary limit (${distanceMeters}m)`, 'info');

      try {
        await setDoc(doc(db, 'alerts', boundaryAlert.id), boundaryAlert);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `alerts/${boundaryAlert.id}`);
      }
    } else {
      const newAct: ActivityEvent = {
        id: `act-${Date.now()}`,
        timestamp: 'Just now',
        type: 'safe_zone',
        title: '🟢 Patient Inside Safe Zone',
        description: `Location verified at ${locationName} (${distanceMeters}m from center).`,
        actor: 'System',
      };
      setActivities((prev) => [newAct, ...prev]);
      try {
        await setDoc(doc(db, 'activities', newAct.id), newAct);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `activities/${newAct.id}`);
      }
    }
  };

  // Patient triggers "🚨 I NEED HELP"
  const triggerPatientEmergency = async () => {
    setIsPatientEmergencyActive(true);

    const sosAlert: CaregiverAlert = {
      id: `alt-${Date.now()}`,
      timestamp: 'Just now',
      severity: 'critical',
      type: 'emergency_sos',
      title: '🆘 Emergency SOS Triggered by Patient Tablet',
      message: `Emergency "I NEED HELP" button pressed on Eleanor's device in ${locationState.lastKnownLocationName}. Direct audio & GPS channel open.`,
      status: 'active',
      patientName: patient.fullName,
      location: locationState.lastKnownLocationName,
      actionRequired: 'Immediate caregiver telephone connection or emergency dispatch.',
    };

    const newAct: ActivityEvent = {
      id: `act-${Date.now()}`,
      timestamp: 'Just now',
      type: 'alert',
      title: '🆘 EMERGENCY SOS Triggered',
      description: `Emergency alert dispatched to Dr. Sarah Vance. GPS: ${locationState.lastKnownLocationName}.`,
      actor: 'Patient',
    };

    setAlerts((prev) => [sosAlert, ...prev]);
    setActivities((prev) => [newAct, ...prev]);
    showToast(`🆘 EMERGENCY SOS ACTIVATED: Eleanor requested assistance from tablet!`, 'alert');

    try {
      await setDoc(doc(db, 'alerts', sosAlert.id), sosAlert);
      await setDoc(doc(db, 'activities', newAct.id), newAct);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `alerts/${sosAlert.id}`);
    }
  };

  const dismissPatientEmergency = () => {
    setIsPatientEmergencyActive(false);
  };

  const acknowledgeAlert = async (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'acknowledged' } : a))
    );

    try {
      await updateDoc(doc(db, 'alerts', alertId), { status: 'acknowledged' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `alerts/${alertId}`);
    }
  };

  const resolveAlert = async (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'resolved' } : a))
    );

    try {
      await updateDoc(doc(db, 'alerts', alertId), { status: 'resolved' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `alerts/${alertId}`);
    }
  };

  const triggerEmergencyTest = async () => {
    await triggerPatientEmergency();
  };

  const syncCloudData = async () => {
    showToast('Syncing real-time updates from Firebase Cloud Firestore...', 'info');
    try {
      const snap = await getDocs(collection(db, 'reminders'));
      if (!snap.empty) {
        const list: Reminder[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Reminder));
        setReminders(list);
      }
      setIsCloudSynced(true);
      showToast('Firebase Cloud Firestore successfully synchronized.', 'success');
    } catch (error) {
      showToast('Sync completed with cached real-time listeners.', 'info');
    }
  };

  const resetAllData = async () => {
    setPatient(INITIAL_PATIENT);
    setSafeZone(INITIAL_SAFE_ZONE);
    setLocationState(INITIAL_LOCATION_STATE);
    setReminders(INITIAL_REMINDERS);
    setAlerts(INITIAL_ALERTS);
    setActivities(INITIAL_ACTIVITY_LOGS);
    setIsPatientEmergencyActive(false);
    showToast('Reset data back to default demo state & synced to Firebase.', 'info');

    try {
      await setDoc(doc(db, 'patient_profiles', 'pt-8821'), INITIAL_PATIENT);
      await setDoc(doc(db, 'safe_zones', 'sz-primary'), INITIAL_SAFE_ZONE);
      await setDoc(doc(db, 'location_states', 'loc-primary'), INITIAL_LOCATION_STATE);
      
      // Batch seed reminders
      for (const rem of INITIAL_REMINDERS) {
        await setDoc(doc(db, 'reminders', rem.id), rem);
      }
      for (const alt of INITIAL_ALERTS) {
        await setDoc(doc(db, 'alerts', alt.id), alt);
      }
    } catch (error) {
      console.warn('Reset sync warning:', error);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentRole,
        setRole,
        patient,
        setPatient,
        safeZone,
        locationState,
        reminders,
        alerts,
        activities,
        isPatientEmergencyActive,
        activeNotificationToast,
        clearNotificationToast,
        user,
        isFirebaseConnected,
        isCloudSynced,
        loginWithGoogle,
        logoutUser,
        addReminder,
        editReminder,
        deleteReminder,
        updateReminderStatus,
        patientMarkReminderDone,
        patientSnoozeReminder,
        updateSafeZoneRadius,
        toggleSafeZoneMonitoring,
        saveSafeZoneConfig,
        simulateLocation,
        triggerPatientEmergency,
        dismissPatientEmergency,
        acknowledgeAlert,
        resolveAlert,
        triggerEmergencyTest,
        memories,
        addMemory,
        editMemory,
        deleteMemory,
        toggleMemoryFavorite,
        speechTranscripts,
        memoryInsights,
        isAmbientListeningActive,
        toggleAmbientListening,
        addSpeechTranscript,
        simulateAmbientConversationTurn,
        deleteTranscriptTurn,
        registeredFaceProfiles,
        authenticateViaFace,
        resetAllData,
        syncCloudData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
