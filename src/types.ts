export type UserRole = 'landing' | 'patient' | 'caregiver' | 'split-view';

export type CaregiverView = 'overview' | 'reminders' | 'safezones' | 'alerts' | 'patient-profile';

export type ReminderCategory = 'Medication' | 'Food' | 'Appointment' | 'Activity' | 'General';
export type ReminderPriority = 'Normal' | 'Important' | 'Urgent';
export type ReminderStatus = 'Pending' | 'Active' | 'Sent' | 'Acknowledged' | 'Missed';

export interface Reminder {
  id: string;
  title: string; // reminder title/message
  date: string; // e.g. "2026-08-22" or "Today"
  time: string; // e.g. "02:30 PM"
  category: ReminderCategory;
  priority: ReminderPriority;
  status: ReminderStatus;
  instructions?: string;
  dosageOrNotes?: string;
  repeatFrequency?: 'Daily' | 'Weekdays' | 'Weekends' | 'Once';
  completedAt?: string;
}

export type SafeZoneState = 'Inside Safe Zone' | 'Near Boundary' | 'Outside Safe Zone';

export interface SafeZoneConfig {
  id: string;
  centerName: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  isMonitoringEnabled: boolean;
  lastUpdated: string;
}

export interface PatientLocationState {
  currentStatus: SafeZoneState; // 'Inside Safe Zone' | 'Outside Safe Zone' | 'Near Boundary'
  lastKnownLocationName: string;
  lastKnownAddress: string;
  latitude: number;
  longitude: number;
  distanceFromCenterMeters: number;
  lastUpdatedTimestamp: string;
  accuracyMeters: number;
  isGpsActive: boolean;
}

export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertType = 'safe_zone_breach' | 'unacknowledged_reminder' | 'emergency_sos' | 'fall_detected' | 'low_battery';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';

export interface CaregiverAlert {
  id: string;
  timestamp: string;
  severity: AlertSeverity;
  type: AlertType;
  title: string;
  message: string;
  status: AlertStatus;
  patientName: string;
  location: string;
  actionRequired: string;
}

export interface PatientProfile {
  id: string;
  fullName: string;
  preferredName: string;
  age: number;
  condition: string;
  stage: string;
  primaryCaregiver: {
    name: string;
    relationship: string;
    phone: string;
    email: string;
    isAvailable: boolean;
  };
  secondaryContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  primaryDoctor?: {
    name: string;
    specialty: string;
    phone: string;
    hospital: string;
  };
  deviceStatus: {
    batteryPercentage: number;
    isCharging: boolean;
    isOnline: boolean;
    connectionType: 'WiFi 5G' | 'Cellular LTE';
    signalStrength: 'Strong' | 'Good' | 'Weak';
    lastSyncTime: string;
    firmwareVersion: string;
  };
  vitals: {
    heartRateBpm: number;
    bloodPressure: string;
    dailySteps: number;
    hydrationOz: number;
    sleepHours: number;
  };
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: 'reminder' | 'safe_zone' | 'alert' | 'vitals' | 'device';
  title: string;
  description: string;
  actor: 'Patient' | 'Caregiver' | 'System';
}

export interface FirebaseUserState {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

// ─── Face Recognition Biometrics Types ──────────────────────────────
export interface RegisteredFaceProfile {
  id: string;
  role: 'patient' | 'caregiver';
  name: string;
  title: string;
  avatarUrl: string;
  registeredDate: string;
  biometricFeatures: string[]; // key landmarks
  confidenceThreshold: number; // e.g. 0.85
  badge: string;
}

export interface FaceScanState {
  isScanning: boolean;
  cameraActive: boolean;
  detectedFace: boolean;
  matchedProfile: RegisteredFaceProfile | null;
  confidenceScore: number;
  statusMessage: string;
  scanProgress: number; // 0 to 100
}

// ─── Daily Memories & Photo Journal Types ───────────────────────────
export type MemoryCategory = 'Family' | 'Pet' | 'Travel' | 'Garden' | 'Daily Life' | 'Past Event' | 'Food' | 'Music';

export interface MemoryItem {
  id: string;
  title: string;
  date: string;
  time?: string;
  tag: string;
  category: MemoryCategory;
  relation?: string;
  story: string;
  imageUrl?: string;
  photoDescription?: string;
  peopleTagged?: string[];
  emotion?: 'Joyful' | 'Peaceful' | 'Nostalgic' | 'Proud' | 'Loved' | 'Calm';
  color?: string;
  emoji?: string;
  audioNarrative?: string;
  isFavorite?: boolean;
  capturedBy?: 'Patient' | 'Caregiver' | 'Auto-Speech-Listener';
}

// ─── Speech-to-Text & 24/7 Conversation Listener Types ──────────────
export interface SpeechTranscriptTurn {
  id: string;
  timestamp: string;
  speaker: 'Patient (Eleanor)' | 'Caregiver (Sarah)' | 'Visitor / Family' | 'Ambient Room';
  text: string;
  confidence: number;
  isFinal: boolean;
  detectedEmotions?: string[];
  extractedValuableData?: {
    peopleMentioned?: string[];
    placesMentioned?: string[];
    eventsMentioned?: string[];
    preferencesMentioned?: string[];
    medicalOrSymptom?: string[];
    foodMentioned?: string[];
  };
}

export interface ExtractedMemoryInsight {
  id: string;
  timestamp: string;
  sourceTranscriptId?: string;
  topic: string;
  narrativeSummary: string;
  category: MemoryCategory;
  importance: 'High' | 'Medium' | 'Low';
  associatedPeople: string[];
  emotionalTone: string;
  autoSavedToJournal: boolean;
}

export type ConversationBulletCategory =
  | 'Action Item'
  | 'Health & Nutrition'
  | 'Preference & Comfort'
  | 'Family & Memory Recall'
  | 'Emotional Well-Being'
  | 'Safety & Routine';

export interface ConversationBulletPoint {
  id: string;
  category: ConversationBulletCategory;
  bulletText: string;
  speaker: string;
  timestamp: string;
  sourceTranscriptId?: string;
  verbatimQuote: string;
  urgency: 'high' | 'medium' | 'low';
  tags: string[];
  isCompleted?: boolean;
  suggestedReminder?: {
    title: string;
    category: ReminderCategory;
    time: string;
    instructions: string;
  };
}

