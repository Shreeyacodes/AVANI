import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const Profile = () => {
  const { email } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Profile" description="Manage your profile and farm preferences." />
      <Navigation />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input placeholder="Your Name" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={email ?? ""} readOnly />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Farm Location</Label>
                <Input placeholder="City, State" />
              </div>
              <div className="space-y-2">
                <Label>Primary Crop</Label>
                <Input placeholder="e.g., Wheat" />
              </div>
            </div>
            <Button className="mt-2">Save</Button>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default Profile;


