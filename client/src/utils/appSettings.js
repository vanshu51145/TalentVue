const SETTINGS_KEY = "talentVueAppSettings";

export const APP_SETTINGS_EVENT =
  "talentvue:settings";

export const DEMO_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "bn", label: "বাংলা" },
  { code: "mr", label: "मराठी" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "ml", label: "മലയാളം" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "ur", label: "اردو" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "ja", label: "日本語" },
  { code: "ar", label: "العربية" },
  { code: "pt", label: "Português" },
];

const DEFAULT_SETTINGS = {
  useResume: true,
  useProjectEvidence: true,
  notificationSound: true,
  notificationVolume: 70,
  videoVolume: 80,
  masterVolume: 100,
  language: "en",
  projectMode: false,
};

export function getAppSettings() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) || "{}"
    );

    return { ...DEFAULT_SETTINGS, ...saved };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveAppSettings(patch) {
  const next = {
    ...getAppSettings(),
    ...patch,
  };

  localStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify(next)
  );

  window.dispatchEvent(
    new Event(APP_SETTINGS_EVENT)
  );

  return next;
}

export function playNotificationSound() {
  const settings = getAppSettings();

  if (!settings.notificationSound) {
    return;
  }

  const AudioContextClass =
    window.AudioContext ||
    window.webkitAudioContext;

  if (!AudioContextClass) {
    return;
  }

  const volume =
    (settings.notificationVolume / 100) *
    (settings.masterVolume / 100) *
    0.18;

  if (volume <= 0) {
    return;
  }

  const context = new AudioContextClass();
  const gain = context.createGain();
  const oscillator =
    context.createOscillator();

  gain.gain.value = volume;
  oscillator.type = "sine";
  oscillator.frequency.value = 880;

  oscillator.connect(gain);
  gain.connect(context.destination);

  context.resume();
  oscillator.start();
  oscillator.frequency.exponentialRampToValueAtTime(
    660,
    context.currentTime + 0.12
  );
  oscillator.stop(context.currentTime + 0.22);
}

export function getEffectiveVolume(value) {
  const settings = getAppSettings();

  return (
    (value / 100) *
    (settings.masterVolume / 100)
  );
}
