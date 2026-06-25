import { useEffect, useState } from "react";
import axios from "axios";
import { Waves, Volleyball, TrendingUp, RefreshCw } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const fmt = (n) => `R$ ${(n || 0).toFixed(2).replace(".", ",")}`;

const DailySummary = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const r = await axios.get(`${BACKEND_URL}/api/summary/today`);
      setData(r.data);
    } catch (e) {
      console.error("summary error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    const t = setInterval(fetchSummary, 60000); // refresh every 60s
    return () => clearInterval(t);
  }, []);

  const dateLabel = (() => {
    const d = new Date();
    return d.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  })();

  return (
    <div
      className="rounded-3xl p-5 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 text-white shadow-xl mb-6"
      data-testid="daily-summary"
    >
      <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
        <div>
          <p className="text-xs uppercase tracking-widest font-bold opacity-80">
            Caixa de hoje
          </p>
          <h2 className="text-lg font-extrabold capitalize">{dateLabel}</h2>
        </div>
        <button
          onClick={fetchSummary}
          className="bg-white/20 hover:bg-white/30 backdrop-blur rounded-full px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 transition disabled:opacity-50"
          disabled={loading}
          data-testid="summary-refresh"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          Atualizar
        </button>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="h-7 w-7" />
        <span
          className="text-5xl md:text-6xl font-black tracking-tight"
          data-testid="summary-grand-total"
        >
          {fmt(data?.grand_total)}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Card
          icon={<Waves className="h-4 w-4" />}
          label="Pranchas"
          count={data?.rentals?.count || 0}
          total={data?.rentals?.total || 0}
          testid="summary-rentals"
        />
        <Card
          icon={<Volleyball className="h-4 w-4" />}
          label="Vôlei"
          count={data?.volei?.count || 0}
          total={data?.volei?.total || 0}
          testid="summary-volei"
        />
        <Card
          icon={<Volleyball className="h-4 w-4" />}
          label="Futebol"
          count={data?.futebol?.count || 0}
          total={data?.futebol?.total || 0}
          testid="summary-futebol"
        />
      </div>
    </div>
  );
};

const Card = ({ icon, label, count, total, testid }) => (
  <div
    className="bg-white/15 backdrop-blur rounded-2xl px-3 py-2 border border-white/20"
    data-testid={testid}
  >
    <div className="flex items-center justify-between mb-0.5">
      <div className="flex items-center gap-1 text-xs font-bold opacity-90">
        {icon}
        {label}
      </div>
      <span className="text-[10px] font-bold bg-white/20 px-1.5 py-0.5 rounded-full">
        {count}
      </span>
    </div>
    <p className="text-xl font-extrabold leading-tight">{fmt(total)}</p>
  </div>
);

export default DailySummary;
