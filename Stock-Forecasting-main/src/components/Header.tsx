import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { TrendingUp, LogIn, User, LogOut } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { auth, googleProvider, signInWithEmailAndPassword, signInWithPopup, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "../lib/firebase";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { toast } from "sonner";

interface HeaderProps {
  onNavigate: (page: 'landing' | 'dashboard') => void;
  currentPage: 'landing' | 'dashboard';
}

export function Header({ onNavigate, currentPage }: HeaderProps) {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      toast.error("Firebase is not configured. Check .env.local");
      return;
    }
    try {
      const result = isRegistering 
        ? await createUserWithEmailAndPassword(auth, email, password)
        : await signInWithEmailAndPassword(auth, email, password);
      
      console.log("Auth successful:", result.user.email);
      toast.success(isRegistering ? "Account created successfully!" : "Successfully logged in!");
      setIsLoginOpen(false);
      onNavigate('dashboard');
    } catch (error: any) {
      console.error("Firebase Auth Error Details:", error);
      let errorMsg = "Authentication failed";
      
      if (error.code === 'auth/api-key-not-valid') {
        errorMsg = "API Key not valid. Please check your .env.local and make sure the Identity Toolkit API is enabled in Google Cloud Console.";
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMsg = "This login method is not enabled in your Firebase Console.";
      } else if (error.message) {
        errorMsg = error.message;
      }
      
      toast.error(errorMsg, {
        duration: 8000, // Show longer for complex errors
      });
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth) {
      toast.error("Firebase is not configured. Check .env.local");
      return;
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      console.log("Google Login successful:", result.user.email);
      setIsLoginOpen(false);
      toast.success("Successfully logged in with Google!");
      onNavigate('dashboard');
    } catch (error: any) {
      console.error("Google Auth Error Details:", error);
      let errorMsg = error.message || "Google login failed";
      if (error.code === 'auth/api-key-not-valid') {
        errorMsg = "API Key not valid. Check your Firebase Project settings.";
      }
      toast.error(errorMsg, { duration: 8000 });
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast.success("Logged out");
      onNavigate('landing');
    } catch (error: any) {
      toast.error("Logout failed");
    }
  };

  return (
    <header className="fixed top-4 left-4 right-4 glass-panel-elevated rounded-2xl border border-glass-border backdrop-blur-xl z-50 shadow-2xl">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('landing')}>
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-foreground">StockyAI</span>
              <span className="block text-xs text-muted-foreground">Stock Forecasts</span>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => onNavigate('landing')}
              className={`text-sm transition-all duration-200 ${
                currentPage === 'landing' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Home
            </button>
            <button 
              onClick={() => onNavigate('dashboard')}
              className={`text-sm transition-all duration-200 ${
                currentPage === 'dashboard' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Dashboard
            </button>
            <a href="#product" onClick={(e) => { e.preventDefault(); toast.info("Products page coming soon!"); }} className="text-muted-foreground hover:text-foreground transition-all duration-200 text-sm">Product</a>
            <a href="#docs" onClick={(e) => { e.preventDefault(); toast.info("Documentation coming soon!"); }} className="text-muted-foreground hover:text-foreground transition-all duration-200 text-sm">Docs</a>
            <a href="#pricing" onClick={(e) => { e.preventDefault(); toast.info("Pricing plans coming soon!"); }} className="text-muted-foreground hover:text-foreground transition-all duration-200 text-sm">Pricing</a>
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          {!user ? (
            <>
              <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
                <DialogTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="glass-panel-subtle hover:glass-panel transition-all duration-200"
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    Login
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md glass-panel-elevated border-glass-border">
                  <DialogHeader>
                    <DialogTitle>Welcome back</DialogTitle>
                    <DialogDescription>
                      Login to access your personalized ensemble forecasts.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <Button type="button" onClick={handleGoogleLogin} variant="outline" className="w-full glass-panel border-glass-border hover:bg-glass-border">
                      Sign in with Google
                    </Button>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-glass-border" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
                      </div>
                    </div>
                    <form onSubmit={handleEmailAuth} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-foreground">Email</Label>
                        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="trade@example.com" required className="bg-background/50 border-glass-border focus-visible:ring-primary" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-foreground">Password</Label>
                        <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="bg-background/50 border-glass-border focus-visible:ring-primary" />
                      </div>
                      <Button type="submit" className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity border-0">
                        {isRegistering ? "Create Account" : "Sign In"}
                      </Button>
                    </form>
                    <div className="text-center text-sm mt-4">
                      <button type="button" onClick={() => setIsRegistering(!isRegistering)} className="text-primary hover:underline">
                        {isRegistering ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
                      </button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <Button 
                onClick={() => onNavigate('dashboard')}
                className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 transition-all duration-200 shadow-lg"
              >
                Try Demo
              </Button>
            </>
          ) : (
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground hidden md:block">
                {user.email}
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="glass-panel-subtle hover:glass-panel transition-all duration-200 text-red-400 hover:text-red-300 border-glass-border">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
              <div className="w-9 h-9 glass-panel rounded-xl flex items-center justify-center overflow-hidden border-glass-border">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-muted-foreground text-sm font-medium uppercase">{user.email?.charAt(0) || 'U'}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}