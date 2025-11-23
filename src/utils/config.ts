export const SELECTORS = {
  // Sol taraftaki kaydırılabilir liste alanı
  scrollContainer: 'div[role="feed"]',
  
  // Listedeki her bir firma kartı
  resultItem: 'div[role="article"]', // Genelde 'article' rolündedir
  
  // Firma detay paneli (Tıklandıktan sonra açılan kısım)
  detailPanel: 'div[role="main"]',

  // --- Detay Sayfası Seçicileri ---
  // Firma Adı (Genelde h1 başlığıdır)
  title: 'h1',
  
  // Kategori (Başlığın altındaki gri yazı)
  category: 'button[jsaction*="category"]',
  
  // Adres (İkon üzerinden bulacağız - Global Yöntem)
  // Google'da adres ikonunun veri yolu (data-item-id) genelde 'address' içerir
  addressBtn: 'button[data-item-id="address"]',
  
  // Telefon
  phoneBtn: 'button[data-item-id*="phone"]',
  
  // Web Sitesi
  websiteBtn: 'a[data-item-id="authority"]',
  
  // Puan ve Yorum Sayısı (Genelde yan yana dururlar)
  rating: 'div[role="img"][aria-label*="stars"]', // Yıldız ikonu
};