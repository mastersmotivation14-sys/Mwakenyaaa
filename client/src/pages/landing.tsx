import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Camera, Users, Zap, BookOpen, Calculator, FlaskConical, Globe } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="px-6 py-4">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 gradient-bg rounded-full flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-neutral-800">MWAKENYA</h1>
              <p className="text-xs text-neutral-600">AI Question Solver</p>
            </div>
          </div>
          <Button onClick={handleLogin} data-testid="button-login">
            Get Started
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-12 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-4xl font-bold text-neutral-800 leading-tight">
            Solve Any Academic Question with AI
          </h2>
          <p className="text-lg text-neutral-600">
            Take a photo of any question from textbooks, exams, or homework and get detailed, 
            human-like answers instantly. From elementary to PhD level.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" onClick={handleLogin} data-testid="button-get-started" className="gap-2">
              <Camera className="w-5 h-5" />
              Start Solving Questions
            </Button>
            <Button variant="outline" size="lg" data-testid="button-learn-more">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-center text-neutral-800 mb-12">
            Subjects We Cover
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Calculator className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-neutral-800 mb-2">Mathematics</h4>
                <p className="text-sm text-neutral-600">Algebra, Calculus, Geometry, Statistics</p>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <FlaskConical className="w-6 h-6 text-secondary" />
                </div>
                <h4 className="font-semibold text-neutral-800 mb-2">Science</h4>
                <p className="text-sm text-neutral-600">Physics, Chemistry, Biology</p>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-semibold text-neutral-800 mb-2">Geography</h4>
                <p className="text-sm text-neutral-600">World Studies, Maps, Regions</p>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-6 h-6 text-accent" />
                </div>
                <h4 className="font-semibold text-neutral-800 mb-2">Literature</h4>
                <p className="text-sm text-neutral-600">Essays, Analysis, Writing</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-2xl font-bold text-neutral-800 mb-12">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto">
                <Camera className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-neutral-800">1. Take a Photo</h4>
              <p className="text-neutral-600">
                Snap a picture of any question from textbooks, worksheets, or exams
              </p>
            </div>

            <div className="space-y-4">
              <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-neutral-800">2. AI Processing</h4>
              <p className="text-neutral-600">
                Our advanced AI reads and understands your question in seconds
              </p>
            </div>

            <div className="space-y-4">
              <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-neutral-800">3. Get Answer</h4>
              <p className="text-neutral-600">
                Receive detailed, step-by-step solutions just like a human tutor
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-2xl font-bold text-neutral-800 mb-4">Simple, Affordable Pricing</h3>
          <p className="text-neutral-600 mb-12">Start free, upgrade anytime for unlimited access</p>
          
          <div className="grid md:grid-cols-4 gap-6">
            <Card className="border-2 border-neutral-200">
              <CardContent className="p-6 text-center">
                <h4 className="font-semibold text-neutral-800 mb-2">Free</h4>
                <div className="text-2xl font-bold text-neutral-800 mb-4">3 Questions</div>
                <p className="text-sm text-neutral-600">Per day</p>
              </CardContent>
            </Card>

            <Card className="border-2 border-primary bg-blue-50">
              <CardContent className="p-6 text-center">
                <h4 className="font-semibold text-neutral-800 mb-2">Daily</h4>
                <div className="text-2xl font-bold text-primary mb-4">KSH 29</div>
                <p className="text-sm text-neutral-600">24-hour access</p>
              </CardContent>
            </Card>

            <Card className="border-2 border-secondary bg-green-50">
              <CardContent className="p-6 text-center">
                <h4 className="font-semibold text-neutral-800 mb-2">Weekly</h4>
                <div className="text-2xl font-bold text-secondary mb-4">KSH 149</div>
                <p className="text-sm text-neutral-600">7 days unlimited</p>
              </CardContent>
            </Card>

            <Card className="border-2 border-accent bg-amber-50">
              <CardContent className="p-6 text-center">
                <h4 className="font-semibold text-neutral-800 mb-2">Monthly</h4>
                <div className="text-2xl font-bold text-accent mb-4">KSH 299</div>
                <p className="text-sm text-neutral-600">30 days unlimited</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-16 gradient-bg text-white text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h3 className="text-3xl font-bold">Ready to Ace Your Studies?</h3>
          <p className="text-xl text-blue-100">
            Join thousands of students who are already improving their grades with MWAKENYA
          </p>
          <Button 
            size="lg" 
            variant="secondary" 
            onClick={handleLogin}
            data-testid="button-join-now"
            className="gap-2"
          >
            <Users className="w-5 h-5" />
            Join Now - It's Free!
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 bg-neutral-800 text-white text-center">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-8 h-8 gradient-bg rounded-full flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold">MWAKENYA</span>
          </div>
          <p className="text-neutral-400">
            © 2024 MWAKENYA. All rights reserved. Empowering education with AI.
          </p>
        </div>
      </footer>
    </div>
  );
}
