import { Activity } from '../types';
import { MOCK_INITIAL_DATA } from '../constants';

const STORAGE_KEY = 'projetista_activities';

export const getActivities = (): Activity[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    // Seed with mock data if empty
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_INITIAL_DATA));
    return MOCK_INITIAL_DATA as Activity[];
  }
  return JSON.parse(stored);
};

export const saveActivity = (activity: Activity): Activity[] => {
  const current = getActivities();
  const index = current.findIndex(a => a.id === activity.id);
  
  let updated: Activity[];
  
  if (index >= 0) {
    // Update existing
    updated = [...current];
    updated[index] = activity;
  } else {
    // Create new
    updated = [activity, ...current];
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

// Save multiple activities at once (Batch Import)
export const saveActivities = (newActivities: Activity[]): Activity[] => {
  const current = getActivities();
  const updated = [...newActivities, ...current];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

// Simulation of "Sending to Google Sheets"
export const syncToSheet = async (): Promise<boolean> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  return true;
};