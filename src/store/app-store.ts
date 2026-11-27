"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppNotification,
  CyberSenseResult,
  ImpersonationMatch,
  MatchStatus,
  MonitoredProfile,
  RadarScan,
  SimulatorAnswer,
  ThemeMode,
  ThreatIndicator,
  TrustedContact,
  UserPreferences,
  VerificationRecord,
  VerificationStatus,
} from "@/types";
import {
  initialNotifications,
} from "@/data/dashboard";
import { initialMonitoredProfiles, initialImpersonationMatches } from "@/data/identity";
import { initialSimulatorAnswers } from "@/data/simulator";
import { initialThreatIndicators } from "@/data/immune-system";
import { initialTrustedContacts, initialVerifications } from "@/data/trust-circle";

export interface DemoProfile {
  name: string;
  email: string;
  role: string;
}

const defaultProfile: DemoProfile = {
  name: "Aarav Mehta",
  email: "aarav.mehta@example.com",
  role: "Product designer · Demo workspace",
};

const defaultPreferences: UserPreferences = {
  productUpdates: false,
  securityAlerts: true,
  communityDigest: true,
  weeklySummary: true,
  saveHistoryLocally: true,
  reducedMotion: false,
  compactSidebar: false,
};

interface AppState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  profile: DemoProfile;
  preferences: UserPreferences;
  notifications: AppNotification[];
  cyberSenseHistory: CyberSenseResult[];
  monitoredProfiles: MonitoredProfile[];
  impersonationMatches: ImpersonationMatch[];
  simulatorAnswers: SimulatorAnswer[];
  privacyChecklist: string[];
  threatIndicators: ThreatIndicator[];
  trustContacts: TrustedContact[];
  verifications: VerificationRecord[];
  radarScans: RadarScan[];

  setTheme: (theme: ThemeMode) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  updateProfile: (profile: Partial<DemoProfile>) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  addCyberSenseResult: (result: CyberSenseResult) => void;
  removeCyberSenseResult: (id: string) => void;
  clearCyberSenseHistory: () => void;

  addMonitoredProfile: (profile: MonitoredProfile) => void;
  updateMonitoredProfile: (id: string, updates: Partial<MonitoredProfile>) => void;
  removeMonitoredProfile: (id: string) => void;
  updateMatchStatus: (id: string, status: MatchStatus) => void;

  recordSimulatorAnswer: (answer: SimulatorAnswer) => void;
  removeSimulatorAnswer: (scenarioId: string) => void;
  resetSimulator: () => void;

  togglePrivacyChecklistItem: (id: string) => void;
  addThreatIndicator: (indicator: ThreatIndicator) => void;
  addTrustContact: (contact: TrustedContact) => void;
  removeTrustContact: (id: string) => void;
  addVerification: (verification: VerificationRecord) => void;
  resolveVerification: (id: string, status: VerificationStatus, note?: string) => void;
  addRadarScan: (scan: RadarScan) => void;

  resetDemoData: () => void;
}

