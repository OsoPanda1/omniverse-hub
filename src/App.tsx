import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationProvider, NotificationPanel } from "@/components/notifications/NotificationSystem";
import { IsabellaChatWidget } from "@/components/chat/IsabellaChatWidget";
import { ToolbarContainer } from "@/components/toolbars/ContextualToolbar";

/* Core TAMV MD-X4 surfaces */
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Feed from "./pages/Feed";
import Streams from "./pages/Streams";
import Messages from "./pages/Messages";
import Marketplace from "./pages/Marketplace";
import DevHub from "./pages/DevHub";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <NotificationProvider>
        <TooltipProvider>
          {/* Notificaciones globales */}
          <Toaster />
          <Sonner />
          <NotificationPanel />

          {/* Router principal TAMV */}
          <BrowserRouter>
            {/* Barras de herramientas contextuales */}
            <ToolbarContainer />
            
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/feed" element={<Feed />} />
              <Route path="/streams" element={<Streams />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/devhub" element={<DevHub />} />
              <Route path="*" element={<NotFound />} />
            </Routes>

            {/* Isabella AI Chat Widget */}
            <IsabellaChatWidget />
          </BrowserRouter>
        </TooltipProvider>
      </NotificationProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
