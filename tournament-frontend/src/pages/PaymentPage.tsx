import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  Smartphone, 
  Wallet, 
  Shield, 
  ArrowLeft,
  Lock,
  CheckCircle,
  Clock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCreatePayment, useVerifyPayment } from "@/hooks/usePayments";
import { useAuth } from "@/contexts/AuthContext";

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const createPaymentMutation = useCreatePayment();
  const verifyPaymentMutation = useVerifyPayment();
  const { tournament, bookingForm } = location.state || {};
  
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [paymentForm, setPaymentForm] = useState({
    upiId: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
    cardName: "",
    walletProvider: "paytm"
  });
  const [isProcessing, setIsProcessing] = useState(false);

  if (!tournament || !bookingForm) {
    navigate("/user-dashboard");
    return null;
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // Create payment order with Cashfree
      const paymentResponse = await createPaymentMutation.mutateAsync({
        tournamentId: tournament._id || tournament.id,
        amount: tournament.price,
        paymentMethod: paymentMethod.toUpperCase()
      });

      if (paymentResponse.paymentUrl) {
        // Redirect to Cashfree payment page
        window.location.href = paymentResponse.paymentUrl;
      } else {
        throw new Error('Payment URL not received');
      }
    } catch (error: any) {
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to initiate payment",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  const paymentMethods = [
    {
      id: "upi",
      name: "UPI Payment",
      icon: Smartphone,
      description: "Pay using Google Pay, PhonePe, Paytm UPI",
      recommended: true
    },
    {
      id: "card",
      name: "Credit/Debit Card",
      icon: CreditCard,
      description: "Visa, MasterCard, RuPay supported"
    },
    {
      id: "wallet",
      name: "Digital Wallet",
      icon: Wallet,
      description: "Paytm, PayPal, Amazon Pay"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-success text-white p-6">
        <div className="max-w-4xl mx-auto">
          <Button 
            variant="outline" 
            size="sm" 
            className="border-white text-white hover:bg-white hover:text-success mb-4"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Booking
          </Button>
          <div className="flex items-center gap-3">
            <CreditCard className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Secure Payment</h1>
              <p className="text-white/80">Complete your tournament registration</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-success" />
                  Select Payment Method
                </CardTitle>
                <CardDescription>
                  Choose your preferred digital payment option
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePayment} className="space-y-6">
                  {/* Payment Method Selection */}
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="space-y-3">
                      {paymentMethods.map((method) => (
                        <div key={method.id} className="flex items-center space-x-3">
                          <RadioGroupItem value={method.id} id={method.id} />
                          <Label 
                            htmlFor={method.id} 
                            className="flex items-center gap-3 flex-1 p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                          >
                            <method.icon className="w-6 h-6 text-primary" />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{method.name}</span>
                                {method.recommended && (
                                  <Badge variant="secondary">Recommended</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {method.description}
                              </p>
                            </div>
                          </Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>

                  {/* Payment Details Forms */}
                  {paymentMethod === "upi" && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="upi-id">UPI ID</Label>
                        <Input
                          id="upi-id"
                          placeholder="your-upi-id@upi"
                          value={paymentForm.upiId}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, upiId: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === "card" && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="card-number">Card Number</Label>
                        <Input
                          id="card-number"
                          placeholder="1234 5678 9012 3456"
                          value={paymentForm.cardNumber}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, cardNumber: e.target.value }))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="card-name">Cardholder Name</Label>
                        <Input
                          id="card-name"
                          placeholder="Name on card"
                          value={paymentForm.cardName}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, cardName: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="card-expiry">Expiry Date</Label>
                          <Input
                            id="card-expiry"
                            placeholder="MM/YY"
                            value={paymentForm.cardExpiry}
                            onChange={(e) => setPaymentForm(prev => ({ ...prev, cardExpiry: e.target.value }))}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="card-cvv">CVV</Label>
                          <Input
                            id="card-cvv"
                            placeholder="123"
                            value={paymentForm.cardCvv}
                            onChange={(e) => setPaymentForm(prev => ({ ...prev, cardCvv: e.target.value }))}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "wallet" && (
                    <div className="space-y-4">
                      <div>
                        <Label>Select Wallet Provider</Label>
                        <RadioGroup 
                          value={paymentForm.walletProvider} 
                          onValueChange={(value) => setPaymentForm(prev => ({ ...prev, walletProvider: value }))}
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="paytm" id="paytm" />
                            <Label htmlFor="paytm">Paytm</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="paypal" id="paypal" />
                            <Label htmlFor="paypal">PayPal</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="amazonpay" id="amazonpay" />
                            <Label htmlFor="amazonpay">Amazon Pay</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    </div>
                  )}

                  {/* Security Info */}
                  <div className="bg-success/5 border border-success/20 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-success" />
                      <span className="text-sm font-medium">Secure Payment</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Your payment information is encrypted and secure. We use industry-standard security measures to protect your data.
                    </p>
                  </div>

                  <Button 
                    type="submit" 
                    variant="payment" 
                    size="lg" 
                    className="w-full"
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Clock className="w-4 h-4 mr-2 animate-spin" />
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Pay ₹{tournament.price}
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="shadow-card sticky top-6">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold">{tournament.name}</h3>
                  <p className="text-sm text-muted-foreground">{tournament.date} at {tournament.time}</p>
                  <p className="text-sm text-muted-foreground">{tournament.location}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Player: {bookingForm.playerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Email: {bookingForm.playerEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Phone: {bookingForm.playerPhone}</span>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between mb-2">
                    <span>Entry Fee</span>
                    <span>₹{tournament.price}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>Processing Fee</span>
                    <span>₹0</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Total Amount</span>
                    <span className="text-success">₹{tournament.price}</span>
                  </div>
                </div>

                <div className="bg-muted/50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-success" />
                    <span className="text-sm font-medium">Digital Receipt</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Payment confirmation and tournament details will be sent to your email
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;