import { create } from 'zustand';
import type { View, Toast } from '../types';

interface UIState {
  // Navigation
  currentView: View;
  
  // Toasts
  toasts: Toast[];
  
  // Modal state
  isSettingsOpen: boolean;
  isExerciseDetailsOpen: boolean;
  
  // Actions
  setView: (view: View) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  setSettingsOpen: (open: boolean) => void;
  setExerciseDetailsOpen: (open: boolean) => void;
}

let toastId = 0;

export const useUIStore = create<UIState>((set) => ({
  // Initial state
  currentView: 'home',
  toasts: [],
  isSettingsOpen: false,
  isExerciseDetailsOpen: false,

  // Actions
  setView: (view) => set({ currentView: view }),
  
  addToast: (toast) => {
    const id = `toast-${++toastId}`;
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));
    
    // Auto-remove after duration
    const duration = toast.duration ?? 3000;
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, duration);
  },
  
  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id),
  })),
  
  setSettingsOpen: (open) => set({ isSettingsOpen: open }),
  
  setExerciseDetailsOpen: (open) => set({ isExerciseDetailsOpen: open }),
}));
