import { useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PhotoUpload from "@/components/PhotoUpload";
import ProcessingModal from "@/components/ProcessingModal";
import PricingModal from "@/components/PricingModal";
import { 
  GraduationCap, 
  User, 
  Home as HomeIcon, 
  History, 
  UserCircle,
  Calculator,
  FlaskConical,
  Globe,
  BookOpen,
  Crown,
  CheckCircle,
  ChevronRight
} from "lucide-react";

export default function Home() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  // Fetch recent questions
  const { data: recentQuestions = [] } = useQuery({
    queryKey: ["/api/questions/history"],
    enabled: !!user,
  });

  const processQuestionMutation = useMutation({
    mutationFn: async ({ file, subject, isBulk }: { file: File; subject?: string; isBulk?: boolean }) => {
      const formData = new FormData();
      formData.append('image', file);
      if (subject) formData.append('subject', subject);
      if (isBulk) formData.append('isBulk', 'true');
      
      const response = await fetch('/api/questions/analyze', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Questions Processed!",
        description: `Successfully processed ${data.questionsProcessed} question(s)`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/questions/history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setIsProcessing(false);
    },
    onError: (error) => {
      setIsProcessing(false);
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Processing Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleImageSelected = (file: File) => {
    setIsProcessing(true);
    processQuestionMutation.mutate({ file });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen shadow-lg relative overflow-hidden">
      {/* Header */}
      <header className="gradient-bg px-6 py-4 text-white relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">MWAKENYA</h1>
              <p className="text-blue-100 text-xs">AI Question Solver</p>
            </div>
          </div>
          <Link href="/profile">
            <Button variant="ghost" size="sm" className="w-8 h-8 bg-white bg-opacity-20 rounded-full p-0" data-testid="button-profile">
              <User className="w-4 h-4" />
            </Button>
          </Link>
        </div>
        
        {/* Question Counter */}
        <div className="mt-4 flex items-center justify-between">
          <div className="question-counter px-4 py-2 rounded-full flex items-center space-x-2 text-sm font-medium">
            <BookOpen className="w-4 h-4" />
            <span data-testid="text-questions-remaining">
              {user?.isPremium ? "Unlimited questions" : `${user?.questionsRemaining || 0}/3 questions left today`}
            </span>
          </div>
          {!user?.isPremium && (
            <Button 
              onClick={() => setShowPricing(true)}
              className="premium-badge px-3 py-1 rounded-full text-xs font-semibold text-white border-none"
              data-testid="button-upgrade"
            >
              Upgrade to Pro
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 py-6 space-y-6 pb-20">
        {/* Photo Upload Section */}
        <section className="animate-fade-in">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-neutral-800 mb-2">Upload Your Question</h2>
            <p className="text-neutral-600">Take a photo or upload an image of any question</p>
          </div>
          
          <PhotoUpload 
            onImageSelected={handleImageSelected}
            disabled={!user?.canAskQuestion}
            questionsRemaining={user?.questionsRemaining || 0}
          />
        </section>

        {/* Features Grid */}
        <section className="animate-slide-up">
          <h3 className="text-lg font-semibold text-neutral-800 mb-4">What we can solve</h3>
          <div className="grid grid-cols-2 gap-4">
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-3">
                  <Calculator className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-neutral-800 text-sm">Mathematics</h4>
                <p className="text-xs text-neutral-500 mt-1">Algebra, Calculus, Geometry</p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center mb-3">
                  <FlaskConical className="w-6 h-6 text-secondary" />
                </div>
                <h4 className="font-semibold text-neutral-800 text-sm">Science</h4>
                <p className="text-xs text-neutral-500 mt-1">Physics, Chemistry, Biology</p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center mb-3">
                  <Globe className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-semibold text-neutral-800 text-sm">Geography</h4>
                <p className="text-xs text-neutral-500 mt-1">World studies, Maps</p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center mb-3">
                  <BookOpen className="w-6 h-6 text-accent" />
                </div>
                <h4 className="font-semibold text-neutral-800 text-sm">Literature</h4>
                <p className="text-xs text-neutral-500 mt-1">Essays, Analysis</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Recent Questions */}
        <section className="animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-neutral-800">Recent Questions</h3>
            <Link href="/history">
              <Button variant="ghost" className="text-primary text-sm font-medium h-auto p-0" data-testid="button-view-all">
                View all
              </Button>
            </Link>
          </div>
          
          <div className="space-y-3">
            {recentQuestions.slice(0, 3).map((question: any) => (
              <Card key={question.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 bg-neutral-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-5 h-5 text-neutral-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-neutral-800 text-sm line-clamp-2" data-testid={`text-question-${question.id}`}>
                        {question.extractedText?.substring(0, 50) || "Processing question..."}...
                      </p>
                      <p className="text-xs text-neutral-500 mt-1">
                        {new Date(question.createdAt).toLocaleDateString()} • {question.subject}
                      </p>
                      <div className="flex items-center mt-2">
                        <div className={`w-2 h-2 rounded-full mr-2 ${
                          question.status === 'completed' ? 'bg-secondary' : 
                          question.status === 'processing' ? 'bg-accent' : 'bg-red-500'
                        }`}></div>
                        <Badge variant="secondary" className="text-xs">
                          {question.status === 'completed' ? 'Solved' : 
                           question.status === 'processing' ? 'Processing' : 'Failed'}
                        </Badge>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {recentQuestions.length === 0 && (
              <Card>
                <CardContent className="p-6 text-center text-neutral-500">
                  <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No questions yet. Upload your first question to get started!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </section>

        {/* Premium Features Banner */}
        {!user?.isPremium && (
          <section className="animate-slide-up">
            <Card className="bg-gradient-to-r from-accent to-orange-500 border-0 text-white">
              <CardContent className="p-6 relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center space-x-2 mb-2">
                    <Crown className="w-5 h-5" />
                    <span className="font-bold text-lg">Go Premium</span>
                  </div>
                  <p className="text-sm text-orange-100 mb-4">Unlock unlimited questions and bulk processing</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center space-x-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-orange-100" />
                      <span>Unlimited daily questions</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-orange-100" />
                      <span>Bulk processing for full pages</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-orange-100" />
                      <span>Priority AI processing</span>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => setShowPricing(true)}
                    className="bg-white text-accent hover:bg-orange-50 font-semibold border-0"
                    data-testid="button-view-plans"
                  >
                    View Plans
                  </Button>
                </div>
                
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-white bg-opacity-10 rounded-full transform translate-x-8 -translate-y-8"></div>
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-white bg-opacity-5 rounded-full transform -translate-x-4 translate-y-4"></div>
              </CardContent>
            </Card>
          </section>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 max-w-md w-full bg-white border-t border-neutral-200 px-6 py-2">
        <div className="flex items-center justify-around">
          <Button variant="ghost" className="flex flex-col items-center py-2 text-primary h-auto" data-testid="button-nav-home">
            <HomeIcon className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">Home</span>
          </Button>
          <Link href="/history">
            <Button variant="ghost" className="flex flex-col items-center py-2 text-neutral-400 h-auto" data-testid="button-nav-history">
              <History className="w-5 h-5 mb-1" />
              <span className="text-xs">History</span>
            </Button>
          </Link>
          <Link href="/profile">
            <Button variant="ghost" className="flex flex-col items-center py-2 text-neutral-400 h-auto" data-testid="button-nav-profile">
              <UserCircle className="w-5 h-5 mb-1" />
              <span className="text-xs">Profile</span>
            </Button>
          </Link>
        </div>
      </nav>

      {/* Modals */}
      <ProcessingModal 
        isProcessing={isProcessing}
        onClose={() => setIsProcessing(false)}
      />
      
      <PricingModal 
        isOpen={showPricing}
        onClose={() => setShowPricing(false)}
        onSelectPlan={(planType) => {
          setShowPricing(false);
          setLocation('/subscribe');
        }}
      />
    </div>
  );
}
