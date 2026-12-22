"""Música original de Beditours (sintetizada aquí; sin samples ni obras de terceros).
Uso: python3 scripts/social/music.py  -> supabase/functions/social-cycle/music.ts (AAC, 6 s)."""
import base64, subprocess, tempfile, wave
import numpy as np

RATE, BPM, SECONDS = 44100, 120, 6.0
BEAT = 60 / BPM
rng = np.random.default_rng(7)

def hz(note):
    return 440 * 2 ** ((note - 69) / 12)

def add(mix, at, sound, gain, pan=0.0):
    i = int(at * RATE)
    part = sound[: max(0, len(mix) - i)] * gain
    mix[i:i + len(part), 0] += part * (1 - pan)
    mix[i:i + len(part), 1] += part * (1 + pan)

def marimba(note, length=0.6):
    t = np.arange(int(length * RATE)) / RATE
    f = hz(note)
    tone = np.sin(2*np.pi*f*t) * np.exp(-7*t) + 0.35*np.sin(2*np.pi*4*f*t) * np.exp(-22*t)
    return tone * np.minimum(1, t / 0.004)

def bass(note):
    t = np.arange(int(0.45 * RATE)) / RATE
    return (np.sin(2*np.pi*hz(note)*t) + 0.25*np.sin(4*np.pi*hz(note)*t)) * np.exp(-4*t) * np.minimum(1, t/0.008)

def kick():
    t = np.arange(int(0.3 * RATE)) / RATE
    return np.sin(2*np.pi*(48*t + 90*(1-np.exp(-30*t))/30)) * np.exp(-11*t)

def shaker():
    t = np.arange(int(0.09 * RATE)) / RATE
    noise = np.diff(rng.standard_normal(len(t) + 1))
    return noise * np.exp(-45*t) * np.minimum(1, t/0.01)

# Tres variaciones: (tonalidad en semitonos, patrón de melodía en corcheas; None = silencio)
CHORDS = [(60, 64, 67), (55, 59, 62), (57, 60, 64), (53, 57, 60)]
PATTERNS = [(0, 1, 2, None, 1, 2, 3, 2), (2, None, 3, 2, 1, None, 0, 1), (0, 2, 1, 3, None, 2, 1, None)]
TONES = []
for shift, pattern in zip((0, 2, -3), PATTERNS):
    mix = np.zeros((int(SECONDS * RATE), 2))
    for bar in range(3):
        chord = CHORDS[(bar if shift >= 0 else bar + 1) % 4]
        start = bar * 4 * BEAT
        notes = [chord[0]+12, chord[1]+12, chord[2]+12, chord[0]+24]
        for k, step in enumerate(pattern):
            if step is not None:
                add(mix, start + k*BEAT/2, marimba(notes[step] + shift), 0.34, (-0.25, 0.25)[k % 2])
        for k in (0, 1.5, 2.5):
            add(mix, start + k*BEAT, bass(chord[0] - 24 + shift), 0.32)
        for n in chord:
            add(mix, start + BEAT, marimba(n + shift, 0.35), 0.09)
            add(mix, start + 3*BEAT, marimba(n + shift, 0.35), 0.09)
        for k in range(4):
            add(mix, start + k*BEAT, kick(), 0.38)
        for k in range(8):
            add(mix, start + k*BEAT/2, shaker(), 0.06 if k % 2 == 0 else 0.11, 0.3)
    fade = np.ones(len(mix))
    n = int(0.5 * RATE)
    fade[-n:] = np.linspace(1, 0, n)
    mix *= fade[:, None]
    mix *= 0.82 / np.abs(mix).max()
    with tempfile.TemporaryDirectory() as tmp:
        with wave.open(tmp + "/a.wav", "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE)
            w.writeframes((mix * 32767).astype("<i2").tobytes())
        subprocess.run(["ffmpeg", "-v", "error", "-i", tmp + "/a.wav", "-c:a", "aac", "-b:a", "128k", "-f", "adts", tmp + "/a.aac"], check=True)
        TONES.append(base64.b64encode(open(tmp + "/a.aac", "rb").read()).decode())

with open("supabase/functions/social-cycle/music.ts", "w") as out:
    out.write("// Generado por scripts/social/music.py. Música original de Beditours en AAC-LC (ADTS), 44.1 kHz estéreo.\n")
    out.write("export const tracks=[" + ",".join(f'"{t}"' for t in TONES) + "];\n")
