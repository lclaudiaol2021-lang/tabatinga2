import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import DailySummary from "@/components/DailySummary";
import WeeklyChart from "@/components/WeeklyChart";

const FaturamentoPage = () => {
  return (
    <div className="min-h-screen pt-24" data-testid="faturamento-page">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/dashboard">
            <Button variant="ghost" data-testid="back-to-dashboard-button">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
            </Button>
          </Link>
          <h1 className="text-4xl font-bold" data-testid="faturamento-title">
            Faturamento
          </h1>
        </div>

        <DailySummary />
        <WeeklyChart />
      </main>
    </div>
  );
};

export default FaturamentoPage;
