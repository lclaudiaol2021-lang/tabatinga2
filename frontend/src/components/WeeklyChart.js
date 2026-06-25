import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from "recharts";
import { BarChart3 } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const DOW_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const toPtLabel = (dateStr) => {
  // dateStr "YYYY-MM-DD" -> "Qua 24/06"
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${DOW_PT[dt.getUTCDay()]} ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
};

const fmtBR = (n) => `R$ ${(n || 0).toFixed(2).replace(".", ",")}`;

const TooltipContent = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const total = payload.reduce((s, p) => s + (p.value || 0), 0);
  return (
    <div className="bg-white/95 backdrop-blur rounded-xl shadow-lg border border-border p-3 text-sm">
      <p className="font-bold mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="capitalize">{p.dataKey}:</span>
          <strong>{fmtBR(p.value)}</strong>
        </p>
      ))}
      <p className="mt-1 pt-1 border-t border-border font-extrabold text-green-700">
        Total: {fmtBR(total)}
      </p>
    </div>
  );
};

const WeeklyChart = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    let alive = true;
    const fetchIt = async () => {
      try {
        const r = await axios.get(`${BACKEND_URL}/api/summary/week`);
        if (!alive) return;
        setData(
          r.data.map((d) => ({
            ...d,
            label: toPtLabel(d.date),
          }))
        );
      } catch (e) {
        console.error("week chart error", e);
      }
    };
    fetchIt();
    const t = setInterval(fetchIt, 120000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const grandTotal = data.reduce((s, d) => s + (d.total || 0), 0);

  return (
    <div
      className="rounded-3xl bg-white border-2 border-border shadow-sm p-5 mb-8"
      data-testid="weekly-chart"
    >
      <div className="flex items-start justify-between flex-wrap gap-2 mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-emerald-600" />
          <div>
            <h3 className="text-xl font-extrabold tracking-tight">
              Faturamento - Últimos 7 dias
            </h3>
            <p className="text-xs text-muted-foreground">
              Pranchas + Vôlei + Futebol concluídos
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
            Total na semana
          </p>
          <p
            className="text-2xl font-extrabold text-emerald-700"
            data-testid="weekly-grand-total"
          >
            {fmtBR(grandTotal)}
          </p>
        </div>
      </div>

      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fontWeight: 600 }} />
            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `R$ ${v}`}
              width={60}
            />
            <Tooltip content={<TooltipContent />} cursor={{ fill: "rgba(16,185,129,0.05)" }} />
            <Legend
              wrapperStyle={{ fontSize: 12, fontWeight: 600 }}
              iconType="circle"
            />
            <Bar dataKey="rentals" name="Pranchas" stackId="a" fill="#0ea5e9" radius={[0, 0, 0, 0]} />
            <Bar dataKey="volei" name="Vôlei" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
            <Bar dataKey="futebol" name="Futebol" stackId="a" fill="#10b981" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WeeklyChart;
