import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import FeatureCard from "@/components/FeatureCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AuthDialog from "@/components/AuthDialog";
import { 
  Cloud, 
  Camera, 
  BarChart3, 
  MessageCircle, 
  Users, 
  Leaf,
  Thermometer,
  Droplets,
  Sun,
  TrendingUp,
  Shield,
  Smartphone
} from "lucide-react";
import heroImage from "@/assets/hero-agriculture.jpg";
import { toast } from "sonner";
import WeatherWidget from "@/components/WeatherWidget";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const { initialized, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  // Auto-redirect admins to the admin dashboard after login
  useEffect(() => {
    if (initialized && isAuthenticated && role === "admin") {
      navigate("/admin", { replace: true });
    }
  }, [initialized, isAuthenticated, role, navigate]);
  const features = [
    {
      title: "Real-time Weather",
      description: "Get accurate weather forecasts, soil conditions, and agricultural alerts tailored for your farm location.",
      icon: Cloud,
      gradient: "bg-gradient-sky",
    },
    {
      title: "Crop Disease Detection",
      description: "AI-powered image analysis to identify diseases, suggest prevention methods, and provide solutions for healthy crops.",
      icon: Camera,
      gradient: "bg-gradient-primary",
    },
    {
      title: "Sensor Monitoring",
      description: "Track soil moisture, pH levels, temperature, and other vital parameters with IoT integration.",
      icon: BarChart3,
      gradient: "bg-gradient-earth",
    },
    {
      title: "Expert Advisory",
      description: "24/7 chat support from agricultural experts with personalized recommendations for your farm.",
      icon: MessageCircle,
      gradient: "bg-gradient-primary",
    },
    {
      title: "Farmer Community",
      description: "Connect with fellow farmers, share experiences, and learn from agricultural best practices.",
      icon: Users,
      gradient: "bg-gradient-earth",
    },
    {
      title: "Smart Analytics",
      description: "Advanced data insights and predictive analytics to optimize your crop yield and farming efficiency.",
      icon: TrendingUp,
      gradient: "bg-gradient-sky",
      comingSoon: true,
    },
  ];

  const stats = [
    { label: "Active Farmers", value: "10K+", icon: Users },
    { label: "Crops Analyzed", value: "1M+", icon: Leaf },
    { label: "Weather Stations", value: "500+", icon: Cloud },
    { label: "Success Rate", value: "95%", icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Home" description="Avani • AI-powered smart farming platform for weather, crop scanning, sensors, and advisory." />
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge variant="secondary" className="w-fit">
                  🌱 Powered by AI & Machine Learning
                </Badge>
                <h1 className="text-4xl lg:text-6xl font-bold text-foreground leading-tight">
                  Smart Farming for{" "}
                  <span className="bg-gradient-primary bg-clip-text text-transparent">
                    Better Harvests
                  </span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  Transform your agricultural practices with AI-powered crop monitoring, 
                  real-time weather insights, and expert guidance. Join thousands of farmers 
                  already maximizing their yields with Avani.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <AuthDialog
                  trigger={
                    <Button size="lg" variant="hero" className="text-lg px-8">
                      Start Free Trial
                    </Button>
                  }
                />
                {false && (
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    Watch Demo
                  </Button>
                )}
              </div>
              
              {/* Quick Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <stat.icon className="h-8 w-8 text-primary mx-auto mb-2" />
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-primary rounded-3xl opacity-20 blur-3xl"></div>
              <img
                src={heroImage}
                alt="Smart farming with technology"
                className="relative rounded-3xl shadow-strong w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Everything You Need for Smart Farming
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Comprehensive agricultural solutions powered by cutting-edge technology 
              and expert knowledge to help you grow more with less effort.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </div>
        </div>
      </section>

      {/* Weather Preview Section */}
      <section id="weather" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Real-time Weather Intelligence
            </h2>
            <p className="text-xl text-muted-foreground">
              Get hyper-local weather data that matters for your crops
            </p>
          </div>
          
          <div id="weather">
            <WeatherWidget />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to Transform Your Farm?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of farmers who are already using Avani to increase their yields 
            and reduce costs through smart agricultural technology.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <AuthDialog
              trigger={
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-lg px-8">
                  Start Your Free Trial
                </Button>
              }
            />
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-lg px-8">
              Contact Sales
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;