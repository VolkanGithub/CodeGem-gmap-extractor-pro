/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

import React, { useState, useEffect } from 'react'; // KRİTİK DÜZELTME: React hook'ları buraya eklendi
import type { StatusUpdate, Command } from '../utils/messaging';

// Dışarıya mesaj gönderme fonksiyonu
const sendMessageToSW = (command: Command) => {
  if (typeof chrome !== 'undefined' && chrome.runtime) {
    try {
      chrome.runtime.sendMessage(command);
    } catch { 
      console.warn("Mesaj gönderilemedi: Eklenti yüklenmemiş olabilir.");
    }
  } else {
     console.warn("Chrome API'si mevcut değil. Komut gönderilemiyor.");
  }
};


export const Dashboard: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'running' | 'paused'>('idle');
  const [count, setCount] = useState(0);

  // --- Mesaj Dinleme (Content Script'ten Gelen Güncellemeler) ---
  useEffect(() => {
    
    if (typeof chrome === 'undefined' || !chrome.runtime) {
        return; 
    }
    
    // Listener tanımı
    const messageHandler = (
        message: any, 
        _sender: chrome.runtime.MessageSender,
        _sendResponse: (response?: any) => void
    ) => {
      // Mesaj tipi kontrolü
      if (typeof message === 'object' && message.command === 'UPDATE_STATUS') {
        const statusUpdate = message as StatusUpdate; 
        
        setStatus(statusUpdate.status);
        setCount(statusUpdate.count);
        
        if (statusUpdate.data && statusUpdate.data.title) {
             console.log(`[Popup] Yeni Lead Çekildi: ${statusUpdate.data.title}`);
        }
      }
    };
    
    chrome.runtime.onMessage.addListener(messageHandler as any);

    return () => {
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.onMessage.removeListener(messageHandler as any); 
      }
    };
  }, []);

  // --- Buton Handler'ları ---
  const handleStart = () => {
    if (typeof chrome === 'undefined' || !chrome.runtime) {
        alert("Lütfen Chrome Eklentisi olarak yükleyin ve Maps sayfasında deneyin.");
        return;
    }
    sendMessageToSW('START');
  };

  const handleStop = () => {
    sendMessageToSW('PAUSE'); 
  };

  const handleExport = () => {
    alert(`Toplam ${count} adet veri indiriliyor... (Gerçek fonksiyon yakında eklenecek)`);
  };

  return (
    <div className="container">
      {/* ... (UI kısmı) ... */}
      <div className="flex-between" style={{ marginBottom: '20px' }}>
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>G-Map Extractor</h2>
        <span style={{ 
          fontSize: '0.75rem', 
          padding: '4px 8px', 
          borderRadius: '12px',
          background: status === 'running' ? '#dcfce7' : '#e2e8f0',
          color: status === 'running' ? '#166534' : '#475569'
        }}>
          {status === 'idle' ? 'Hazır' : status === 'running' ? 'Çalışıyor...' : 'Duraklatıldı'}
        </span>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="stat-label">Toplam Veri</div>
          <div className="stat-value">{count}</div>
        </div>
        <div className="card">
          <div className="stat-label">Başarılı</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{count}</div>
        </div>
      </div>

      <div className="card" style={{ fontSize: '0.85rem', color: '#64748b' }}>
        <p style={{ margin: '0 0 5px 0' }}>🛡️ <strong>Güvenli Tarama Aktif</strong></p>
        Hesap güvenliğinizi korumak için işlem optimize edilmiştir. Lütfen tarayıcı penceresini kapatmayın.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
        {status === 'idle' || status === 'paused' ? (
          <button 
            className="btn btn-primary"
            onClick={handleStart}
          >
            {status === 'paused' ? 'Devam Et' : 'Taramayı Başlat'}
          </button>
        ) : (
          <button 
            className="btn btn-danger"
            onClick={handleStop}
          >
            Durdur
          </button>
        )}

        <button 
          className="btn btn-success"
          disabled={count === 0}
          onClick={handleExport}
        >
          Excel Olarak İndir (.xlsx)
        </button>
      </div>
    </div>
  );
};