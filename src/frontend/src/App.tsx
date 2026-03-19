import ApiKeyModal from "@/components/ApiKeyModal";
import Dashboard from "@/components/Dashboard";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Toaster } from "@/components/ui/sonner";
import { useGetApiKey } from "@/hooks/useQueries";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const queryClient = new QueryClient();

function AppInner() {
  const { data: apiKey, isLoading } = useGetApiKey();
  const [keyConfirmed, setKeyConfirmed] = useState(false);

  useEffect(() => {
    if (apiKey && apiKey.trim().length > 0) {
      setKeyConfirmed(true);
    }
  }, [apiKey]);

  const hasKey = keyConfirmed || (!!apiKey && apiKey.trim().length > 0);

  return (
    <div className="min-h-screen relative flex flex-col">
      <div className="vignette" />

      <div className="relative z-10 flex flex-col flex-1">
        <Header />
        <main className="flex-1">
          {!isLoading && !hasKey && (
            <ApiKeyModal onSuccess={() => setKeyConfirmed(true)} />
          )}
          {(hasKey || isLoading) && <Dashboard isReady={hasKey} />}
        </main>
        <Footer />
      </div>

      <Toaster position="top-right" theme="dark" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
