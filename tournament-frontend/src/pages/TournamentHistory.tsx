import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Trophy, ArrowLeft, Download } from "lucide-react";
import { useUserPayments } from "@/hooks/usePayments";

const TournamentHistory = () => {
  const navigate = useNavigate();
  const { data: payments, isLoading } = useUserPayments();

  return (
    <div className="min-h-screen bg-background">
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
              <h1 className="text-2xl font-bold">Tournament History</h1>
              <p className="text-primary-foreground/80">Your tournament participation record</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6">
        {isLoading ? (
          <div className="text-center py-8">Loading tournament history...</div>
        ) : (
          <div className="space-y-4">
            {payments?.map((payment) => (
              <Card key={payment._id} className="shadow-card">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{payment.tournament?.title || 'Unknown Tournament'}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-2">
                        <Calendar className="w-4 h-4" />
                        {payment.tournament?.date ? new Date(payment.tournament.date).toLocaleDateString() : 'Unknown Date'}
                      </CardDescription>
                    </div>
                    <Badge variant={payment.status === 'Completed' ? 'default' : 'secondary'}>
                      {payment.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div>
                        <p className="text-sm text-muted-foreground">Amount Paid</p>
                        <p className="font-semibold text-success">₹{payment.amount}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Payment Method</p>
                        <p className="font-semibold">{payment.paymentMethod || 'UPI'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Location</p>
                        <p className="font-semibold">{payment.tournament?.location || 'Unknown Location'}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Receipt
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {(!payments || payments.length === 0) && (
              <div className="text-center py-8 text-muted-foreground">
                No tournament history found
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TournamentHistory;