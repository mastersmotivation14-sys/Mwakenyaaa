import { useState, useEffect } from "react";
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Crown, CheckCircle, Loader2 } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ planType, amount }: { planType: string; amount: number }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}?payment=success`,
      },
    });

    setIsProcessing(false);

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: "You are now premium! Enjoy unlimited questions.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing}
        className="w-full"
        data-testid="button-submit-payment"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          `Subscribe for KSH ${amount}`
        )}
      </Button>
    </form>
  );
};

export default function Subscribe() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const plans = [
    {
      id: 'daily' as const,
      name: 'Daily Pass',
      price: 29,
      period: 'day',
      description: '24-hour unlimited access',
      popular: false,
    },
    {
      id: 'weekly' as const,
      name: 'Weekly Plan',
      price: 149,
      period: 'week',
      description: '7 days unlimited access',
      popular: true,
    },
    {
      id: 'monthly' as const,
      name: 'Monthly Plan',
      price: 299,
      period: 'month',
      description: '30 days unlimited access',
      popular: false,
    },
  ];

  useEffect(() => {
    if (selectedPlan) {
      createSubscription(selectedPlan);
    }
  }, [selectedPlan]);

  const createSubscription = async (planType: string) => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/create-subscription", { planType });
      const data = await response.json();
      setClientSecret(data.clientSecret);
    } catch (error: any) {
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
        title: "Error",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const selectedPlanDetails = plans.find(p => p.id === selectedPlan);

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen shadow-lg">
      {/* Header */}
      <header className="gradient-bg px-6 py-4 text-white">
        <div className="flex items-center space-x-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="w-8 h-8 p-0 text-white hover:bg-white hover:bg-opacity-20" data-testid="button-back">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold">Upgrade to Premium</h1>
            <p className="text-blue-100 text-sm">Choose your subscription plan</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="px-6 py-6 space-y-6">
        {/* Premium Benefits */}
        <Card className="bg-gradient-to-r from-accent to-orange-500 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Crown className="w-6 h-6" />
              <h2 className="text-xl font-bold">Premium Benefits</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-orange-100" />
                <span className="text-sm">Unlimited daily questions</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-orange-100" />
                <span className="text-sm">Bulk processing for full pages</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-orange-100" />
                <span className="text-sm">Priority AI processing</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-orange-100" />
                <span className="text-sm">Advanced subject coverage</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Plan Selection */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-neutral-800">Choose Your Plan</h3>
          {plans.map((plan) => (
            <Card 
              key={plan.id}
              className={`cursor-pointer transition-all border-2 ${
                selectedPlan === plan.id 
                  ? 'border-primary bg-blue-50' 
                  : 'border-neutral-200 hover:border-primary'
              }`}
              onClick={() => setSelectedPlan(plan.id)}
              data-testid={`card-plan-${plan.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-semibold text-neutral-800">{plan.name}</h4>
                      {plan.popular && (
                        <Badge className="bg-primary text-white text-xs">Popular</Badge>
                      )}
                    </div>
                    <p className="text-sm text-neutral-600">{plan.description}</p>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-primary" data-testid={`text-price-${plan.id}`}>
                      KSH {plan.price}
                    </div>
                    <div className="text-xs text-neutral-500">per {plan.period}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Payment Form */}
        {clientSecret && selectedPlanDetails && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Payment Details</span>
                <span className="text-lg font-bold text-primary" data-testid="text-selected-plan-price">
                  KSH {selectedPlanDetails.price}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm 
                  planType={selectedPlan} 
                  amount={selectedPlanDetails.price}
                />
              </Elements>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        )}

        {/* Terms */}
        <div className="text-center">
          <p className="text-xs text-neutral-500">
            By subscribing, you agree to our Terms of Service and Privacy Policy.
            <br />
            Safe and secure payment processing.
          </p>
        </div>
      </main>
    </div>
  );
}
