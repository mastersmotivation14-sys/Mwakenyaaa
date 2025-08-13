import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface ProcessingModalProps {
  isProcessing: boolean;
  onClose?: () => void;
}

export default function ProcessingModal({ isProcessing, onClose }: ProcessingModalProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isProcessing) {
      setProgress(0);
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            return prev;
          }
          return prev + Math.random() * 15;
        });
      }, 500);

      return () => clearInterval(interval);
    }
  }, [isProcessing]);

  if (!isProcessing) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-6" data-testid="modal-processing">
      <Card className="w-full max-w-sm">
        <CardContent className="p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent"></div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-neutral-800 mb-2" data-testid="text-processing-title">
              Processing Question
            </h3>
            <p className="text-sm text-neutral-600" data-testid="text-processing-description">
              Our AI is analyzing your image and preparing a detailed answer...
            </p>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300" 
              style={{ width: `${Math.min(progress, 100)}%` }}
              data-testid="progress-bar"
            />
          </div>
          <p className="text-xs text-neutral-500" data-testid="text-processing-time">
            This usually takes 10-30 seconds
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
