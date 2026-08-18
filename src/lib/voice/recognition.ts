export function detectLanguage(text: string): string {
  if (/[\u0600-\u06FF\u0750-\u077F]/.test(text)) return "ar";
  if (typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("ar")) return "ar";
  return "en";
}

export type RecognitionOptions = {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onEnd: () => void;
  onError: (error: string) => void;
};

export type RecognitionHandle = {
  start: () => void;
  stop: () => void;
  cancel: () => void;
  setLang: (lang: string) => void;
};

type BrowserRecognition = {
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  lang: string;
  onresult: ((event: any) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type BrowserRecognitionConstructor = new () => BrowserRecognition;

export function createRecognition(opts: RecognitionOptions): RecognitionHandle | null {
  const recognitionWindow = typeof window === "undefined"
    ? null
    : (window as unknown as { SpeechRecognition?: BrowserRecognitionConstructor; webkitSpeechRecognition?: BrowserRecognitionConstructor });
  const SR = recognitionWindow?.SpeechRecognition ?? recognitionWindow?.webkitSpeechRecognition ?? null;
  if (!SR) return null;

  const rec = new SR();
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.lang = "en-US";

  let finalText = "";

  rec.onresult = (e) => {
    let interimText = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const transcript = e.results[i][0].transcript;
      if (e.results[i].isFinal) finalText += transcript;
      else interimText += transcript;
    }
    opts.onInterim(interimText || finalText);
  };

  rec.onend = () => {
    opts.onFinal(finalText);
    opts.onEnd();
    finalText = "";
  };

  rec.onerror = (e) => {
    if (e.error !== "aborted") opts.onError(e.error);
  };

  return {
    start: () => {
      finalText = "";
      rec.start();
    },
    stop: () => rec.stop(),
    cancel: () => rec.abort(),
    setLang: (lang: string) => {
      rec.lang = lang === "ar" ? "ar-SA" : "en-US";
    }
  };
}
