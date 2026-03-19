import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSetApiKey } from "@/hooks/useQueries";
import {
  ChevronRight,
  ExternalLink,
  Key,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

interface ApiKeyModalProps {
  onSuccess: () => void;
}

export default function ApiKeyModal({ onSuccess }: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState("");
  const { mutate: setKey, isPending } = useSetApiKey();

  const handleSubmit = () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      toast.error("Please enter a valid API key");
      return;
    }
    setKey(trimmed, {
      onSuccess: () => {
        toast.success("API key saved successfully");
        onSuccess();
      },
      onError: () => toast.error("Failed to save API key. Please try again."),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="vignette" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="card-surface w-full max-w-md mx-4 p-8"
        data-ocid="apikey.modal"
      >
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-teal/10 border border-teal/20 flex items-center justify-center">
            <Key className="w-8 h-8 text-teal" />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">
            Connect Alpha Vantage
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            StockMind needs an Alpha Vantage API key to fetch real-time stock
            data. Your key is stored securely on the canister.
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-3 mb-8">
          {[
            { step: "1", text: "Visit Alpha Vantage to get a free API key" },
            { step: "2", text: "Copy your key and paste it below" },
            { step: "3", text: "Start analyzing stocks instantly" },
          ].map((item) => (
            <div key={item.step} className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-teal/20 border border-teal/40 flex items-center justify-center flex-shrink-0">
                <span className="text-teal text-xs font-bold">{item.step}</span>
              </div>
              <span className="text-sm text-muted-foreground">{item.text}</span>
            </div>
          ))}
        </div>

        {/* Get key link */}
        <a
          href="https://www.alphavantage.co/support/#api-key"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-teal text-sm font-medium mb-6 hover:text-teal-bright transition-colors"
          data-ocid="apikey.link"
        >
          <ExternalLink className="w-4 h-4" />
          Get your free API key at alphavantage.co
          <ChevronRight className="w-4 h-4" />
        </a>

        {/* Input */}
        <div className="space-y-3">
          <Input
            type="password"
            placeholder="Paste your Alpha Vantage API key..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            className="bg-input border-white/10 text-foreground placeholder:text-muted-foreground/50 h-12"
            data-ocid="apikey.input"
          />
          <Button
            onClick={handleSubmit}
            disabled={isPending || !apiKey.trim()}
            className="w-full h-12 bg-teal text-primary-foreground hover:bg-teal-bright font-semibold"
            data-ocid="apikey.submit_button"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 mr-2" />
                Connect & Start Analyzing
              </>
            )}
          </Button>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground/60 text-center mt-4">
          Free tier: 5 requests/min · 500 requests/day
        </p>
      </motion.div>
    </div>
  );
}
