import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPlan: (planType: 'daily' | 'weekly' | 'monthly') => void;
}

export default function PricingModal({ isOpen, onClose, onSelectPlan }: PricingModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end" data-testid="modal-pricing">
      <Card className="w-full max-w-md mx-auto rounded-t-3xl rounded-b-none">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-neutral-800" data-testid="text-modal-title">Choose Your Plan</h3>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="w-8 h-8 p-0 bg-neutral-100 rounded-full"
              data-testid="button-close-modal"
            >
              <X className="w-4 h-4 text-neutral-500" />
            </Button>
          </div>
          
          <div className="space-y-4">
            {/* Daily Plan */}
            <Card 
              className="border-2 border-transparent hover:border-primary transition-colors cursor-pointer"
              onClick={() => onSelectPlan('daily')}
              data-testid="card-plan-daily"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-neutral-800">Daily Pass</h4>
                    <p className="text-sm text-neutral-600">24-hour unlimited access</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-primary" data-testid="text-price-daily">KSH 29</div>
                    <div className="text-xs text-neutral-500">per day</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Weekly Plan */}
            <Card 
              className="border-2 border-primary bg-blue-50"
              onClick={() => onSelectPlan('weekly')}
              data-testid="card-plan-weekly"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-neutral-800">Weekly Plan</h4>
                      <Badge className="bg-primary text-white text-xs">Popular</Badge>
                    </div>
                    <p className="text-sm text-neutral-600">7 days unlimited access</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-primary" data-testid="text-price-weekly">KSH 149</div>
                    <div className="text-xs text-neutral-500">per week</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Monthly Plan */}
            <Card 
              className="border-2 border-transparent hover:border-secondary transition-colors cursor-pointer bg-green-50"
              onClick={() => onSelectPlan('monthly')}
              data-testid="card-plan-monthly"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-neutral-800">Monthly Plan</h4>
                      <Badge className="bg-secondary text-white text-xs">Best Value</Badge>
                    </div>
                    <p className="text-sm text-neutral-600">30 days unlimited access</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-secondary" data-testid="text-price-monthly">KSH 299</div>
                    <div className="text-xs text-neutral-500">per month</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <p className="text-xs text-center text-neutral-500" data-testid="text-payment-info">
            Safe and secure payment. Cancel anytime.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
