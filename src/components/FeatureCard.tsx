import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { LucideIcon } from "lucide-react";

interface FeatureCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  comingSoon?: boolean;
}

const FeatureCard = ({ title, description, icon: Icon, gradient, comingSoon }: FeatureCardProps) => {
  const [open, setOpen] = useState(false);

  return (
    <Card className="group hover:shadow-medium transition-all duration-300 border-border/50 hover:border-primary/20">
      <CardContent className="p-6">
        <div className={`w-12 h-12 rounded-lg ${gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        
        <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-muted-foreground mb-4 leading-relaxed">{description}</p>
        
        {comingSoon ? (
          <Button 
            variant="secondary"
            size="sm"
            disabled
            className="w-full"
          >
            Coming Soon
          </Button>
        ) : (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                size="sm"
                className="w-full"
                onClick={() => setOpen(true)}
              >
                Learn More
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>
                  {description}
                </DialogDescription>
              </DialogHeader>
              <div className="text-sm text-muted-foreground">
                More details about {title} will appear here. This includes how it works, benefits, and how to get started.
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
};

export default FeatureCard;