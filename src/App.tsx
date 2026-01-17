import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";

/* Core TAMV MD-X4 surfaces */
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Feed from "./pages/Feed";
import Streams from "./pages/Streams";
import Messages from "./pages/Messages";
import Marketplace from "./pages/Marketplace";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        {/* Notificaciones globales XR-ready */}
        <Toaster />
        <Sonner />

        {/* Router principal TAMV */}
        <BrowserRouter>
          <Routes>
            {/* Portal de entrada MD-X4 */}
            <Route path="/" element={<Index />} />

            {/* Autenticación e identidad federada (MSR / OIDC / etc.) */}
            <Route path="/auth" element={<Auth />} />

            {/* Núcleo operativo de las 7 capas */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/streams" element={<Streams />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/marketplace" element={<Marketplace />} />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
