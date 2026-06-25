import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Volleyball, User, Play, Square, Timer, DollarSign, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import PixQuickPay from "@/components/PixQuickPay";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const HOURLY_RATE = 20.0;

const SPORTS = [
  { id: "volei", label: "Vôlei", color: "from-amber-400 to-orange-500", icon: Volleyball },
  { id: "futebol", label: "Futebol", color: "from-emerald-400 to-green-600", icon: Volleyball },
];

const PlayersControl = () => {
  const [players, setPlayers] = useState([]);
  const [now, setNow] = useState(new Date());
  const [openModal, setOpenModal] = useState(false);
  const [newPlayer, setNewPlayer] = useState({ name: "", sport: "volei" });
  const [endingPlayer, setEndingPlayer] = useState(null);

  const fetchPlayers = async () => {
    try {
      const { data } = await axios.get(`${BACKEND_URL}/api/players/active`);
      setPlayers(data);
    } catch (e) {
      console.error("Error fetching players", e);
    }
  };

  useEffect(() => {
    fetchPlayers();
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const elapsedMinutes = (p) => {
    const start = new Date(p.start_time);
    return Math.max(0, (now - start) / 1000 / 60);
  };

  const amount = (p) => (elapsedMinutes(p) / 60) * (p.hourly_rate || HOURLY_RATE);

  const formatTime = (mins) => {
    const h = Math.floor(mins / 60);
    const m = Math.floor(mins % 60);
    const s = Math.floor((mins % 1) * 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleStart = async () => {
    if (!newPlayer.name.trim()) {
      toast.error("Informe o nome do jogador");
      return;
    }
    try {
      await axios.post(`${BACKEND_URL}/api/players/start`, {
        name: newPlayer.name.trim(),
        sport: newPlayer.sport,
        hourly_rate: HOURLY_RATE,
      });
      toast.success(`Jogador iniciado em ${newPlayer.sport === "volei" ? "Vôlei" : "Futebol"}`);
      setNewPlayer({ name: "", sport: newPlayer.sport });
      setOpenModal(false);
      fetchPlayers();
    } catch (e) {
      console.error(e);
      toast.error("Erro ao iniciar jogador");
    }
  };

  const handleEnd = async () => {
    if (!endingPlayer) return;
    try {
      const final = amount(endingPlayer);
      await axios.put(`${BACKEND_URL}/api/players/${endingPlayer.id}/end`, {
        final_amount: final,
      });
      toast.success(`Sessão finalizada - R$ ${final.toFixed(2)}`);
      setEndingPlayer(null);
      fetchPlayers();
    } catch (e) {
      console.error(e);
      toast.error("Erro ao finalizar");
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm("Remover jogador (sem registrar)?")) return;
    try {
      await axios.delete(`${BACKEND_URL}/api/players/${id}`);
      fetchPlayers();
    } catch (e) {
      toast.error("Erro ao remover");
    }
  };

  const renderSportBlock = (sportId) => {
    const sport = SPORTS.find((s) => s.id === sportId);
    const list = players.filter((p) => p.sport === sportId);
    const SportIcon = sport.icon;
    return (
      <div key={sportId} className="rounded-2xl border-2 border-border bg-white shadow-sm overflow-hidden" data-testid={`sport-block-${sportId}`}>
        <div className={`bg-gradient-to-r ${sport.color} p-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2 text-white">
            <SportIcon className="h-5 w-5" />
            <h3 className="font-extrabold uppercase tracking-wide">{sport.label}</h3>
            <span className="bg-white/30 px-2 py-0.5 rounded-full text-xs font-bold">
              {list.length} ativos
            </span>
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="rounded-full"
            onClick={() => {
              setNewPlayer({ name: "", sport: sportId });
              setOpenModal(true);
            }}
            data-testid={`add-player-${sportId}`}
          >
            <Play className="h-4 w-4 mr-1" /> + Jogador
          </Button>
        </div>

        <div className="p-3 space-y-2 min-h-[80px]">
          {list.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Nenhum jogador ativo. Clique em &quot;+ Jogador&quot; para iniciar.
            </p>
          )}
          {list.map((p) => (
            <Card key={p.id} className="border-l-4 border-l-green-500 bg-green-50/50" data-testid={`player-card-${p.id}`}>
              <CardContent className="p-3">
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-green-700" />
                    <p className="font-bold">{p.name}</p>
                  </div>
                  <button
                    onClick={() => handleRemove(p.id)}
                    className="text-muted-foreground hover:text-red-600"
                    title="Remover sem registrar"
                    data-testid={`player-remove-${p.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1 text-primary">
                    <Timer className="h-4 w-4" />
                    <span className="font-mono font-bold" data-testid={`player-timer-${p.id}`}>
                      {formatTime(elapsedMinutes(p))}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-green-700">
                    <DollarSign className="h-4 w-4" />
                    <span className="font-bold" data-testid={`player-amount-${p.id}`}>
                      R$ {amount(p).toFixed(2)}
                    </span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  className="w-full mt-2"
                  onClick={() => setEndingPlayer(p)}
                  data-testid={`player-finish-${p.id}`}
                >
                  <Square className="h-3 w-3 mr-1" /> Finalizar
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4" data-testid="players-control">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold flex items-center gap-2">
          <Volleyball className="h-6 w-6 text-orange-500" />
          Time - Vôlei & Futebol
        </h2>
        <span className="text-xs font-semibold text-muted-foreground bg-muted px-3 py-1 rounded-full">
          R$ {HOURLY_RATE.toFixed(2)} / hora por pessoa
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SPORTS.map((s) => renderSportBlock(s.id))}
      </div>

      {/* Modal: novo jogador */}
      <Dialog open={openModal} onOpenChange={setOpenModal}>
        <DialogContent data-testid="player-form-modal">
          <DialogHeader>
            <DialogTitle>
              Novo jogador - {newPlayer.sport === "volei" ? "Vôlei" : "Futebol"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Esporte</Label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {SPORTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setNewPlayer({ ...newPlayer, sport: s.id })}
                    className={`p-3 rounded-xl border-2 font-bold transition ${
                      newPlayer.sport === s.id
                        ? `bg-gradient-to-r ${s.color} text-white border-transparent`
                        : "bg-white border-border text-foreground hover:bg-muted"
                    }`}
                    data-testid={`select-sport-${s.id}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="player-name">Nome do jogador</Label>
              <Input
                id="player-name"
                value={newPlayer.name}
                onChange={(e) => setNewPlayer({ ...newPlayer, name: e.target.value })}
                className="rounded-lg"
                placeholder="Ex: João"
                data-testid="player-name-input"
              />
            </div>
            <div className="p-3 bg-muted rounded-lg text-sm">
              Valor: <strong>R$ {HOURLY_RATE.toFixed(2)}</strong> por hora (proporcional).
            </div>
            <Button className="w-full rounded-xl" onClick={handleStart} data-testid="player-start-button">
              <Play className="h-4 w-4 mr-2" /> Iniciar sessão
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: finalizar */}
      <Dialog open={!!endingPlayer} onOpenChange={(o) => !o && setEndingPlayer(null)}>
        <DialogContent data-testid="player-end-modal">
          <DialogHeader>
            <DialogTitle>Finalizar sessão</DialogTitle>
          </DialogHeader>
          {endingPlayer && (
            <div className="space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground">Jogador</p>
                <p className="font-bold text-lg">{endingPlayer.name}</p>
                <p className="text-xs">
                  {endingPlayer.sport === "volei" ? "Vôlei" : "Futebol"}
                </p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <p className="text-xs text-muted-foreground">Tempo total</p>
                <p className="text-2xl font-bold">
                  {formatTime(elapsedMinutes(endingPlayer))}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <p className="text-xs text-muted-foreground">Valor a pagar</p>
                <p className="text-3xl font-extrabold text-green-700" data-testid="player-final-amount">
                  R$ {amount(endingPlayer).toFixed(2)}
                </p>
              </div>
              <PixQuickPay amount={amount(endingPlayer)} label="Valor da sessão" />
              <Button
                className="w-full rounded-xl"
                onClick={handleEnd}
                data-testid="player-confirm-end-button"
              >
                Finalizar e cobrar
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PlayersControl;
