
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEO title="About" description="About Avani – AI-powered agriculture for better yields." />
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        {/* About Us */}
        <Card>
          <CardHeader>
            <CardTitle>About Us</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              We are building the next generation of AI-powered agriculture solutions to help farmers, researchers, and
              agribusinesses make smarter decisions. Our platform combines multispectral/hyperspectral imaging, IoT
              sensor data, and machine learning models to monitor:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Crop health in real time</li>
              <li>Soil conditions and nutrient balance</li>
              <li>Pest and disease risks before they spread</li>
            </ul>
            <p className="text-foreground font-medium">Our mission is simple:</p>
            <p>
              Empower agriculture with data-driven insights that improve yield, reduce costs, and protect the
              environment.
            </p>
            <p>
              By blending advanced imaging with AI analytics, we help farmers transform raw data into actionable
              recommendations, ensuring more sustainable and profitable farming.
            </p>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardHeader>
            <CardTitle>Get in Touch</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>
                Have questions, partnership ideas, or want to try our platform? We’d love to hear from you!
              </p>
              <p>
                <span className="text-foreground font-medium">Email:</span> support@example.com
              </p>
              <p>
                <span className="text-foreground font-medium">Phone/WhatsApp:</span> +1 (234) 567-890
              </p>
              <p>
                <span className="text-foreground font-medium">Office:</span> Vidyalankar Institute of Technology, Mumbai
              </p>
              <p>Or fill out our contact form and our team will get back to you within 24 hours.</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
              }}
              className="space-y-4"
            >
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Name</Label>
                  <Input id="contact-name" placeholder="Your name" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input id="contact-email" type="email" placeholder="you@example.com" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea id="contact-message" placeholder="How can we help?" rows={5} required />
              </div>
              <Button type="submit" className="w-full md:w-auto">Send Message</Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default About;


