import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  CreditCard, 
  Shield, 
  ArrowLeft,
  CheckCircle,
  Trophy
} from "lucide-react";
import { useTournament } from "@/hooks/useTournaments";
import { useAuth } from "@/contexts/AuthContext";

const TournamentBooking = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { data: tournament, isLoading, error } = useTournament(id || "");
  
  const [bookingForm, setBookingForm] = useState({
    playerName: user?.name || "",
    playerEmail: user?.email || "",
    playerPhone: user?.phone || "",
    emergencyContact: "",
    agreeTerms: false,
    agreePayment: false
  });

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }
  }, [user, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading tournament details...</p>
        </div>
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Tournament Not Found</h1>
          <p className="mb-4">The tournament you're looking for doesn't exist.</p>
          <Button onClick={() => navigate("/user-dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingForm.agreeTerms || !bookingForm.agreePayment) {
      alert("Please accept all terms and conditions");
      return;
    }
    // Navigate to payment page with tournament data
    navigate("/payment", { 
      state: { 
        tournament, 
        bookingForm 
      } 
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-primary text-white p-6">
        <div className="max-w-4xl mx-auto">
          <Button 
            variant="outline" 
            size="sm" 
            className="border-white text-white hover:bg-white hover:text-primary mb-4"
            onClick={() => navigate("/user-dashboard")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Tournament Booking</h1>
              <p className="text-primary-foreground/80">Complete your registration</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Tournament Details */}
          <div className="lg:col-span-1">
            <Card className="shadow-card sticky top-6">
              <CardHeader>
                <CardTitle className="text-lg">{tournament.title}</CardTitle>
                <Badge variant="secondary">
                  {tournament.maxParticipants - tournament.participants.length} spots left
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary" />
                  <span>{new Date(tournament.date).toLocaleDateString()}</span>
                </div>
                {tournament.time && (
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-primary" />
                    <span>{tournament.time}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-primary" />
                  <span>{tournament.location}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-primary" />
                  <span>{tournament.participants.length}/{tournament.maxParticipants} participants</span>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Entry Fee</span>
                    <span className="text-2xl font-bold text-primary">₹{tournament.price}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Prize Pool</span>
                    <span className="font-semibold text-success">₹{(tournament.prizePool || 0).toLocaleString()}</span>
                  </div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-success" />
                    <span className="text-sm font-medium">Digital Payment Only</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    100% secure online payments via UPI, Cards & Digital Wallets
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Player Registration</CardTitle>
                <CardDescription>
                  Fill in your details to complete the tournament registration
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBooking} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="player-name">Full Name *</Label>
                      <Input
                        id="player-name"
                        placeholder="Enter your full name"
                        value={bookingForm.playerName}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, playerName: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="player-email">Email Address *</Label>
                      <Input
                        id="player-email"
                        type="email"
                        placeholder="your.email@example.com"
                        value={bookingForm.playerEmail}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, playerEmail: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="player-phone">Phone Number *</Label>
                      <Input
                        id="player-phone"
                        placeholder="+91 XXXXX XXXXX"
                        value={bookingForm.playerPhone}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, playerPhone: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="emergency-contact">Emergency Contact</Label>
                      <Input
                        id="emergency-contact"
                        placeholder="Emergency contact number"
                        value={bookingForm.emergencyContact}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, emergencyContact: e.target.value }))}
                      />
                    </div>
                  </div>

                  {/* Tournament Rules */}
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-success" />
                      Tournament Rules & Guidelines
                    </h3>
                    <ul className="space-y-2">
                      {(tournament.rules || [
                        "All payments must be completed online - no cash accepted",
                        "Players must arrive 30 minutes before tournament start",
                        "Valid ID required for verification",
                        "Tournament fee is non-refundable after confirmation"
                      ]).map((rule, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="w-1 h-1 bg-muted-foreground rounded-full mt-2 flex-shrink-0"></span>
                          {rule}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Terms and Conditions */}
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="agree-terms"
                        checked={bookingForm.agreeTerms}
                        onCheckedChange={(checked) => 
                          setBookingForm(prev => ({ ...prev, agreeTerms: checked as boolean }))
                        }
                      />
                      <Label htmlFor="agree-terms" className="text-sm leading-relaxed">
                        I agree to the tournament rules, terms & conditions, and understand that the entry fee is non-refundable after confirmation.
                      </Label>
                    </div>

                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="agree-payment"
                        checked={bookingForm.agreePayment}
                        onCheckedChange={(checked) => 
                          setBookingForm(prev => ({ ...prev, agreePayment: checked as boolean }))
                        }
                      />
                      <Label htmlFor="agree-payment" className="text-sm leading-relaxed">
                        I understand that only digital payments are accepted (UPI, Cards, Digital Wallets) and no cash payments will be allowed.
                      </Label>
                    </div>
                  </div>

                  {/* Payment Summary */}
                  <div className="bg-success/5 border-2 border-success/20 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Total Amount</span>
                      <span className="text-2xl font-bold text-success">₹{tournament.price}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CreditCard className="w-4 h-4" />
                      <span>Secure digital payment processing</span>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    variant="payment" 
                    size="lg" 
                    className="w-full"
                    disabled={!bookingForm.agreeTerms || !bookingForm.agreePayment}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Proceed to Payment
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentBooking;