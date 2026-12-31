import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { ThermometerSun, Droplets, Wind, Gauge } from "lucide-react";

const Sensors = () => {
  const { role } = useAuth();
  const sensors = [
    { id: "soil", name: "Soil Moisture", icon: Droplets, status: "Online", value: "28%", color: "bg-blue-500" },
    { id: "temp", name: "Air Temperature", icon: ThermometerSun, status: "Online", value: "24.3°C", color: "bg-amber-500" },
    { id: "wind", name: "Wind Speed", icon: Wind, status: "Offline", value: "—", color: "bg-cyan-500" },
    { id: "ph", name: "Soil pH", icon: Gauge, status: "Online", value: "6.4 pH", color: "bg-emerald-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Sensors" description="Monitor soil, weather, and device telemetry with Avani sensors." />
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Sensors</h1>
          <p className="text-muted-foreground">Live field telemetry and device status</p>
        </div>

        <div className="flex items-center justify-end mb-4">
          {role === "admin" && <Button variant="outline" size="sm">Toggle Edit Mode</Button>}
        </div>
        <div className="grid gap-4">
          {sensors.map((s) => (
            <Card key={s.id} className="group hover:shadow-medium transition-all">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-full ${s.color} shadow-soft`}>
                    <s.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{s.name}</h3>
                      <Badge variant={s.status === "Online" ? "success" : "destructive"}>{s.status}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">Current reading</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-2xl font-bold">{s.value}</p>
                  <Button variant="outline" size="sm">View details</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-8 bg-gradient-primary text-primary-foreground">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">Add New Sensor</h3>
            <p className="mb-4 opacity-90">Pair additional devices to expand your coverage</p>
            <Button variant="secondary" size="lg">Pair Device</Button>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default Sensors;


