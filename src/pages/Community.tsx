import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, CalendarDays } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const Community = () => {
  const { role } = useAuth();
  const posts = [
    { id: "p1", user: "AS", name: "Anita Sharma", title: "Yellowing leaves in wheat", excerpt: "Noticed yellow stripes... any advice?", replies: 6 },
    { id: "p2", user: "RK", name: "Rahul Kumar", title: "Best time to irrigate paddy?", excerpt: "Humidity is high this week...", replies: 3 },
  ];

  const events = [
    { id: "e1", date: "12 Sep", title: "Soil Health Workshop", location: "Nashik" },
    { id: "e2", date: "20 Sep", title: "FPO Meetup", location: "Pune" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Community" description="Join the Avani farmer community to discuss and attend local events." />
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Community</h1>
          <p className="text-muted-foreground">Share experiences and learn from peers</p>
        </div>

        <div className="flex items-center justify-end mb-4">
          {role === "admin" && <Button variant="outline" size="sm">Toggle Edit Mode</Button>}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" /> Discussions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {posts.map((p) => (
                <div key={p.id} className="flex items-start gap-3">
                  <Avatar>
                    <AvatarFallback>{p.user}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold">{p.title}</h3>
                    <p className="text-sm text-muted-foreground">{p.excerpt}</p>
                    <p className="text-xs text-muted-foreground mt-1">By {p.name} • {p.replies} replies</p>
                  </div>
                  <Button variant="outline" size="sm">Open</Button>
                </div>
              ))}
              <Button className="w-full" variant="hero">Start a Discussion</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" /> Local Events
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {events.map((e) => (
                <div key={e.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{e.title}</p>
                    <p className="text-sm text-muted-foreground">{e.location}</p>
                  </div>
                  <Badge className="shrink-0" variant="secondary">{e.date}</Badge>
                </div>
              ))}
              <Button className="w-full" variant="outline">View All Events</Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Community;


