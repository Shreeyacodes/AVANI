import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Users, Tractor, BarChart3 } from "lucide-react";

const tiers = [
  {
    name: "Free",
    price: "₹0",
    subtitle: "Get started without any cost",
    cta: "Start for Free",
    icon: Users,
    features: [
      "Access to basic resources and community discussions",
      "Explore farming topics and learn from others",
      "Get started without any cost",
    ],
  },
  {
    name: "GO",
    price: "₹99",
    subtitle: "Great for exploring expert advice",
    cta: "Start for ₹99",
    icon: Users,
    features: [
      "Access to community chat",
      "Connect with other users, share experiences and ask questions",
      "Ideal for beginners",
    ],
  },
  {
    name: "FARMERS GO",
    price: "₹399",
    subtitle: "Reliable, practical guidance for active farmers",
    cta: "Start for ₹399",
    highlight: true,
    icon: Tractor,
    features: [
      "Access to community chat",
      "Farming tips, best practices, and troubleshooting guides",
      "Seasonal crop advisory and pest management insights",
      "Designed for active farmers needing reliable support",
    ],
  },
  {
    name: "PLUS",
    price: "Custom",
    subtitle: "Advanced analytics and tailored strategies",
    cta: "Contact Us for Custom Plan",
    icon: BarChart3,
    badge: "Custom Pricing",
    features: [
      "Customizable features tailored to your farm’s needs",
      "Dedicated expert consultations",
      "Advanced analytics and personalized farming strategies",
      "Flexible plans with scalable tools and services",
      "Ideal for progressive farmers or agri businesses",
    ],
  },
];

const Expert = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEO title="Upgrade • Expert" description="Choose a plan to unlock Expert Mode features." />
      <Navigation />

      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-foreground mb-2">Expert Pricing</h1>
          <p className="text-muted-foreground">Plans tailored for farmers and agriculture enthusiasts</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tiers.map((tier) => (
            <Card key={tier.name} className={tier.highlight ? "border-primary shadow-medium" : ""}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    {tier.icon && <tier.icon className="h-5 w-5 text-primary" />}
                    {tier.name}
                  </span>
                  {tier.badge && <Badge variant="secondary">{tier.badge}</Badge>}
                </CardTitle>
                <div className="text-3xl font-bold">{tier.price}{tier.price !== "Custom" && <span className="text-sm text-muted-foreground font-normal"> / month</span>}</div>
                <p className="text-sm text-muted-foreground">{tier.subtitle}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full" variant={tier.highlight ? "hero" : "default"}>
                  {tier.cta}
                </Button>
                <ul className="space-y-2 text-sm">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary mt-0.5" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Expert;


