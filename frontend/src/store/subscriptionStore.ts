// src/store/subscriptionStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SubscriptionState {
  isSubscribed: boolean;
  lastAnalysisDate: string | null;
  analysesCount: number;
  subscriptionEndDate: string | null;
  
  // Actions
  setSubscribed: (value: boolean, endDate?: string) => void;
  incrementAnalysis: () => void;
  resetAnalysesCount: () => void;
  checkAndResetDailyLimit: () => boolean;
  canPerformAnalysis: () => boolean;
  getRemainingTime: () => string;
  checkSubscriptionStatus: () => boolean; // Новый метод
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      isSubscribed: false,
      lastAnalysisDate: null,
      analysesCount: 0,
      subscriptionEndDate: null,

      setSubscribed: (value: boolean, endDate?: string) => {
        set({ 
          isSubscribed: value, 
          subscriptionEndDate: endDate || null,
          analysesCount: 0 // Сбрасываем счетчик при покупке подписки
        });
      },

      incrementAnalysis: () => {
        const today = new Date().toDateString();
        const { lastAnalysisDate, analysesCount } = get();
        
        set({ 
          lastAnalysisDate: today,
          analysesCount: lastAnalysisDate === today ? analysesCount + 1 : 1
        });
      },

      resetAnalysesCount: () => {
        set({ analysesCount: 0, lastAnalysisDate: null });
      },

      checkAndResetDailyLimit: () => {
        const today = new Date().toDateString();
        const { lastAnalysisDate, analysesCount } = get();
        
        if (lastAnalysisDate !== today) {
          set({ analysesCount: 0, lastAnalysisDate: today });
          return true;
        }
        return false;
      },

      checkSubscriptionStatus: () => {
        const { isSubscribed, subscriptionEndDate } = get();
        
        // Если нет подписки, возвращаем false
        if (!isSubscribed) return false;
        
        // Проверяем, не истекла ли подписка
        if (subscriptionEndDate) {
          const endDate = new Date(subscriptionEndDate);
          const now = new Date();
          
          if (endDate < now) {
            // Подписка истекла
            set({ isSubscribed: false, subscriptionEndDate: null });
            return false;
          }
        }
        
        return true;
      },

      canPerformAnalysis: () => {
        const { checkSubscriptionStatus, analysesCount, checkAndResetDailyLimit } = get();
        
        // Проверяем статус подписки (автоматически деактивирует истекшую)
        const hasValidSubscription = checkSubscriptionStatus();
        
        // Проверяем и сбрасываем дневной лимит если нужно
        checkAndResetDailyLimit();
        
        // Если есть активная подписка - можно делать сколько угодно
        if (hasValidSubscription) return true;
        
        // Без подписки - только 1 раз в день
        return analysesCount < 1;
      },

      getRemainingTime: () => {
        const { lastAnalysisDate } = get();
        if (!lastAnalysisDate) return '24 часа';
        
        const lastDate = new Date(lastAnalysisDate);
        const nextDate = new Date(lastDate);
        nextDate.setDate(nextDate.getDate() + 1);
        
        const now = new Date();
        const diffMs = nextDate.getTime() - now.getTime();
        
        if (diffMs <= 0) return 'доступно сейчас';
        
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        
        return `${hours}ч ${minutes}м`;
      }
    }),
    {
      name: 'subscription-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);