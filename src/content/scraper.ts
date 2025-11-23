import type { Lead } from '../types/Lead'; // Düzeltme burada: 'type' anahtar kelimesi eklendi
import { SELECTORS } from '../utils/config';
import { randomSleep } from '../utils/sleep';

/**
 * Tek bir firmanın detaylarını o an açık olan panelden çeker.
 */
export const extractLeadData = async (): Promise<Partial<Lead>> => {
  // 1. Firma Adı
  const title = document.querySelector(SELECTORS.title)?.textContent || '';

  // 2. Kategori (Genelde butonun içindeki text)
  const category = document.querySelector(SELECTORS.category)?.textContent || '';

  // 3. Adres (Global & Güvenli Yöntem: Butonu bul, aria-label veya text'i al)
  const addressBtn = document.querySelector(SELECTORS.addressBtn);
  // Google bazen adresi aria-label'a, bazen textContent'e koyar.
  const address = addressBtn?.getAttribute('aria-label')?.replace('Address: ', '').replace('Adres: ', '') 
                 || addressBtn?.textContent 
                 || '';

  // 4. Telefon
  const phoneBtn = document.querySelector(SELECTORS.phoneBtn);
  const phoneRaw = phoneBtn?.getAttribute('aria-label')?.replace('Phone: ', '').replace('Telefon: ', '')
                  || phoneBtn?.textContent
                  || '';

  // 5. Web Sitesi
  const websiteBtn = document.querySelector(SELECTORS.websiteBtn);
  const website = websiteBtn?.getAttribute('href') || '';

  // 6. Puanlama (Rating)
  const ratingEl = document.querySelector(SELECTORS.rating);
  // aria-label genelde "4.8 stars 150 Reviews" gibidir. Bunu parçalayacağız.
  const ratingText = ratingEl?.getAttribute('aria-label') || '';
  
  // Basit bir regex ile puanı ve yorum sayısını ayıralım
  // Örn: "4.8 stars 150 Reviews" -> ["4.8", "150"]
  const ratingMatch = ratingText.match(/(\d+[.,]?\d*)/g);
  
  const rating = ratingMatch && ratingMatch[0] ? ratingMatch[0] : '';
  const reviews = ratingMatch && ratingMatch[1] ? ratingMatch[1] : '';

  return {
    title: title.trim(),
    category: category.trim(),
    address: address.trim(),
    phoneRaw: phoneRaw.trim(),
    phoneNormalized: '', // Bunu post-processing adımında formatlayacağız
    website: website.trim(),
    rating,
    reviews,
    googleMapsLink: window.location.href,
    scrapedAt: new Date().toISOString(),
  };
};

/**
 * Listenin sonuna gelindi mi veya daha fazla yüklenebilir mi kontrol eder.
 * Scroll işlemi burada yapılır.
 */
export const scrollFeed = async (feedElement: Element) => {
  feedElement.scrollTop = feedElement.scrollHeight;
  await randomSleep(1000, 2000); // Yüklenmesi için bekle
};