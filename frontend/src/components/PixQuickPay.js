import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Copy, QrCode } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

/**
 * PixQuickPay: mostra o QR PIX cadastrado em Configurações + o valor a pagar
 * em destaque, com botão para copiar o valor.
 */
const PixQuickPay = ({ amount, label = "Valor a pagar" }) => {
  const [pixUrl, setPixUrl] = useState(null);

  useEffect(() => {
    let alive = true;
    axios
      .get(`${BACKEND_URL}/api/settings`)
      .then((r) => alive && setPixUrl(r.data?.pix_qr_url || null))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const valueStr = (amount || 0).toFixed(2).replace(".", ",");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(valueStr);
      toast.success(`Valor R$ ${valueStr} copiado`);
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  return (
    <div
      className="rounded-2xl border-2 border-cyan-300 bg-gradient-to-br from-cyan-50 via-blue-50 to-sky-50 p-4 shadow-sm"
      data-testid="pix-quick-pay"
    >
      <div className="flex items-center gap-2 mb-3">
        <QrCode className="h-5 w-5 text-cyan-700" />
        <h4 className="font-extrabold tracking-tight text-cyan-900">
          Pagamento via PIX
        </h4>
      </div>

      {pixUrl ? (
        <div className="flex items-center gap-4">
          <div className="bg-white rounded-xl p-2 border border-cyan-200 shrink-0">
            <img
              src={pixUrl}
              alt="QR Code PIX"
              className="w-32 h-32 object-contain"
              data-testid="pix-qr-image"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-cyan-900/70 font-semibold uppercase tracking-wide">
              {label}
            </p>
            <p
              className="text-4xl font-extrabold text-green-700 leading-none my-1"
              data-testid="pix-amount"
            >
              R$ {valueStr}
            </p>
            <p className="text-xs text-muted-foreground mb-2">
              Escaneie o QR Code e insira o valor acima.
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-bold transition"
              data-testid="pix-copy-amount-button"
            >
              <Copy className="h-3.5 w-3.5" /> Copiar valor
            </button>
          </div>
        </div>
      ) : (
        <div className="text-sm text-cyan-900/70 bg-white/60 rounded-lg p-3" data-testid="pix-not-configured">
          QR PIX ainda não cadastrado. Vá em <strong>Configurações</strong> para
          adicionar o seu QR Code.
        </div>
      )}
    </div>
  );
};

export default PixQuickPay;
