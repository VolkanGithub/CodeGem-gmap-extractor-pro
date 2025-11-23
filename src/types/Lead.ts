export interface Lead {
  // --- Kimlik & Meta ---
  id: string;               // Benzersiz ID (UUID v4 veya Maps ID)
  searchQuery: string;      // Hangi arama ile geldi?
  scrapedAt: string;        // ISO Date String
  
  // --- Temel Firma Bilgileri ---
  title: string;            // Firma Adı
  category: string;         // Kategori (Örn: Restoran)
  rating: string;           // Puan (String: "4.8" veya "N/A")
  reviews: string;          // Yorum Sayısı (String: "150" veya "0")
  
  // --- İletişim ---
  phoneRaw: string;         // Ham Telefon (Google'da ne yazıyorsa)
  phoneNormalized: string;  // E.164 Formatı (+90555...) - Temizlenmiş
  website: string;          // Web Sitesi URL
  
  // --- Adres (Global Safe Mode) ---
  address: string;          // Full Text Adres (En güvenli yöntem)
  
  // --- Metadata ---
  googleMapsLink: string;   // Doğrulama için link
  status: 'success' | 'failed'; // Veri durumu
}