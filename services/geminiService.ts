// Voice functionality removed per user request.
export class GeminiService {
  static async speak(text: string) {
    // No-op: TTS feature disabled
    console.debug("TTS requested but disabled:", text);
  }
}