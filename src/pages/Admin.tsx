import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type AdminUser = {
  id: string;
  email: string;
  role: "farmer" | "agronomist" | "expert" | "user" | "technician" | "researcher";
  status: "active" | "suspended";
};

const Admin = () => {
  const [users, setUsers] = useState<AdminUser[]>([{
    id: "u1",
    email: "farmer@example.com",
    role: "user",
    status: "active"
  }]);
  const [search, setSearch] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const filteredUsers = useMemo(() => users.filter(u => u.email.toLowerCase().includes(search.toLowerCase())), [users, search]);

  const addUser = () => {
    if (!newUserEmail.trim()) {
      toast.error("Enter an email");
      return;
    }
    const exists = users.some(u => u.email.toLowerCase() === newUserEmail.toLowerCase());
    if (exists) {
      toast.error("User already exists");
      return;
    }
    const user: AdminUser = { id: crypto.randomUUID(), email: newUserEmail.trim(), role: "user", status: "active" };
    setUsers(prev => [user, ...prev]);
    setNewUserEmail("");
    toast.success("User added");
  };

  const suspendUser = (id: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === "active" ? "suspended" : "active" } : u));
    toast.message("Status updated");
  };

  const removeUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    toast.success("User removed");
  };
  return (
    <div className="min-h-screen bg-background">
      <SEO title="Admin" description="Admin dashboard for managing users, devices, models, and more." />
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage platform operations and oversight</p>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="flex flex-wrap gap-2">
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="sensors">Sensors</TabsTrigger>
            <TabsTrigger value="models">Models</TabsTrigger>
            <TabsTrigger value="images">Image Data</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
            <TabsTrigger value="billing">Subscriptions</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3 flex-wrap">
                  <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users…" className="max-w-sm" />
                  <Input value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} placeholder="Add user by email" className="max-w-sm" />
                  <Button onClick={addUser}>Add User</Button>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map(u => (
                      <TableRow key={u.id}>
                        <TableCell>{u.email}</TableCell>
                        <TableCell><Badge>{u.role}</Badge></TableCell>
                        <TableCell>
                          <Badge variant={u.status === "active" ? "secondary" : "destructive"}>{u.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button size="sm" variant="outline" onClick={() => suspendUser(u.id)}>{u.status === "active" ? "Suspend" : "Activate"}</Button>
                          <Button size="sm" variant="ghost" onClick={() => removeUser(u.id)}>Remove</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sensors">
            <Card>
              <CardHeader>
                <CardTitle>Sensor & Device Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <SensorAdminPanel />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="models">
            <Card>
              <CardHeader>
                <CardTitle>Model & AI Monitoring</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ModelAdminPanel />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="images">
            <Card>
              <CardHeader>
                <CardTitle>Image & Spectral Data</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <ImageAdminPanel />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts">
            <Card>
              <CardHeader>
                <CardTitle>Alerts & Notifications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <AlertsAdminPanel />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights">
            <Card>
              <CardHeader>
                <CardTitle>Insights & Reporting</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <InsightsAdminPanel />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="community">
            <Card>
              <CardHeader>
                <CardTitle>Community Moderation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <CommunityAdminPanel />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing">
            <Card>
              <CardHeader>
                <CardTitle>Subscriptions & Payments</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <BillingAdminPanel />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>System Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <SettingsAdminPanel />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
};

export default Admin;

// Local component: Sensor admin panel (register, health, logs)
const SensorAdminPanel = () => {
  const [sensorId, setSensorId] = useState("");
  const [logsOpen, setLogsOpen] = useState(false);
  const [logNotes, setLogNotes] = useState("");
  const [onlineCount, setOnlineCount] = useState(128);
  const [faultyCount, setFaultyCount] = useState(7);

  const registerDevice = () => {
    if (!sensorId.trim()) {
      toast.error("Enter a Sensor ID");
      return;
    }
    setOnlineCount((c) => c + 1);
    toast.success(`Registered sensor ${sensorId}`);
    setSensorId("");
  };

  const flagFaulty = () => {
    setFaultyCount((c) => c + 1);
    toast.message("Reading flagged for review");
  };

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Register Device</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="sensor-id">Sensor ID</Label>
          <Input id="sensor-id" value={sensorId} onChange={(e) => setSensorId(e.target.value)} placeholder="ABC-123" />
          <Button className="w-full" onClick={registerDevice}>Register</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Overall Health</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm text-muted-foreground">
          <div>Online sensors: {onlineCount}</div>
          <div>Avg reporting delay: 2.1m</div>
          <div>Faulty readings flagged: {faultyCount}</div>
          <Button variant="outline" onClick={flagFaulty} className="mt-2 w-full">Flag Inconsistent Reading</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Data Review</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="outline" className="w-full" onClick={() => setLogsOpen(true)}>View Logs</Button>
          <Dialog open={logsOpen} onOpenChange={setLogsOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Sensor Data Logs</DialogTitle>
                <DialogDescription>Enter a note and export if needed.</DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <Textarea className="bg-popover" placeholder="Admin notes..." value={logNotes} onChange={(e) => setLogNotes(e.target.value)} />
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => { navigator.clipboard.writeText("Exported log stub"); toast.success("Exported"); }}>Export</Button>
                  <Button onClick={() => setLogsOpen(false)}>Close</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
};

// Local component: Model admin panel (list, upload, validate, retrain)
const ModelAdminPanel = () => {
  const [models, setModels] = useState<{ id: string; name: string; metric: string }[]>([
    { id: "m1", name: "LSTM Weather v1.4", metric: "acc 0.91" },
    { id: "m2", name: "CNN Disease v2.2", metric: "f1 0.88" },
  ]);
  const [file, setFile] = useState<File | null>(null);

  const upload = async () => {
    if (!file) { toast.error("Choose a model file"); return; }
    const id = crypto.randomUUID();
    setModels(prev => [{ id, name: file.name, metric: "pending" }, ...prev]);
    toast.success("Model uploaded");
    setFile(null);
  };

  const validate = () => {
    toast.message("Validation started");
    setTimeout(() => toast.success("Validation complete"), 1000);
  };

  const retrain = () => {
    toast.message("Retraining queued");
  };

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Models</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          {models.map(m => (
            <div key={m.id} className="flex items-center justify-between">
              <span>{m.name}</span>
              <Badge variant="secondary">{m.metric}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload New Version</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <Button className="w-full" onClick={upload}>Upload</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Retraining</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="outline" className="w-full" onClick={validate}>Validate</Button>
          <Button className="w-full" onClick={retrain}>Trigger Retrain</Button>
        </CardContent>
      </Card>
    </div>
  );
};

// Local component: Image data upload panel
const ImageAdminPanel = () => {
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async () => {
    if (!files || files.length === 0) { toast.error("Select files to upload"); return; }
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      setFiles(null);
      toast.success("Images queued for review");
    }, 800);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-3 flex-wrap items-center">
        <Input type="file" multiple className="max-w-md" onChange={(e) => setFiles(e.target.files)} />
        <Button onClick={upload} disabled={uploading}>{uploading ? "Uploading..." : "Upload"}</Button>
      </div>
      <div className="text-sm text-muted-foreground">Guidelines: min 1024px, PNG/JPEG, geo-tag optional</div>
      {files && files.length > 0 && (
        <div className="text-xs text-muted-foreground">Selected: {Array.from(files).map(f => f.name).join(", ")}</div>
      )}
    </div>
  );
};

// Local component: Alerts admin panel
const AlertsAdminPanel = () => {
  const [soilThreshold, setSoilThreshold] = useState("18%");
  const [levelsOpen, setLevelsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const save = () => {
    toast.success("Global alert rules saved");
  };

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Global Rules</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="soil-threshold">Soil moisture threshold</Label>
          <Input id="soil-threshold" value={soilThreshold} onChange={(e) => setSoilThreshold(e.target.value)} placeholder="e.g., 18%" />
          <Button className="w-full" onClick={save}>Save</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Alert Levels</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div>Info • Warning • Critical</div>
          <Button variant="outline" className="w-full" onClick={() => setLevelsOpen(true)}>Configure</Button>
          <Dialog open={levelsOpen} onOpenChange={setLevelsOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Configure Levels</DialogTitle>
                <DialogDescription>Define thresholds and recipients per level.</DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <Input placeholder="Info threshold" />
                <Input placeholder="Warning threshold" />
                <Input placeholder="Critical threshold" />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setLevelsOpen(false)}>Cancel</Button>
                  <Button onClick={() => { toast.success("Levels saved"); setLevelsOpen(false); }}>Save</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">History</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="w-full" onClick={() => setHistoryOpen(true)}>View History</Button>
          <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Alert History</DialogTitle>
                <DialogDescription>Recent platform-wide alerts</DialogDescription>
              </DialogHeader>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div>2025-09-10 10:12 • Soil moisture below 18% in Nashik</div>
                <div>2025-09-09 17:03 • High wind speed in Pune</div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
};

// Local component: Insights panel
const InsightsAdminPanel = () => {
  const [generating, setGenerating] = useState(false);
  const generate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      navigator.clipboard.writeText("Report export stub");
      toast.success("Report generated and copied");
    }, 900);
  };
  return (
    <div className="space-y-2 text-sm text-muted-foreground">
      <div>Generate performance reports • Aggregated crop trends • Export risk zones</div>
      <Button className="w-full md:w-auto" onClick={generate} disabled={generating}>{generating ? "Generating…" : "Generate Report"}</Button>
    </div>
  );
};

