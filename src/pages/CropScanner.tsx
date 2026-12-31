import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Camera, Upload, Leaf, Bug, ArrowLeft, Sparkles, Users, AlertTriangle, CheckCircle,
  Apple, Carrot, Wheat, Sun, Sprout, Flower2, Circle
} from "lucide-react";
import Navigation from "@/components/Navigation";
import { useNavigate } from "react-router-dom";

const CropScanner = () => {
  const navigate = useNavigate();
  const [scanMode, setScanMode] = useState<'standard' | 'expert'>('standard');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<{
    confidence: number;
    diagnosis: string;
    severity: string;
    treatment: string;
    prevention: string;
    description: string;
    affectedArea: string;
    lifecycle: string;
    crop: string;
    disease: string;
  } | null>(null);
  const [expertDialogOpen, setExpertDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const detectionCategories = [
    {
      id: 'diseases',
      title: 'Crop Diseases',
      description: 'Identify fungal, bacterial, and viral diseases',
      icon: Leaf,
      gradient: 'bg-gradient-to-r from-red-500 to-red-600'
    },
    {
      id: 'pests',
      title: 'Farm Insects',
      description: 'Identify harmful pests and beneficial insects',
      icon: Bug,
      gradient: 'bg-gradient-to-r from-green-500 to-green-600'
    }
  ];

  const cropFamilies = [
    "Don't Know",
    "Cereals (Rice, Wheat, Corn)",
    "Legumes (Beans, Peas, Lentils)",
    "Vegetables (Tomato, Potato, Onion)",
    "Fruits (Apple, Orange, Banana)",
    "Cash Crops (Cotton, Sugarcane)",
    "Spices & Herbs"
  ];

  const cropDiseases = [
    { crop: "Apple", icon: Apple, diseases: ["Apple Scab"], color: "bg-red-50 border-red-200", iconColor: "text-red-600" },
    { crop: "Celery", icon: Carrot, diseases: ["Septoria"], color: "bg-green-50 border-green-200", iconColor: "text-green-600" },
    { crop: "Rapeseed", icon: Circle, diseases: ["White rot"], color: "bg-yellow-50 border-yellow-200", iconColor: "text-yellow-600" },
    { crop: "Winter Wheat", icon: Wheat, diseases: ["Septoria tritici blotch"], color: "bg-amber-50 border-amber-200", iconColor: "text-amber-600" },
    { crop: "Sunflowers", icon: Sun, diseases: ["White mold"], color: "bg-orange-50 border-orange-200", iconColor: "text-orange-600" },
    { crop: "Asparagus", icon: Sprout, diseases: ["Leaf Spot"], color: "bg-emerald-50 border-emerald-200", iconColor: "text-emerald-600" },
    { crop: "Endive", icon: Leaf, diseases: ["White mold"], color: "bg-lime-50 border-lime-200", iconColor: "text-lime-600" },
    { crop: "Tulip", icon: Flower2, diseases: ["Botrytis"], color: "bg-pink-50 border-pink-200", iconColor: "text-pink-600" },
    { crop: "Coriander", icon: Leaf, diseases: ["Septoria"], color: "bg-teal-50 border-teal-200", iconColor: "text-teal-600" },
    { crop: "Lettuce", icon: Leaf, diseases: ["Downey mildew", "White mold"], color: "bg-cyan-50 border-cyan-200", iconColor: "text-cyan-600" }
  ];

  // --- Mock pilot data for testing ---
  const pilotDiseaseData = [
    {
      id: "apple_scab",
      crop: "Apple",
      disease: "Apple Scab",
      confidence: 87,
      severity: "Medium",
      description: "Apple scab is a common fungal disease that affects apple trees. It causes dark, scabby lesions on leaves and fruit.",
      treatment: "Apply fungicide spray containing myclobutanil or captan. Remove fallen leaves in autumn to reduce overwintering spores.",
      prevention: "Plant resistant varieties, ensure good air circulation, and avoid overhead watering during the growing season.",
      affectedArea: "Leaves and fruit",
      lifecycle: "Spores overwinter in fallen leaves and spread in spring during wet conditions"
    },
    {
      id: "tomato_blight",
      crop: "Tomato",
      disease: "Early Blight",
      confidence: 92,
      severity: "High",
      description: "Early blight is a fungal disease that causes dark spots with concentric rings on tomato leaves and stems.",
      treatment: "Remove infected leaves immediately and apply copper-based fungicide. Increase air circulation around plants.",
      prevention: "Use drip irrigation, avoid overhead watering, and practice crop rotation. Space plants properly for good air flow.",
      affectedArea: "Leaves, stems, and fruit",
      lifecycle: "Fungus survives in soil and plant debris, spreads through water splashes and wind"
    },
    {
      id: "wheat_rust",
      crop: "Wheat",
      disease: "Rust Disease",
      confidence: 78,
      severity: "Low",
      description: "Wheat rust appears as orange or yellow pustules on leaves and stems, reducing photosynthesis and yield.",
      treatment: "Monitor closely and apply preventive fungicide treatment. Consider resistant varieties for next planting season.",
      prevention: "Plant rust-resistant varieties, avoid excessive nitrogen fertilization, and maintain proper plant spacing.",
      affectedArea: "Leaves and stems",
      lifecycle: "Spores spread by wind and rain, multiple generations per growing season"
    }
  ];

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setSelectedImage(file);
  };

  const guessCropFromFilename = (filename: string): string => {
    const lowerFilename = filename.toLowerCase();
    if (lowerFilename.includes('apple')) return 'Apple';
    if (lowerFilename.includes('tomato')) return 'Tomato';
    if (lowerFilename.includes('wheat')) return 'Wheat';
    if (lowerFilename.includes('potato')) return 'Potato';
    if (lowerFilename.includes('corn')) return 'Corn';
    if (lowerFilename.includes('lettuce')) return 'Lettuce';
    if (lowerFilename.includes('sunflower')) return 'Sunflower';
    return 'Apple';
  };

  const handleScan = async () => {
    if (!selectedImage) return;
    setIsAnalyzing(true);

    setTimeout(() => {
      const guessedCrop = guessCropFromFilename(selectedImage.name);
      const cropDisease = pilotDiseaseData.find(disease =>
        disease.crop.toLowerCase() === guessedCrop.toLowerCase()
      ) || pilotDiseaseData[0];

      setResults({
        confidence: cropDisease.confidence,
        diagnosis: `${cropDisease.disease} (${cropDisease.crop})`,
        severity: cropDisease.severity,
        treatment: cropDisease.treatment,
        prevention: cropDisease.prevention,
        description: cropDisease.description,
        affectedArea: cropDisease.affectedArea,
        lifecycle: cropDisease.lifecycle,
        crop: cropDisease.crop,
        disease: cropDisease.disease
      });

      setIsAnalyzing(false);
    }, 3000);
  };

  // --- Results Screen ---
  if (results) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Button variant="ghost" onClick={() => setResults(null)} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Scanner
          </Button>

          <Card className="shadow-medium">
            <CardHeader className="text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="p-3 rounded-full bg-destructive/10">
                  <AlertTriangle className="h-8 w-8 text-destructive" />
                </div>
              </div>
              <CardTitle className="text-2xl">Analysis Results</CardTitle>
              <Badge variant="secondary" className="w-fit mx-auto">
                {results.confidence}% Confidence
              </Badge>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Diagnosis</h3>
                  <p className="text-destructive font-medium">{results.diagnosis}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Severity</h3>
                  <Badge>{results.severity}</Badge>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-2">Description</h3>
                <p className="text-muted-foreground">{results.description}</p>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Affected Area</h3>
                  <p className="text-muted-foreground">{results.affectedArea}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Disease Lifecycle</h3>
                  <p className="text-muted-foreground">{results.lifecycle}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-2">Recommended Treatment</h3>
                <p className="text-muted-foreground">{results.treatment}</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Prevention Tips</h3>
                <p className="text-muted-foreground">{results.prevention}</p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button variant="hero" className="flex-1" onClick={() => setResults(null)}>Scan Another Crop</Button>
                <Button variant="outline" className="flex-1">
                  <Users className="h-4 w-4 mr-2" /> Ask Community
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // --- Scanner Screen ---
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Crop Disease Detection</h1>
          <p className="text-muted-foreground">AI powered crop disease detection, prevention and solution</p>
        </div>

        {/* Mode Selection */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <Card
            className={`cursor-pointer border-2 transition-all ${scanMode === 'standard'
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'}`}
            onClick={() => setScanMode('standard')}
          >
            <CardContent className="p-6 flex items-center space-x-3">
              <Sparkles className="h-6 w-6 text-primary" />
              <div>
                <h3 className="font-semibold">Standard Mode</h3>
                <p className="text-sm text-muted-foreground">Quick and easy crop diagnosis</p>
              </div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer border-2 transition-all ${scanMode === 'expert'
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'}`}
            onClick={() => { setScanMode('expert'); navigate('/expert'); }}
          >
            <CardContent className="p-6 flex items-center space-x-3">
              <Badge variant="secondary" className="text-xs">EXP</Badge>
              <div>
                <h3 className="font-semibold">Expert Mode</h3>
                <p className="text-sm text-muted-foreground">Detailed analysis with parameters</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Image Upload */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-4 rounded-full bg-primary/10">
              <Camera className="h-12 w-12 text-primary" />
            </div>
            <CardTitle>Crop Disease Detector</CardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              The crop disease detector is AI-powered to identify diseases, suggest prevention methods,
              and provide solutions for healthy crops.
            </p>
          </CardHeader>

          <CardContent>
            <div className="border-2 border-dashed p-8 text-center">
              {selectedImage ? (
                <div className="space-y-4">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
                  <p className="text-green-600 font-medium">Image ready for analysis</p>
                  <p className="text-sm text-muted-foreground">{selectedImage.name}</p>
                  <div className="flex gap-3 justify-center">
                    <Button variant="hero" onClick={handleScan} disabled={isAnalyzing}>
                      {isAnalyzing ? "Analyzing..." : "Analyze Crop"}
                    </Button>
                    <Button variant="outline" onClick={() => setSelectedImage(null)}>
                      Choose Different Image
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-center space-x-4">
                    <Camera className="h-8 w-8 text-muted-foreground" />
                    <Upload className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-lg font-medium mb-2">Upload Crop Image</p>
                    <p className="text-muted-foreground text-sm mb-4">Take a clear photo of the affected crop area</p>
                  </div>
                  <div className="flex gap-3 justify-center">
                    <Button variant="hero" asChild>
                      <label className="cursor-pointer">
                        <Camera className="h-4 w-4 mr-2" /> Take Photo
                        <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
                      </label>
                    </Button>
                    <Button variant="outline" asChild>
                      <label className="cursor-pointer">
                        <Upload className="h-4 w-4 mr-2" /> Upload Image
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} ref={fileInputRef} />
                      </label>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Supported Crops */}
        <div className="mt-12">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold">Supported Crops for Disease Detection</h2>
            <p className="text-muted-foreground">We currently support disease detection for these selected crops only.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {cropDiseases.map((item, index) => (
              <Card key={index} className={`${item.color} border-2 hover:shadow-md cursor-pointer`}>
                <CardContent className="p-4 text-center">
                  <div className="flex flex-col items-center space-y-3">
                    <div className="p-3 rounded-full bg-white shadow">
                      <item.icon className={`h-6 w-6 ${item.iconColor}`} />
                    </div>
                    <h3 className="font-semibold text-sm">{item.crop}</h3>
                    {item.diseases.map((disease, i) => (
                      <p key={i} className="text-xs text-muted-foreground">{disease}</p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Community */}
        <Card className="mt-8 bg-gradient-to-r from-green-500 to-green-700 text-white">
          <CardContent className="p-6 text-center">
            <Users className="h-8 w-8 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Join the Community</h3>
            <p className="mb-4 opacity-90">Connect with other farmers and share your crop health experiences</p>
            <Button variant="secondary" size="lg" onClick={() => navigate('/community')}>Visit Community</Button>
          </CardContent>
        </Card>
      </div>

      {/* Expert Mode Subscription Dialog */}
      <Dialog open={expertDialogOpen} onOpenChange={setExpertDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Expert Mode</DialogTitle>
            <DialogDescription>
              Unlock detailed analysis, batch scans, and priority support.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Choose a plan to continue:</p>
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={() => setExpertDialogOpen(false)} variant="outline">Monthly</Button>
              <Button onClick={() => setExpertDialogOpen(false)} variant="hero">Annual</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CropScanner;