/* eslint-disable prefer-const */ 

import { randomSleep } from '../utils/sleep';
import { extractLeadData, scrollFeed } from './scraper';
import { SELECTORS } from '../utils/config';
import { sendMessage, Command, StatusUpdate } from '../utils/messaging';
import type { Lead } from '../types/Lead'; 

// Storage için sabit anahtarlar
const STORAGE_KEYS = {
    LEADS: 'scrapedLeads',
    INDEX: 'currentIndex',
};

// Tarama durumunu ve veriyi yöneten sınıf
class ScraperController {
    private isScanning: boolean = false;
    
    constructor() {
        this.initListeners();
        console.log("Scraper Controller Ready. Waiting for START command.");
    }
    
    private async saveState(leads: Lead[], index: number) {
        await chrome.storage.local.set({
            [STORAGE_KEYS.LEADS]: leads,
            [STORAGE_KEYS.INDEX]: index
        });
        this.sendUpdate('running', undefined, leads.length);
    }
    
    private async loadState(): Promise<{ leads: Lead[], index: number }> {
        const result = await chrome.storage.local.get([STORAGE_KEYS.LEADS, STORAGE_KEYS.INDEX]);
        
        // Fix: Extract values and type them properly
        const storedIndex = result[STORAGE_KEYS.INDEX];
        const storedLeads = result[STORAGE_KEYS.LEADS];
        
        // Fix: Proper type checking and assignment
        let indexValue = 0;
        if (typeof storedIndex === 'number') {
            indexValue = storedIndex;
        }
        
        return {
            leads: Array.isArray(storedLeads) ? (storedLeads as Lead[]) : [], 
            index: indexValue // No need for 'as number' since indexValue is always number
        };
    }

    private sendUpdate(status: StatusUpdate['status'], data?: Partial<Lead>, countOverride?: number) {
        const count = countOverride !== undefined ? countOverride : 0;
        
        sendMessage({
            command: 'UPDATE_STATUS',
            status: status,
            count: count,
            data: data
        });
    }

    private initListeners() {
        chrome.runtime.onMessage.addListener((message: Command, _sender: chrome.runtime.MessageSender, sendResponse: (response: { status: 'ok' }) => void) => {
            
            if (message === 'START') {
                this.startScraping();
            } else if (message === 'STOP' || message === 'PAUSE') {
                this.stopScraping();
            }
            if (message === 'GET_STATUS') {
                 this.loadState().then(state => {
                    this.sendUpdate(this.isScanning ? 'running' : 'paused', undefined, state.leads.length);
                 });
            }
            
            sendResponse({ status: 'ok' });
            return true;
        });
    }

    public stopScraping() {
        if (this.isScanning) {
            this.isScanning = false;
            this.loadState().then(state => {
                this.sendUpdate('paused', undefined, state.leads.length);
            });
            console.log("Tarama duraklatıldı.");
        }
    }

    public async startScraping() {
        if (this.isScanning) return; 

        let { leads: scrapedLeads, index: currentIndex } = await this.loadState();
        
        this.isScanning = true;
        this.sendUpdate('running', undefined, scrapedLeads.length);
        console.log(`Tarama Başladı. ${currentIndex} indexten devam ediliyor.`);

        const feedElement = document.querySelector(SELECTORS.scrollContainer);

        if (!feedElement) {
            console.error("HATA: Kaydırılabilir alan bulunamadı. Seçiciler güncellenmeli.");
            this.isScanning = false;
            this.sendUpdate('idle', undefined, scrapedLeads.length);
            return;
        }

        while (this.isScanning) {
            const items = feedElement.querySelectorAll(SELECTORS.resultItem);
            
            if (currentIndex >= items.length) {
                
                let loadedNewItems = false;
                
                // --- KESİN ÇÖZÜM: 3 DENEMELİK RESİLİENCE (DİRENÇ) PROTOKOLÜ ---
                for (let attempt = 0; attempt < 3; attempt++) {
                    await scrollFeed(feedElement);
                    await randomSleep(5000, 8000); // Uzun bekleme

                    const newItems = feedElement.querySelectorAll(SELECTORS.resultItem);
                    
                    if (newItems.length > items.length) {
                        loadedNewItems = true;
                        break; // Başarılı: Yeni sonuç yüklendi. Çık.
                    }
                    
                    if (attempt < 2) {
                         // Sonuç gelmedi, tekrar denemeden önce 1-2 saniye daha bekle
                        await randomSleep(1000, 2000); 
                    }
                }

                if (!loadedNewItems) {
                    // 3 deneme de sonuç vermediyse, liste sonudur.
                    this.stopScraping();
                    this.sendUpdate('idle', undefined, scrapedLeads.length);
                    console.log("Tarama tamamlandı. Liste sonu 3 deneme ile teyit edildi.");
                    return; 
                }
            }
            
            if (currentIndex < items.length) {
                const item = items[currentIndex] as HTMLElement;
                
                await randomSleep(500, 1500); 
                const clickableLink = item.querySelector('a') || item.querySelector('h3');
                
                if (clickableLink) {
                    (clickableLink as HTMLElement).click();
                } else {
                    item.click(); 
                }

                await randomSleep(2000, 4000); 
                
                const newLead = await extractLeadData();
                
                if (newLead.title) {
                    const lead: Lead = {
                        ...newLead,
                        id: (new Date()).getTime().toString(), 
                    } as Lead; 
                    
                    scrapedLeads.push(lead);
                    
                    await this.saveState(scrapedLeads, currentIndex + 1); 
                }
                
                window.history.back();
                await randomSleep(1000, 2000); 
                
                currentIndex++; 
            } else {
                 await randomSleep(100, 200);
            }
        }
        
        this.loadState().then(state => {
            this.sendUpdate('paused', undefined, state.leads.length);
        });
    }
}

(function() {
    new ScraperController();
})();