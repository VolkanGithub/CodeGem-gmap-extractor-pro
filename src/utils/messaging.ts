import type { Lead } from '../types/Lead';

// src/utils/messaging.ts

export type Command = 'START' | 'STOP' | 'PAUSE' | 'CONTINUE' | 'EXPORT_DATA' | 'GET_STATUS'; // Düzeltme: 'GET_STATUS' eklendi

// ... (dosyanın geri kalanı aynı)

// DÜZELTME: data alanı artık esnek Partial<Lead> tipini kabul ediyor.
export type StatusUpdate = {
  command: 'UPDATE_STATUS';
  status: 'idle' | 'running' | 'paused';
  count: number;
  data?: Partial<Lead>; 
};

/**
 * Popup'a veya Background Service Worker'a durum güncellemesi gönderir.
 * [ANY HATASI GİDERİLDİ]
 */
export const sendMessage = (message: StatusUpdate): void => {
  try {
    // Chrome Extension mesajlaşma API'ını kullanırız
    chrome.runtime.sendMessage(message);
  } catch (error) {
    // ...
    console.warn("Mesaj gönderilemedi: Popup kapalı olabilir.", error);
  }
};