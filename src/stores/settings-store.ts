import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ProfileFormState {
  username: string;
  avatar: string;
  bio: string;
  role: 'USER' | 'ADMIN';
}

const SETTINGS_CACHE_KEY = "ws_settings_profile";

function getStoredProfile(): Partial<ProfileFormState> {
  try {
    const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<ProfileFormState>;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function getOfflineProfile(): Partial<ProfileFormState> {
  return getStoredProfile();
}

export function setOfflineProfile(profile: Partial<ProfileFormState>): void {
  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(profile));
  } catch {
    // quota or disabled
  }
}

interface SettingsState extends ProfileFormState {
  setUsername: (username: string) => void;
  setAvatar: (avatar: string) => void;
  setBio: (bio: string) => void;
  setRole: (role: 'USER' | 'ADMIN') => void;
  setProfile: (profile: Partial<ProfileFormState>) => void;
  hydrateFromServer: (profile: Partial<ProfileFormState>) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      username: "",
      avatar: "",
      bio: "",
      role: 'USER' as 'USER' | 'ADMIN',

      setUsername: (username) => set({ username }),
      setAvatar: (avatar) => set({ avatar }),
      setBio: (bio) => set({ bio }),
      setRole: (role) => set({ role }),

      setProfile: (profile) =>
        set((state) => ({
          ...state,
          ...profile,
        })),

      hydrateFromServer: (profile) =>
        set((state) => ({
          ...state,
          ...profile,
        })),

      reset: () => set({ username: "", avatar: "", bio: "", role: 'USER' }),
    }),
    {
      name: SETTINGS_CACHE_KEY,
      // role is NOT persisted — always fetched fresh from server on connect
      partialize: (s) => ({ username: s.username, avatar: s.avatar, bio: s.bio }),
    }
  )
);
