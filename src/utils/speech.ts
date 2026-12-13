const STORAGE_KEY_SOUND_MUTED = 'yama_sound_muted';

let cachedMuted: boolean | null = null;

export const getSpeechMuted = (): boolean => {
  if (cachedMuted !== null) return cachedMuted;
  try {
    if (typeof window !== 'undefined') {
      cachedMuted = localStorage.getItem(STORAGE_KEY_SOUND_MUTED) === 'true';
      return cachedMuted;
    }
  } catch {
    // Ignore storage access errors
  }
  cachedMuted = false;
  return false;
};

export const stopJapaneseSpeech = () => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors
  }
};

export const setSpeechMuted = (muted: boolean) => {
  cachedMuted = muted;
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_SOUND_MUTED, String(muted));
    }
  } catch {
    // Ignore storage access errors
  }
  if (muted) {
    stopJapaneseSpeech();
  }
};

/**
 * Audio Speech Synthesis for Japanese vocabulary
 */
export const speakJapanese = (text: string, rate: number = 0.9) => {
  if (getSpeechMuted()) {
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  // Clean text from symbols like "〜", "(お)", etc. for clean pronunciation
  const cleanText = text
    .replace(/[〜~]/g, '')
    .replace(/[()（）]/g, '')
    .replace(/[？?!！]/g, '')
    .trim();

  if (!cleanText) return;

  try {
    window.speechSynthesis.cancel(); // Stop any pending utterance
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'ja-JP';
    utterance.rate = rate; // 0.85 or 0.9 for clear study pronunciation

    // Find best Japanese voice if available
    const voices = window.speechSynthesis.getVoices();
    const jaVoice = voices.find(
      (v) => v.lang === 'ja-JP' || v.lang.startsWith('ja')
    );
    if (jaVoice) {
      utterance.voice = jaVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error('Speech synthesis error:', err);
  }
};
