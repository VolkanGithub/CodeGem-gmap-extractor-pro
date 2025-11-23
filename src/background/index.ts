import type { Command, StatusUpdate } from '../utils/messaging'; 

/**
 * Service Worker başlatıldığında çalışır.
 */
console.log("G-Map Extractor Background Service Worker Started.");

chrome.runtime.onMessage.addListener((message: Command | StatusUpdate, _sender: chrome.runtime.MessageSender, sendResponse) => {
    
    // Yalnızca 'Command' mesajlarını Content Script'e (Google Maps sekmesi) yönlendir.
    if (typeof message === 'string' && ['START', 'STOP', 'PAUSE'].includes(message)) {
        
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].id) {
                chrome.tabs.sendMessage(tabs[0].id, message, (response) => {
                    if (chrome.runtime.lastError) {
                        console.warn("Mesaj iletilemedi: ", chrome.runtime.lastError.message);
                    }
                    sendResponse(response);
                });
            }
        });
        
        return true; 
    }

    if (typeof message === 'object' && message.command === 'UPDATE_STATUS') {
        console.log(`[SW] Yeni Durum: ${message.status}, Toplam: ${message.count}`);
    }
});