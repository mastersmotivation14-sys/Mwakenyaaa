import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Copy, Share, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface QuestionResultProps {
  question: {
    id: string;
    extractedText: string;
    answer: string;
    subject: string;
    confidence?: number;
    createdAt: string;
  };
}

export default function QuestionResult({ question }: QuestionResultProps) {
  const { toast } = useToast();

  const handleCopyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(question.answer);
      toast({
        title: "Copied!",
        description: "Answer copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'MWAKENYA - Question Answer',
          text: `Q: ${question.extractedText}\n\nA: ${question.answer}`,
        });
      } else {
        // Fallback to copy
        await navigator.clipboard.writeText(`Q: ${question.extractedText}\n\nA: ${question.answer}`);
        toast({
          title: "Copied!",
          description: "Question and answer copied to clipboard",
        });
      }
    } catch (error) {
      toast({
        title: "Share failed",
        description: "Unable to share the answer",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Question Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-primary" />
              <span>Question</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="capitalize" data-testid="badge-subject">
                {question.subject}
              </Badge>
              {question.confidence && (
                <Badge variant="outline" data-testid="badge-confidence">
                  {Math.round(question.confidence * 100)}% confident
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-neutral-700 leading-relaxed" data-testid="text-question">
            {question.extractedText}
          </p>
        </CardContent>
      </Card>

      {/* Answer Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center space-x-2 text-secondary">
              <CheckCircle className="w-5 h-5" />
              <span>Answer</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyAnswer}
                data-testid="button-copy-answer"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                data-testid="button-share-answer"
              >
                <Share className="w-4 h-4 mr-1" />
                Share
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <div 
              className="text-neutral-700 leading-relaxed whitespace-pre-wrap"
              data-testid="text-answer"
            >
              {question.answer}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metadata */}
      <div className="text-center text-xs text-neutral-500" data-testid="text-processed-time">
        Processed on {new Date(question.createdAt).toLocaleString()}
      </div>
    </div>
  );
}