// Local component: Community moderation panel
const CommunityAdminPanel = () => {
  const [flagged] = useState([
    { id: "p1", title: "Buy cheap seeds!!!", reason: "spam" },
    { id: "p2", title: "Off-topic link", reason: "off-topic" },
  ]);
  const [experts, setExperts] = useState([
    { id: "e1", name: "Dr. Rao", active: true },
    { id: "e2", name: "A. Patel", active: false },
  ]);

  const removePost = (id: string) => {
    toast.success(`Post ${id} removed`);
  };
  const keepPost = (id: string) => {
    toast.message(`Post ${id} kept`);
  };
  const toggleExpert = (id: string) => {
    setExperts(prev => prev.map(e => e.id === id ? { ...e, active: !e.active } : e));
  };

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Flagged Posts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {flagged.map(f => (
            <div key={f.id} className="flex items-center justify-between">
              <div>
                <div className="font-medium">{f.title}</div>
                <div className="text-muted-foreground">Reason: {f.reason}</div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="destructive" onClick={() => removePost(f.id)}>Remove</Button>
                <Button size="sm" variant="outline" onClick={() => keepPost(f.id)}>Keep</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Experts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {experts.map(ex => (
            <div key={ex.id} className="flex items-center justify-between">
              <div className="font-medium">{ex.name}</div>
              <div className="flex items-center gap-2">
                <Badge variant={ex.active ? 'success' : 'secondary'}>{ex.active ? 'active' : 'inactive'}</Badge>
                <Button size="sm" variant="outline" onClick={() => toggleExpert(ex.id)}>{ex.active ? 'Disable' : 'Enable'}</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

// Local component: Billing panel
const BillingAdminPanel = () => {
  const [plans, setPlans] = useState([
    { id: 'free', name: 'Free', price: 0 },
    { id: 'go', name: 'Go', price: 399 },
    { id: 'plus', name: 'Plus', price: 1999 },
  ]);
  const [promoOpen, setPromoOpen] = useState(false);
  const [promo, setPromo] = useState('');

  const pushPromo = () => {
    if (!promo.trim()) { toast.error('Enter a code'); return; }
    toast.success(`Promotion ${promo} applied`);
    setPromo('');
    setPromoOpen(false);
  };

  return (
    <div className="space-y-3 text-sm text-muted-foreground">
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Plans</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {plans.map(p => (
              <div key={p.id} className="flex items-center justify-between">
                <div className="font-medium">{p.name}</div>
                <Badge variant="secondary">₹{p.price}/mo</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>Last 5 payments (stub)</div>
            <Button variant="outline" className="w-full">Open Billing Console</Button>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => setPromoOpen(true)}>Create Promotion</Button>
        <Dialog open={promoOpen} onOpenChange={setPromoOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Promotion</DialogTitle>
              <DialogDescription>Issue a promo code or trial extension.</DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Input placeholder="PROMO2025" value={promo} onChange={(e) => setPromo(e.target.value)} />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setPromoOpen(false)}>Cancel</Button>
                <Button onClick={pushPromo}>Create</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

// Local component: Settings panel
const SettingsAdminPanel = () => {
  const [cron, setCron] = useState("0 3 * * 1");
  const [ingestSchedule, setIngestSchedule] = useState("hourly");
  const save = () => {
    toast.success("Settings saved");
  };
  return (
    <div className="space-y-3">
      <Label htmlFor="retrain-cron">Retraining schedule (cron)</Label>
      <Input id="retrain-cron" value={cron} onChange={(e) => setCron(e.target.value)} className="max-w-sm" />
      <Label htmlFor="ingest">Data ingestion schedule</Label>
      <Input id="ingest" value={ingestSchedule} onChange={(e) => setIngestSchedule(e.target.value)} className="max-w-sm" />
      <Button className="w-full md:w-auto" onClick={save}>Save Settings</Button>
    </div>
  );
};


