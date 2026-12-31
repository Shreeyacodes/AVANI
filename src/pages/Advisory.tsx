import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Droplet, Sprout, Bell } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const Advisory = () => {
  const { role } = useAuth();
  const advisories = [
    { id: "irrigation", title: "Irrigation Advice", icon: Droplet, detail: "Water 12-15mm in next 24h", severity: "info" },
    { id: "fertilizer", title: "Fertilizer Schedule", icon: Sprout, detail: "Apply NPK 10-26-26 at 40kg/acre", severity: "warning" },
    { id: "pest", title: "Pest Alert", icon: Bell, detail: "Aphid risk detected in your area", severity: "destructive" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Advisory" description="Personalized agronomy advice, tasks, and alerts for your farm." />
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Advisory</h1>
          <p className="text-muted-foreground">Personalized agronomy tips and alerts</p>
        </div>

        <div className="flex items-center justify-end mb-4">
          {role === "admin" && <Button variant="outline" size="sm">Toggle Edit Mode</Button>}
        </div>
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Upcoming Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <CalendarDays className="h-5 w-5 text-primary" />
                <p className="text-sm text-muted-foreground">Next 7 days schedule</p>
              </div>
              <Button variant="outline" size="sm">View Calendar</Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {advisories.map((a) => (
            <Card key={a.id} className="group hover:shadow-medium transition-all">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 rounded-full bg-primary/10">
                    <a.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{a.title}</h3>
                      <Badge variant={a.severity as any}>{a.severity}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">{a.detail}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-end gap-3">
                  <Button variant="ghost" size="sm">Dismiss</Button>
                  <Button variant="outline" size="sm">View details</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Advisory;


