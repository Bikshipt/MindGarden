export type UserRole = 'PATIENT' | 'CLINICIAN' | 'ADMIN';

export interface Activity {
  type: 'vocal' | 'motion' | 'medication' | 'cognitive';
  quality?: number;
  meta?: Record<string, unknown>;
}

export interface Achievement {
  id: string;
  name: string;
  points: number;
  criteria: string;
}

export interface UserData {
  userId: string;
  dailyStreaks: number;
  totalPoints: number;
  recentActivities: Activity[];
}

export interface GardenUpdate {
  waterLevel: number;
  sunlightLevel: number;
  nutrientLevel: number;
  pointsAwarded: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardPoints: number;
}

export interface Alert {
  id: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
  patientId: string;
  createdAt: string;
}

