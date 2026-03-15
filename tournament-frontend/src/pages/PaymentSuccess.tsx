import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  ArrowRight,
  Home,
  CreditCard
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useVerifyPayment } from "@/hooks/usePayments";
import { Payment } from "@/services/api";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const verifyPaymentMutation = useVerifyPayment();
  
  const [paymentStatus, setPaymentStatus] = useState<'loading' | 'success' | 'failed' | 'pending'>('loading');
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState<string | null>(null);

  const orderId = searchParams.get('order_id');

  useEffect(() => {
    if (orderId) {
      verifyPayment();
    } else {
      setError('No order ID found');
      setPaymentStatus('failed');
    }
  }, [orderId]);

  const verifyPayment = async () => {
    if (!orderId) return;

    try {
      const paymentData = await verifyPaymentMutation.mutateAsync(orderId);
      setPayment(paymentData);
      
      if (paymentData.status === 'Completed') {
        setPaymentStatus('success');
        toast({
          title: "Payment Successful!",
          description: "Your tournament registration has been confirmed.",
        });
      } else if (paymentData.status === 'Failed') {
        setPaymentStatus('failed');
        toast({
          title: "Payment Failed",
          description: "Your payment could not be processed. Please try again.",
          variant: "destructive",
        });
      } else {
        setPaymentStatus('pending');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to verify payment');
      setPaymentStatus('failed');
    }
  };

  const getStatusIcon = () => {
    switch (paymentStatus) {
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'failed':
        return <XCircle className="w-16 h-16 text-red-500" />;
      case 'pending':
        return <Clock className="w-16 h-16 text-yellow-500" />;
      default:
        return <Clock className="w-16 h-16 text-blue-500 animate-spin" />;
    }
  };

  const getStatusTitle = () => {
    switch (paymentStatus) {
      case 'success':
        return 'Payment Successful!';
      case 'failed':
        return 'Payment Failed';
      case 'pending':
        return 'Payment Pending';
      default:
        return 'Verifying Payment...';
    }
  };

  const getStatusDescription = () => {
    switch (paymentStatus) {
      case 'success':
        return 'Your tournament registration has been confirmed. You will receive a confirmation email shortly.';
      case 'failed':
        return error || 'Your payment could not be processed. Please try again or contact support.';
      case 'pending':
        return 'Your payment is being processed. Please wait for confirmation.';
      default:
        return 'Please wait while we verify your payment...';
    }
  };

  const getStatusBadge = () => {
    switch (paymentStatus) {
      case 'success':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      default:
        return <Badge className="bg-blue-100 text-blue-800">Processing</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md shadow-card">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {getStatusIcon()}
          </div>
          <CardTitle className="text-2xl">{getStatusTitle()}</CardTitle>
          <CardDescription className="text-center">
            {getStatusDescription()}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {payment && (
            <div className="space-y-4">
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Order ID</span>
                  {getStatusBadge()}
                </div>
                <p className="text-sm text-muted-foreground font-mono">
                  {payment.cashfreeOrderId}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Tournament</span>
                  <span className="text-sm font-medium">
                    {payment.tournament?.title || payment.tournament?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Amount</span>
                  <span className="text-sm font-medium">₹{payment.amount}</span>
                </div>
                {payment.transactionId && (
                  <div className="flex justify-between">
                    <span className="text-sm">Transaction ID</span>
                    <span className="text-sm font-mono text-muted-foreground">
                      {payment.transactionId.slice(0, 8)}...
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {paymentStatus === 'success' && (
              <>
                <Button 
                  onClick={() => navigate('/user-dashboard')}
                  className="w-full"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Go to Dashboard
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/tournament-history')}
                  className="w-full"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  View Payment History
                </Button>
              </>
            )}
            
            {paymentStatus === 'failed' && (
              <>
                <Button 
                  onClick={() => navigate('/user-dashboard')}
                  className="w-full"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/user-dashboard')}
                  className="w-full"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </>
            )}
            
            {paymentStatus === 'pending' && (
              <Button 
                onClick={verifyPayment}
                className="w-full"
                disabled={verifyPaymentMutation.isPending}
              >
                <Clock className="w-4 h-4 mr-2" />
                {verifyPaymentMutation.isPending ? 'Checking...' : 'Check Status'}
              </Button>
            )}
            
            {paymentStatus === 'loading' && (
              <Button 
                disabled
                className="w-full"
              >
                <Clock className="w-4 h-4 mr-2 animate-spin" />
                Verifying...
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;
