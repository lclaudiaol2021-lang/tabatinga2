import { useEffect, useRef, useState } from "react";
import { Droplets, Square } from "lucide-react";

const MAX_SECONDS = 5 * 60; // 5 minutos

const beep = (audioCtxRef, freq = 880, duration = 0.6) => {
  try {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new Ctx();
    }
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn("Audio not available", e);
  }
};

const DuchaTimer = () => {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef(null);
  const audioCtxRef = useRef(null);
  const alertLoopRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => intervalRef.current && clearInterval(intervalRef.current);
  }, [running]);

  useEffect(() => {
    if (seconds >= MAX_SECONDS && running) {
      setRunning(false);
      setFinished(true);
      // Alerta sonoro (loop de 6 vezes)
      let count = 0;
      const loop = () => {
        beep(audioCtxRef, 1000, 0.35);
        setTimeout(() => beep(audioCtxRef, 700, 0.35), 250);
        count += 1;
        if (count >= 6) {
          clearInterval(alertLoopRef.current);
          alertLoopRef.current = null;
        }
      };
      loop();
      alertLoopRef.current = setInterval(loop, 900);
      // Vibração mobile, se disponível
      if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]);
    }
  }, [seconds, running]);

  const handleStart = () => {
    if (running) return;
    // Pré-criar contexto para iOS exigir gesto do usuário
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new Ctx();
    }
    setSeconds(0);
    setFinished(false);
    setRunning(true);
  };

  const handleStop = () => {
    setRunning(false);
    setSeconds(0);
    setFinished(false);
    if (alertLoopRef.current) {
      clearInterval(alertLoopRef.current);
      alertLoopRef.current = null;
    }
  };

  const remaining = Math.max(0, MAX_SECONDS - seconds);
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const progress = Math.min(100, (seconds / MAX_SECONDS) * 100);

  return (
    <div
      className={`ducha-card relative overflow-hidden rounded-3xl p-5 transition-all border-4 ${
        finished
          ? "border-red-500 bg-red-100 animate-pulse"
          : running
          ? "border-cyan-500 bg-gradient-to-br from-cyan-100 to-blue-100"
          : "border-cyan-300 bg-gradient-to-br from-cyan-50 to-blue-50"
      }`}
      data-testid="ducha-card"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Droplets className={`h-7 w-7 ${finished ? "text-red-600" : "text-cyan-600"}`} />
          <h3 className="text-2xl font-extrabold tracking-tight" data-testid="ducha-title">
            Ducha
          </h3>
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-700/80">
          Máx 5 min
        </span>
      </div>

      <div
        className={`text-center font-mono font-black mb-3 ${
          finished ? "text-red-600" : "text-cyan-700"
        }`}
        style={{ fontSize: "clamp(2.5rem, 7vw, 4rem)", lineHeight: 1 }}
        data-testid="ducha-timer-display"
      >
        {mm}:{ss}
      </div>

      <div className="w-full h-2 bg-white/60 rounded-full overflow-hidden mb-4">
        <div
          className={`h-full transition-all duration-500 ${
            finished ? "bg-red-500" : "bg-cyan-500"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {finished && (
        <div
          className="mb-3 text-center font-bold text-red-700 bg-red-200 rounded-xl py-2"
          data-testid="ducha-finished-alert"
        >
          ⚠ TEMPO ESGOTADO — LIBERAR A DUCHA
        </div>
      )}

      <div className="flex gap-2">
        {!running ? (
          <button
            type="button"
            onClick={handleStart}
            className="flex-1 py-4 rounded-2xl font-extrabold text-lg text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg active:scale-95 transition"
            data-testid="ducha-start-button"
          >
            INICIAR DUCHA
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStop}
            className="flex-1 py-4 rounded-2xl font-extrabold text-lg text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg active:scale-95 transition flex items-center justify-center gap-2"
            data-testid="ducha-stop-button"
          >
            <Square className="h-5 w-5" /> PARAR
          </button>
        )}
        {finished && (
          <button
            type="button"
            onClick={handleStop}
            className="px-5 py-4 rounded-2xl font-bold text-red-700 bg-white border-2 border-red-300 hover:bg-red-50 transition"
            data-testid="ducha-reset-button"
          >
            OK
          </button>
        )}
      </div>
    </div>
  );
};

export default DuchaTimer;
