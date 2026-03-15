import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Users, Calendar, CreditCard, Shield, Award, Menu, X } from "lucide-react";
import { useParallax } from "@/hooks/use-parallax";
import { AnimationSystem, initializeAnimationSystem } from "@/lib/animation-utils";
import MagneticButton from "@/components/ui/magnetic-button";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

const Index = () => {
  const navigate = useNavigate();
  const { login, register, adminLogin, isAuthenticated, user, logout } = useAuth();
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [adminForm, setAdminForm] = useState({ email: "", password: "" });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const heroRef = useRef<HTMLElement>(null);
  const featuresRef = useRef<HTMLElement>(null);
  const authRef = useRef<HTMLElement>(null);
  
  // Initialize animations
  useEffect(() => {
    initializeAnimationSystem();
    return () => {
      // Cleanup animations on unmount
    };
  }, []);

  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(loginForm);
      toast({
        title: "Success",
        description: "Logged in successfully!",
      });
      navigate("/user-dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Login failed",
        variant: "destructive",
      });
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminLogin(adminForm);
      toast({
        title: "Success",
        description: "Admin logged in successfully!",
      });
      navigate("/admin-dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Admin login failed",
        variant: "destructive",
      });
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(signupForm);
      toast({
        title: "Success",
        description: "Account created successfully!",
      });
      navigate("/user-dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Registration failed",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Full Page Background Image */}
      <div 
        className="fixed inset-0 bg-cover bg-center bg-no-repeat z-0"
        style={{
          backgroundImage: "url('/_6c67b8e2-5c7c-484d-989b-600400b8bd49.jpg')"
        }}
      />
      <div className="fixed inset-0 bg-gradient-to-br from-blue-900/60 via-transparent to-green-800/60 z-10" />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Trophy className="w-10 h-10 text-white" />
              <span className="text-2xl font-bold text-white">Tournament Booking</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-white/80 hover:text-white transition-colors">Features</a>
              <a href="#about" className="text-white/80 hover:text-white transition-colors">About</a>
              <a href="#contact" className="text-white/80 hover:text-white transition-colors">Contact</a>
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <span className="text-white/80">Welcome, {user?.name}</span>
                  <MagneticButton 
                    variant="glass" 
                    size="sm"
                    onClick={() => {
                      if (user?.role === 'admin') {
                        navigate("/admin-dashboard");
                      } else {
                        navigate("/user-dashboard");
                      }
                    }}
                  >
                    Dashboard
                  </MagneticButton>
                  <MagneticButton 
                    variant="outline" 
                    size="sm"
                    onClick={logout}
                  >
                    Logout
                  </MagneticButton>
                </div>
              ) : (
                <MagneticButton 
                  variant="glass" 
                  size="sm"
                  onClick={() => document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Get Started
                </MagneticButton>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-white"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden mt-4 pb-4 border-t border-white/10 pt-4">
              <div className="flex flex-col gap-4">
                <a href="#features" className="text-white/80 hover:text-white transition-colors">Features</a>
                <a href="#about" className="text-white/80 hover:text-white transition-colors">About</a>
                <a href="#contact" className="text-white/80 hover:text-white transition-colors">Contact</a>
                <MagneticButton 
                  variant="glass" 
                  size="sm"
                  onClick={() => document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Get Started
                </MagneticButton>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Content */}
      <div className="relative z-20 pt-20">
        {/* Hero Section */}
        <section ref={heroRef} className="min-h-screen flex items-center justify-center px-4">
          <div className="max-w-6xl mx-auto text-center">
            <Trophy className="w-20 h-20 mx-auto mb-8 text-white drop-shadow-2xl" />
            <h1 className="text-6xl md:text-8xl font-bold mb-8 text-white drop-shadow-2xl">
              Tournament Booking
            </h1>
            <p className="text-2xl md:text-3xl mb-12 text-white/90 max-w-4xl mx-auto drop-shadow-xl">
              Your ultimate platform for tournament management and digital payments
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <MagneticButton 
                variant="glass" 
                size="xl"
                onClick={() => document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Get Started
              </MagneticButton>
              <MagneticButton 
                variant="outline" 
                size="xl"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Learn More
              </MagneticButton>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" ref={featuresRef} className="py-32 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white drop-shadow-2xl">
                Why Choose Our Platform?
              </h2>
              <p className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto drop-shadow-xl">
                Experience seamless tournament management with 100% digital payments
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white shadow-2xl hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <CardHeader className="text-center">
                  <Calendar className="w-16 h-16 mx-auto text-blue-400 mb-6 drop-shadow-lg" />
                  <CardTitle className="text-2xl text-white">Smart Scheduling</CardTitle>
                  <CardDescription className="text-white/80 text-lg">
                    Interactive calendar view for easy tournament slot booking
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white shadow-2xl hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <CardHeader className="text-center">
                  <CreditCard className="w-16 h-16 mx-auto text-green-400 mb-6 drop-shadow-lg" />
                  <CardTitle className="text-2xl text-white">Digital Payments Only</CardTitle>
                  <CardDescription className="text-white/80 text-lg">
                    100% online payments via UPI, Cards & Digital Wallets
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white shadow-2xl hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <CardHeader className="text-center">
                  <Shield className="w-16 h-16 mx-auto text-yellow-400 mb-6 drop-shadow-lg" />
                  <CardTitle className="text-2xl text-white">Secure Management</CardTitle>
                  <CardDescription className="text-white/80 text-lg">
                    Role-based access with comprehensive admin controls
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* Authentication Section */}
        <section id="auth-section" ref={authRef} className="py-32 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white drop-shadow-2xl">
                Join the Platform
              </h2>
              <p className="text-xl md:text-2xl text-white/80 drop-shadow-xl">
                Sign up as a user or access admin portal
              </p>
            </div>
          
            <div className="grid md:grid-cols-2 gap-8">
              {/* User Authentication */}
              <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-4">
                    <Users className="w-8 h-8 text-blue-400" />
                    <CardTitle className="text-2xl text-white">User Portal</CardTitle>
                  </div>
                  <CardDescription className="text-white/80 text-lg">
                    Book tournaments and manage your participation
                  </CardDescription>
                </CardHeader>
              <CardContent>
                <Tabs defaultValue="login" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">Login</TabsTrigger>
                    <TabsTrigger value="signup">Sign Up</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="login">
                    <form onSubmit={handleUserLogin} className="space-y-4">
                      <div>
                        <Label htmlFor="user-email">Email</Label>
                        <Input
                          id="user-email"
                          type="email"
                          placeholder="Enter your email"
                          value={loginForm.email}
                          onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="user-password">Password</Label>
                        <Input
                          id="user-password"
                          type="password"
                          placeholder="Enter your password"
                          value={loginForm.password}
                          onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                          required
                        />
                      </div>
                      <MagneticButton type="submit" className="w-full" variant="primary">
                        Login as User
                      </MagneticButton>
                    </form>
                  </TabsContent>
                  
                  <TabsContent value="signup">
                    <form onSubmit={handleSignup} className="space-y-4">
                      <div>
                        <Label htmlFor="signup-name">Full Name</Label>
                        <Input
                          id="signup-name"
                          placeholder="Enter your full name"
                          value={signupForm.name}
                          onChange={(e) => setSignupForm(prev => ({ ...prev, name: e.target.value }))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="signup-email">Email</Label>
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="Enter your email"
                          value={signupForm.email}
                          onChange={(e) => setSignupForm(prev => ({ ...prev, email: e.target.value }))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="signup-phone">Phone</Label>
                        <Input
                          id="signup-phone"
                          placeholder="Enter your phone number"
                          value={signupForm.phone}
                          onChange={(e) => setSignupForm(prev => ({ ...prev, phone: e.target.value }))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="signup-password">Password</Label>
                        <Input
                          id="signup-password"
                          type="password"
                          placeholder="Create a password"
                          value={signupForm.password}
                          onChange={(e) => setSignupForm(prev => ({ ...prev, password: e.target.value }))}
                          required
                        />
                      </div>
                      <MagneticButton type="submit" className="w-full" variant="secondary">
                        Sign Up
                      </MagneticButton>
                    </form>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

              {/* Admin Authentication */}
              <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-4">
                    <Shield className="w-8 h-8 text-yellow-400" />
                    <CardTitle className="text-2xl text-white">Admin Portal</CardTitle>
                  </div>
                  <CardDescription className="text-white/80 text-lg">
                    Manage tournaments and oversee operations
                  </CardDescription>
                </CardHeader>
              <CardContent>
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="admin-email">Admin Email</Label>
                    <Input
                      id="admin-email"
                      type="email"
                      placeholder="Enter admin email"
                      value={adminForm.email}
                      onChange={(e) => setAdminForm(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="admin-password">Admin Password</Label>
                    <Input
                      id="admin-password"
                      type="password"
                      placeholder="Enter admin password"
                      value={adminForm.password}
                      onChange={(e) => setAdminForm(prev => ({ ...prev, password: e.target.value }))}
                      required
                    />
                  </div>
                  <MagneticButton type="submit" className="w-full" variant="primary">
                    Admin Login
                  </MagneticButton>
                </form>
                
                <div className="mt-6 p-4 bg-white/10 backdrop-blur-md rounded-lg border border-white/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-5 h-5 text-yellow-400" />
                    <span className="text-sm font-medium text-white">Demo Credentials</span>
                  </div>
                  <p className="text-xs text-white/80">
                    Email: admin@tournament.com<br />
                    Password: admin123
                  </p>
                </div>
              </CardContent>
            </Card>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Index;