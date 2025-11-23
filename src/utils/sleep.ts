/**
 * İnsan Taklidi Yapan Bekleme Fonksiyonu
 * @param min Milisaniye cinsinden minimum bekleme (Örn: 1000)
 * @param max Milisaniye cinsinden maksimum bekleme (Örn: 3000)
 */
export const randomSleep = (min: number = 1000, max: number = 3000): Promise<void> => {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, delay));
};