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

export function createRecognition(opts: RecognitionOptions): RecognitionHandle | null {
  const SR =
    (typeof window !== "undefined" &&
      (window.SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: typeof window.SpeechRecognition }).webkitSpeechRecognition)) ||
    null;
  if (!SR) return null;

  const rec = new SR();
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.lang = "en-US";

  let finalText = "";

  rec.onresult = (e: SpeechRecognitionEvent) => {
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

  rec.onerror = (e: SpeechRecognitionErrorEvent) => {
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
