import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useAuth } from "@/hooks/useAuth";
import ImageAnalyzer from "@/components/ImageAnalyzer";

const Dashboard = () => {
  const { email } = useAuth();

  // Placeholder chart data
  const soil = [
    { day: "Mon", moisture: 22 },
    { day: "Tue", moisture: 28 },
    { day: "Wed", moisture: 26 },
    { day: "Thu", moisture: 31 },
    { day: "Fri", moisture: 29 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Dashboard" description="Overview of soil condition, crop health and risks." />
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Spectral Image Analysis</h1>
          <p className="text-muted-foreground">Welcome{email ? `, ${email}` : ""}</p>
        </div>

        {/* Spectral Image Analyzer */}

        <ImageAnalyzer />
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;


