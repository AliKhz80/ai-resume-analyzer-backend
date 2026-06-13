export enum GeminiModel {
  // --- The Flagship 3.5 & 3 Family (Frontier Speed & Agentic Reasoning) ---
  /** Flagship stable model. 4x faster output throughput than 2.5 Flash, tuned for agentic loops & coding. */
  GEMINI_3_5_FLASH = 'gemini-3.5-flash',

  /** Frontier-class performance preview, highly capable for deeply complex workflows. */
  GEMINI_3_1_PRO_PREVIEW = 'gemini-3.1-pro-preview',

  /** Ultra-high-efficiency, hyper-budget-friendly model for massive volume workflows. */
  GEMINI_3_1_FLASH_LITE = 'gemini-3.1-flash-lite',

  /** Original Gemini 3 preview baseline */
  GEMINI_3_FLASH_PREVIEW = 'gemini-3-flash-preview',

  // --- Stable 2.5 Workhorse Family ---
  /** Highly balanced, deep contextual reasoning model. Perfect for high-quality resume rewrites. */
  GEMINI_2_5_PRO = 'gemini-2.5-pro',

  /** Highly cost-effective stable reasoning model. Excellent fallback default. */
  GEMINI_2_5_FLASH = 'gemini-2.5-flash',

  /** Lightweight tier of the stable 2.5 tree. */
  GEMINI_2_5_FLASH_LITE = 'gemini-2.5-flash-lite',

  // --- Specialized Audio, Media, & Automation Models ---
  /** Real-time, low-latency audio-to-audio conversational engine (Live API) */
  GEMINI_3_1_FLASH_LIVE = 'gemini-3.1-flash-live',

  /** Native speech generation model with fine style tags control */
  GEMINI_3_1_FLASH_TTS = 'gemini-3.1-flash-tts',

  /** Real-time speech-to-speech translation engine supporting 70+ languages */
  GEMINI_3_5_LIVE_TRANSLATE = 'gemini-3.5-live-translate-preview',

  /** Agentic UI automation model capable of viewing screens and clicking elements */
  COMPUTER_USE_PREVIEW = 'computer-use-preview',

  /** Production-scale visual engine (formerly Nano Banana 2) */
  GEMINI_3_1_FLASH_IMAGE = 'gemini-3.1-flash-image',

  /** Advanced studio-quality image reasoning/generation engine (formerly Nano Banana Pro) */
  GEMINI_3_PRO_IMAGE = 'gemini-3-pro-image',

  /** Unified multimodal embedding space generator */
  GEMINI_EMBEDDING_2 = 'gemini-embedding-2-preview',
}
