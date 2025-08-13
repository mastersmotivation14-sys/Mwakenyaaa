import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Crown, 
  Calendar,
  BarChart3,
  LogOut,
  Home as HomeIcon, 
  History, 
  UserCircle
} from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Profile() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !user) {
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
  }, [user, isLoading, toast]);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const getSubscriptionStatus = () => {
    if (!user?.isPremium) return "Free Plan";
    if (!user.subscriptionExpiresAt) return "Premium";
    
    const expiresAt = new Date(user.subscriptionExpiresAt);
    const now = new Date();
    
    if (expiresAt < now) return "Expired";
    
    const daysLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return `Premium (${daysLeft} days left)`;
  };

  const formatJoinDate = (dateString?: string) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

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
            <h1 className="text-xl font-bold">Profile</h1>
            <p className="text-blue-100 text-sm">Manage your account</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="px-6 py-6 pb-20 space-y-6">
        {/* User Info Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4 mb-4">
              <Avatar className="w-16 h-16">
                <AvatarImage src={user.profileImageUrl || undefined} alt="Profile" />
                <AvatarFallback className="bg-primary text-white font-semibold text-lg">
                  {(user.firstName?.[0] || user.email?.[0] || 'U').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-neutral-800" data-testid="text-user-name">
                  {user.firstName && user.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user.email?.split('@')[0] || 'User'}
                </h2>
                <p className="text-neutral-600 text-sm" data-testid="text-user-email">{user.email}</p>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge 
                    variant={user.isPremium ? "default" : "secondary"}
                    className={user.isPremium ? "bg-gradient-to-r from-accent to-orange-500" : ""}
                    data-testid="badge-subscription-status"
                  >
                    {user.isPremium && <Crown className="w-3 h-3 mr-1" />}
                    {getSubscriptionStatus()}
                  </Badge>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neutral-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary" data-testid="text-questions-remaining">
                  {user.questionsRemaining === -1 ? "∞" : user.questionsRemaining}
                </div>
                <p className="text-xs text-neutral-500">Questions Left Today</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary" data-testid="text-member-since">
                  {formatJoinDate(user.createdAt)}
                </div>
                <p className="text-xs text-neutral-500">Member Since</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Premium Upgrade */}
        {!user.isPremium && (
          <Card className="bg-gradient-to-r from-accent to-orange-500 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-3">
                <Crown className="w-6 h-6" />
                <h3 className="font-bold text-lg">Upgrade to Premium</h3>
              </div>
              <p className="text-orange-100 text-sm mb-4">
                Get unlimited questions, bulk processing, and priority support
              </p>
              <Link href="/subscribe">
                <Button className="bg-white text-accent hover:bg-orange-50 font-semibold" data-testid="button-upgrade-premium">
                  View Plans
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Account Actions */}
        <div className="space-y-3">
          <Link href="/history">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4 flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-neutral-800">Question History</h4>
                  <p className="text-sm text-neutral-500">View all your solved questions</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          {user.isPremium && user.subscriptionExpiresAt && (
            <Card>
              <CardContent className="p-4 flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-secondary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-neutral-800">Subscription</h4>
                  <p className="text-sm text-neutral-500" data-testid="text-subscription-expires">
                    Expires on {new Date(user.subscriptionExpiresAt).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Logout Button */}
        <Card className="border-red-200">
          <CardContent className="p-4">
            <Button 
              onClick={handleLogout}
              variant="ghost" 
              className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 justify-start"
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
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
          <Link href="/history">
            <Button variant="ghost" className="flex flex-col items-center py-2 text-neutral-400 h-auto" data-testid="button-nav-history">
              <History className="w-5 h-5 mb-1" />
              <span className="text-xs">History</span>
            </Button>
          </Link>
          <Button variant="ghost" className="flex flex-col items-center py-2 text-primary h-auto" data-testid="button-nav-profile">
            <UserCircle className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">Profile</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}
