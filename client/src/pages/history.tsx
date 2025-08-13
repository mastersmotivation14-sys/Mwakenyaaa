import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  BookOpen, 
  Home as HomeIcon, 
  History as HistoryIcon, 
  UserCircle,
  Calendar,
  Clock
} from "lucide-react";

export default function History() {
  const { user } = useAuth();

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ["/api/questions/history"],
    enabled: !!user,
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'processing':
        return 'bg-yellow-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Solved';
      case 'processing':
        return 'Processing';
      case 'failed':
        return 'Failed';
      default:
        return 'Unknown';
    }
  };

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
            <h1 className="text-xl font-bold">Question History</h1>
            <p className="text-blue-100 text-sm">{questions.length} questions solved</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="px-6 py-6 pb-20">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : questions.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
            <h3 className="text-lg font-semibold text-neutral-700 mb-2" data-testid="text-no-questions">No questions yet</h3>
            <p className="text-neutral-500 mb-6">Start by uploading your first question to see your history here.</p>
            <Link href="/">
              <Button data-testid="button-upload-first">Upload Your First Question</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((question: any) => (
              <Card key={question.id} className="hover:shadow-md transition-shadow" data-testid={`card-question-${question.id}`}>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {/* Question preview */}
                    <div className="flex items-start space-x-3">
                      <div className="w-12 h-12 bg-neutral-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-neutral-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-neutral-800 text-sm line-clamp-2" data-testid={`text-question-text-${question.id}`}>
                          {question.extractedText || "Processing question..."}
                        </p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-neutral-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3" />
                            <span data-testid={`text-question-date-${question.id}`}>{formatDate(question.createdAt)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span data-testid={`text-question-time-${question.id}`}>{formatTime(question.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Status and subject */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(question.status)}`}></div>
                        <Badge variant="secondary" className="text-xs" data-testid={`badge-status-${question.id}`}>
                          {getStatusText(question.status)}
                        </Badge>
                        {question.subject && (
                          <Badge variant="outline" className="text-xs capitalize" data-testid={`badge-subject-${question.id}`}>
                            {question.subject}
                          </Badge>
                        )}
                      </div>
                      {question.processingTime && (
                        <span className="text-xs text-neutral-500" data-testid={`text-processing-time-${question.id}`}>
                          {Math.round(question.processingTime / 1000)}s
                        </span>
                      )}
                    </div>

                    {/* Answer preview (if available) */}
                    {question.answer && question.status === 'completed' && (
                      <div className="bg-neutral-50 rounded-lg p-3">
                        <p className="text-xs text-neutral-600 mb-1 font-medium">Answer:</p>
                        <p className="text-sm text-neutral-700 line-clamp-3" data-testid={`text-answer-${question.id}`}>
                          {question.answer}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 max-w-md w-full bg-white border-t border-neutral-200 px-6 py-2">
        <div className="flex items-center justify-around">
          <Link href="/">
            <Button variant="ghost" className="flex flex-col items-center py-2 text-neutral-400 h-auto" data-testid="button-nav-home">
              <HomeIcon className="w-5 h-5 mb-1" />
              <span className="text-xs">Home</span>
            </Button>
          </Link>
          <Button variant="ghost" className="flex flex-col items-center py-2 text-primary h-auto" data-testid="button-nav-history">
            <HistoryIcon className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">History</span>
          </Button>
          <Link href="/profile">
            <Button variant="ghost" className="flex flex-col items-center py-2 text-neutral-400 h-auto" data-testid="button-nav-profile">
              <UserCircle className="w-5 h-5 mb-1" />
              <span className="text-xs">Profile</span>
            </Button>
          </Link>
        </div>
      </nav>
    </div>
  );
}
