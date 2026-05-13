"""
JARVIS Voice Assistant - sin browser, voz de Microsoft Neural (Guy).
Di "JARVIS" para activar. En una conversacion no necesitas repetirlo.
"""
import sys
import os
import asyncio
import tempfile
import subprocess
import httpx
import speech_recognition as sr
import pygame
import edge_tts

# ── Configuracion ─────────────────────────────────────────────
WAKE_WORDS        = ["jarvis", "hey jarvis", "ok jarvis", "oye jarvis"]
OLLAMA_URL        = "http://localhost:11434/api/chat"
OLLAMA_MODEL      = "llama3.2"
OWNER_NAME        = "Rudy"
VOICE             = "es-MX-JorgeNeural"  # voz JARVIS en español
CONVERSATION_SECS = 30                  # segundos sin necesitar wake word

SYSTEM_PROMPT = (
    f"Eres JARVIS, un asistente de IA avanzado al servicio de {OWNER_NAME}. "
    "Responde siempre en español. Sé conciso — tus respuestas se hablarán en voz alta, "
    "máximo 2 oraciones. Sin listas, sin formato, solo habla natural."
)

# ── Audio ─────────────────────────────────────────────────────
pygame.mixer.init(frequency=22050, size=-16, channels=1, buffer=1024)

async def _synthesize(text: str) -> str:
    communicate = edge_tts.Communicate(text, VOICE)
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        path = f.name
    await communicate.save(path)
    return path

def speak(text: str):
    print(f"\nJARVIS: {text}\n")
    try:
        path = asyncio.run(_synthesize(text))
        pygame.mixer.music.load(path)
        pygame.mixer.music.play()
        while pygame.mixer.music.get_busy():
            pygame.time.Clock().tick(10)
        pygame.mixer.music.unload()
        os.unlink(path)
    except Exception as e:
        # Fallback: Windows SAPI si falla edge-tts
        print(f"[TTS fallback: {e}]")
        safe = text.replace("'", " ").replace('"', ' ')
        script = (
            "Add-Type -AssemblyName System.Speech; "
            "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
            "$s.Rate = 1; "
            f"$s.Speak('{safe}')"
        )
        subprocess.run(["powershell", "-NoProfile", "-NonInteractive",
                        "-Command", script], capture_output=True)

# ── STT ───────────────────────────────────────────────────────
rec = sr.Recognizer()
rec.energy_threshold = 200
rec.dynamic_energy_threshold = True
rec.pause_threshold = 0.7

def listen(timeout: int = 5, phrase_limit: int = 15) -> str:
    with sr.Microphone() as mic:
        rec.adjust_for_ambient_noise(mic, duration=0.2)
        try:
            audio = rec.listen(mic, timeout=timeout, phrase_time_limit=phrase_limit)
        except sr.WaitTimeoutError:
            return ""
    for method in ("google", "whisper"):
        try:
            if method == "google":
                return rec.recognize_google(audio).lower()
            else:
                return rec.recognize_whisper(audio, model="base").lower()
        except Exception:
            continue
    return ""

# ── Ollama ────────────────────────────────────────────────────
def ask(prompt: str, history: list) -> str:
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages += history[-8:]
    messages.append({"role": "user", "content": prompt})
    try:
        r = httpx.post(
            OLLAMA_URL,
            json={"model": OLLAMA_MODEL, "messages": messages, "stream": False},
            timeout=45,
        )
        r.raise_for_status()
        return r.json()["message"]["content"].strip()
    except httpx.ConnectError:
        return "Ollama is not running. Please start it."
    except Exception as e:
        return f"Error: {str(e)[:60]}"

# ── Main ──────────────────────────────────────────────────────
def main():
    speak(f"JARVIS online. Good morning, {OWNER_NAME}. Say JARVIS to activate.")
    print("=" * 52)
    print(f"  Listening for wake word: 'JARVIS'")
    print(f"  Voice: {VOICE}")
    print(f"  Model: {OLLAMA_MODEL}")
    print(f"  Ctrl+C to stop")
    print("=" * 52)

    history = []
    import time
    last_active = 0

    while True:
        now = time.time()
        in_conversation = (now - last_active) < CONVERSATION_SECS

        text = listen(timeout=5 if in_conversation else 6, phrase_limit=15)

        if not text:
            print("." if not in_conversation else "~", end="", flush=True)
            continue

        print(f"\n[Heard]: '{text}'")

        # Check wake word OR already in conversation
        has_wake = any(ww in text for ww in WAKE_WORDS)
        if not has_wake and not in_conversation:
            continue

        # Strip wake word from command if present
        command = text
        for ww in WAKE_WORDS:
            command = command.replace(ww, "").strip()

        if not command or len(command) < 2:
            speak("Yes?")
            last_active = time.time()
            continue

        print(f"[Command]: {command}")
        last_active = time.time()

        response = ask(command, history)
        history.append({"role": "user", "content": command})
        history.append({"role": "assistant", "content": response})
        last_active = time.time()  # reset after response too

        speak(response)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        speak("JARVIS going offline. Goodbye.")
        sys.exit(0)
