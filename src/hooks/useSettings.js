import { useState, useEffect } from 'react';

const SETTINGS_STORAGE_KEY = 'focusboard_settings_v1';

export const DEFAULT_SETTINGS = {
  profileName: 'Jordan Doe',
  profileRole: 'Product Lead',
  workspaceName: 'FocusBoard',
  defaultStatus: 'To do',
  defaultPriority: 'Medium',
  defaultCategory: 'Design',
  showNotifications: true,
  confirmBeforeDelete: true,
  showFocusNotes: true,
};

export function useSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...DEFAULT_SETTINGS, ...parsed };
        }
      }
    } catch (err) {
      console.error('Error reading settings from localStorage:', err);
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (err) {
      console.error('Error saving settings to localStorage:', err);
    }
  }, [settings]);

  const updateSettings = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
    } catch (err) {
      console.error('Error resetting settings:', err);
    }
  };

  return { settings, updateSettings, resetSettings };
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'JD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
