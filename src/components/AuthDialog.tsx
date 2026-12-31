import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useLocation, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";

type AuthDialogProps = {
  trigger: React.ReactNode;
};

const AuthDialog = ({ trigger }: AuthDialogProps) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("signin");
  const [role, setRole] = useState<"admin" | "user">("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as any;
  const redirectTo = location?.state?.from?.pathname || "/dashboard";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{activeTab === "signin" ? "Sign In" : "Create Account"}</DialogTitle>
          <DialogDescription>
            {activeTab === "signin" ? "Welcome back!" : "Join Avani to get started."}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2">
          <TabsList className="w-full">
            <TabsTrigger className="w-1/2" value="signin">Sign In</TabsTrigger>
            <TabsTrigger className="w-1/2" value="signup">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="mt-4">
            <div className="mb-4">
              <Button
                type="button"
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
                onClick={async () => {
                  try {
                    setError(null);
                    setLoading(true);
                    if (isSupabaseConfigured) {
                      const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
                      const { error } = await supabase.auth.signInWithOAuth({
                        provider: 'google',
                        options: { redirectTo: siteUrl },
                      });
                      if (error) throw error;
                    } else {
                      throw new Error('Google sign-in requires Supabase env (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)');
                    }
                  } catch (err: any) {
                    setError(err?.message || 'Google sign-in failed');
                  } finally {
                    setLoading(false);
                  }
                }}
              >
                <FcGoogle />
                Continue with Google
              </Button>
              <div className="my-3 text-center text-xs text-muted-foreground">or</div>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget as HTMLFormElement;
                const email = (form.elements.namedItem("email") as HTMLInputElement)?.value || "";
                setError(null);
                setLoading(true);
                try {
                  if (isSupabaseConfigured) {
                    const password = (form.elements.namedItem("password") as HTMLInputElement)?.value || "";
                    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
                    if (error) throw error;
                    if (data.user) {
                      signIn(email, role);
                      setOpen(false);
                      navigate(redirectTo, { replace: true });
                    }
                  } else {
                    // Mock sign-in
                    await new Promise((r) => setTimeout(r, 500));
                    signIn(email, role);
                    setOpen(false);
                    navigate(redirectTo, { replace: true });
                  }
                } catch (err: any) {
                  setError(err?.message || "Unable to sign in.");
                } finally {
                  setLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="••••••••" required />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button type="button" variant={role === "user" ? "secondary" : "outline"} onClick={() => setRole("user")}>User</Button>
                  <Button type="button" variant={role === "admin" ? "secondary" : "outline"} onClick={() => setRole("admin")}>Admin</Button>
                </div>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in..." : "Sign In"}</Button>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="mt-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget as HTMLFormElement;
                const email = (form.elements.namedItem("signup-email") as HTMLInputElement)?.value || "";
                const password = (form.elements.namedItem("signup-password") as HTMLInputElement)?.value || "";
                setError(null);
                setLoading(true);
                try {
                  if (isSupabaseConfigured) {
                    const { data, error } = await supabase.auth.signUp({ email, password });
                    if (error) throw error;
                    if (data.user) {
                      signIn(email, role);
                      setOpen(false);
                      navigate(redirectTo, { replace: true });
                    }
                  } else {
                    // Mock sign up
                    await new Promise((r) => setTimeout(r, 500));
                    signIn(email, role);
                    setOpen(false);
                    navigate(redirectTo, { replace: true });
                  }
                } catch (err: any) {
                  setError(err?.message || "Unable to sign up.");
                } finally {
                  setLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" type="text" placeholder="Jane Doe" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input id="signup-email" type="email" placeholder="you@example.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <Input id="signup-password" type="password" placeholder="••••••••" required />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Creating..." : "Create Account"}</Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default AuthDialog;


