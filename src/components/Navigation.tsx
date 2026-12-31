import { useState } from "react";
import { Button } from "@/components/ui/button";
import AuthDialog from "@/components/AuthDialog";
import { Menu, X, Cloud, Sprout, Users, User, BarChart3, Camera, MessageSquare, Info, Shield, Scan } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isAuthenticated, email, role, signOut } = useAuth();

  const mainNavItems = [
    { name: "Weather", icon: Cloud, href: "/weather" },
    { name: "Crop Disease Detection", icon: Camera, href: "/crop-scanner" },
    { name: "Sensors", icon: BarChart3, href: "/sensors" },
    { name: "Spectral Image Analysis", icon: Scan, href: "/dashboard" },
  ];
  const moreNavItems = [
    { name: "Advisory", icon: MessageSquare, href: "/advisory" },
    { name: "Community", icon: Users, href: "/community" },
    { name: "Profile", icon: User, href: "/profile" },
    { name: "About", icon: Info, href: "/about" },
    ...(role === "admin" ? [{ name: "Admin", icon: Shield, href: "/admin" }] : []),
  ];

  return (
    <nav className="bg-card/95 backdrop-blur-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Sprout className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Avani
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {mainNavItems.map((item) => (
              <Button
                key={item.name}
                variant="ghost"
                size="sm"
                className="flex items-center space-x-2 text-muted-foreground hover:text-primary"
                asChild
              >
                <Link to={item.href} onClick={(e) => {
                  if (item.href.startsWith('/#')) {
                    e.preventDefault();
                    const id = item.href.split('#')[1];
                    const el = document.getElementById(id);
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      history.replaceState(null, '', `/#${id}`);
                    } else {
                      // Fallback navigate to home then scroll
                      window.location.href = `/#${id}`;
                    }
                  }
                }}>
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              </Button>
            ))}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                  More
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {moreNavItems.map((item) => (
                  <DropdownMenuItem key={item.name} asChild>
                    <Link to={item.href}>
                      <item.icon className="h-4 w-4 mr-2" />
                      {item.name}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-muted-foreground">{role?.toUpperCase()} • {email}</span>
                <Button variant="outline" size="sm" onClick={signOut}>Sign Out</Button>
              </>
            ) : (
              <>
                <AuthDialog
                  trigger={
                    <Button variant="ghost" size="sm">
                      Sign In
                    </Button>
                  }
                />
                <AuthDialog
                  trigger={
                    <Button size="sm" className="bg-gradient-primary hover:opacity-90">
                      Get Started
                    </Button>
                  }
                />
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-2">
              {[...mainNavItems, ...moreNavItems].map((item) => (
                <Button
                  key={item.name}
                  variant="ghost"
                  className="justify-start space-x-2"
                  asChild
                >
                  <Link to={item.href} onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    if (item.href.startsWith('/#')) {
                      e.preventDefault();
                      const id = item.href.split('#')[1];
                      const el = document.getElementById(id);
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        history.replaceState(null, '', `/#${id}`);
                      } else {
                        window.location.href = `/#${id}`;
                      }
                    }
                  }}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                </Button>
              ))}
              <div className="pt-2 space-y-2">
                {isAuthenticated ? (
                  <Button variant="outline" className="w-full justify-start" onClick={() => { signOut(); setIsMobileMenuOpen(false); }}>
                    Sign Out
                  </Button>
                ) : (
                  <>
                    <AuthDialog
                      trigger={
                        <Button variant="ghost" className="w-full justify-start">
                          Sign In
                        </Button>
                      }
                    />
                    <AuthDialog
                      trigger={
                        <Button className="w-full bg-gradient-primary hover:opacity-90">
                          Get Started
                        </Button>
                      }
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;