const initialDemoData = {
  notifications: initialNotifications,
  cyberSenseHistory: [] as CyberSenseResult[],
  monitoredProfiles: initialMonitoredProfiles,
  impersonationMatches: initialImpersonationMatches,
  simulatorAnswers: initialSimulatorAnswers,
  privacyChecklist: [] as string[],
  threatIndicators: initialThreatIndicators,
  trustContacts: initialTrustedContacts,
  verifications: initialVerifications,
  radarScans: [] as RadarScan[],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: "hybrid",
      sidebarCollapsed: false,
      profile: defaultProfile,
      preferences: defaultPreferences,
      ...initialDemoData,

      setTheme: (theme) => set({ theme }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      updateProfile: (profile) =>
        set((state) => ({ profile: { ...state.profile, ...profile } })),
      updatePreferences: (preferences) =>
        set((state) => ({
          preferences: { ...state.preferences, ...preferences },
        })),
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === id ? { ...notification, read: true } : notification,
          ),
        })),
      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((notification) => ({
            ...notification,
            read: true,
          })),
        })),

      addCyberSenseResult: (result) =>
        set((state) => ({
          cyberSenseHistory: [result, ...state.cyberSenseHistory].slice(0, 20),
        })),
      removeCyberSenseResult: (id) =>
        set((state) => ({
          cyberSenseHistory: state.cyberSenseHistory.filter((item) => item.id !== id),
        })),
      clearCyberSenseHistory: () => set({ cyberSenseHistory: [] }),

      addMonitoredProfile: (profile) =>
        set((state) => ({
          monitoredProfiles: [profile, ...state.monitoredProfiles],
        })),
      updateMonitoredProfile: (id, updates) =>
        set((state) => ({
          monitoredProfiles: state.monitoredProfiles.map((profile) =>
            profile.id === id ? { ...profile, ...updates } : profile,
          ),
        })),
      removeMonitoredProfile: (id) =>
        set((state) => ({
          monitoredProfiles: state.monitoredProfiles.filter((profile) => profile.id !== id),
          impersonationMatches: state.impersonationMatches.filter(
            (match) => match.monitoredProfileId !== id,
          ),
        })),
      updateMatchStatus: (id, status) =>
        set((state) => ({
          impersonationMatches: state.impersonationMatches.map((match) =>
            match.id === id
              ? {
                  ...match,
                  status,
                  reviewedAt:
                    status === "new" ? undefined : new Date().toISOString(),
                }
              : match,
          ),
        })),

      recordSimulatorAnswer: (answer) =>
        set((state) => ({
          simulatorAnswers: [
            ...state.simulatorAnswers.filter(
              (item) => item.scenarioId !== answer.scenarioId,
            ),
            answer,
          ],
        })),
      removeSimulatorAnswer: (scenarioId) =>
        set((state) => ({
          simulatorAnswers: state.simulatorAnswers.filter(
            (answer) => answer.scenarioId !== scenarioId,
          ),
        })),
      resetSimulator: () => set({ simulatorAnswers: [] }),

      togglePrivacyChecklistItem: (id) =>
        set((state) => ({
          privacyChecklist: state.privacyChecklist.includes(id)
            ? state.privacyChecklist.filter((item) => item !== id)
            : [...state.privacyChecklist, id],
        })),

      addThreatIndicator: (indicator) =>
        set((state) => ({
          threatIndicators: [indicator, ...state.threatIndicators],
        })),
      addTrustContact: (contact) =>
        set((state) => ({
          trustContacts: [contact, ...state.trustContacts],
        })),
      removeTrustContact: (id) =>
        set((state) => ({
          trustContacts: state.trustContacts.filter((contact) => contact.id !== id),
        })),
      addVerification: (verification) =>
        set((state) => ({
          verifications: [verification, ...state.verifications],
        })),
      resolveVerification: (id, status, note) =>
        set((state) => ({
          verifications: state.verifications.map((verification) =>
            verification.id === id
              ? {
                  ...verification,
                  status,
                  note: note ?? verification.note,
                  resolvedAt: new Date().toISOString(),
                }
              : verification,
          ),
        })),
      addRadarScan: (scan) =>
        set((state) => ({
          radarScans: [scan, ...state.radarScans].slice(0, 20),
        })),

      resetDemoData: () => {
        const currentTheme = get().theme;
        set({
          theme: currentTheme,
          sidebarCollapsed: false,
          profile: defaultProfile,
          preferences: defaultPreferences,
          ...initialDemoData,
        });
      },
    }),
    {
      name: "digital-doppelganger-store",
      version: 1,
      skipHydration: true,
      partialize: (state) => {
        const historyEnabled = state.preferences.saveHistoryLocally;
        return {
          theme: state.theme,
          sidebarCollapsed: state.sidebarCollapsed,
          profile: state.profile,
          preferences: state.preferences,
          notifications: state.notifications,
          cyberSenseHistory: historyEnabled ? state.cyberSenseHistory : [],
          monitoredProfiles: state.monitoredProfiles,
          impersonationMatches: state.impersonationMatches,
          simulatorAnswers: state.simulatorAnswers,
          privacyChecklist: state.privacyChecklist,
          threatIndicators: state.threatIndicators,
          trustContacts: state.trustContacts,
          verifications: state.verifications,
          radarScans: historyEnabled ? state.radarScans : [],
        };
      },
    },
  ),
);

export const storeDefaults = {
  profile: defaultProfile,
  preferences: defaultPreferences,
  demoData: initialDemoData,
};
