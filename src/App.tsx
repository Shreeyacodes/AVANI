import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import CropScanner from "./pages/CropScanner";
import NotFound from "./pages/NotFound";
import Sensors from "./pages/Sensors";
import Advisory from "./pages/Advisory";
import Community from "./pages/Community";
import { AuthProvider } from "@/hooks/useAuth";
import ScrollToTop from "@/components/ScrollToTop";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import About from "./pages/About";
import RequireAuth from "@/components/RequireAuth";
import Expert from "./pages/Expert";
import Admin from "./pages/Admin";
import Weather from "./pages/Weather";
import Chatbot from "@/components/Chatbot";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/crop-scanner" element={<CropScanner />} />
            <Route path="/sensors" element={<Sensors />} />
            <Route path="/advisory" element={<Advisory />} />
            <Route path="/community" element={<Community />} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/weather" element={<RequireAuth><Weather /></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
            <Route path="/about" element={<About />} />
            <Route path="/expert" element={<Expert />} />
            <Route path="/admin" element={<RequireAuth roles={["admin"]}><Admin /></RequireAuth>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        <Chatbot />
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
