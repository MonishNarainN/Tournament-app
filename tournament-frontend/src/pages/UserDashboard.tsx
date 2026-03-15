import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Trophy, CreditCard, User, History, MapPin, Clock, Users } from "lucide-react";
import MagneticButton from "@/components/ui/magnetic-button";
import { useAuth } from "@/contexts/AuthContext";
import { useTournaments } from "@/hooks/useTournaments";
import { useUserPayments } from "@/hooks/usePayments";
import { toast } from "@/hooks/use-toast";

const UserDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const { data: tournaments, isLoading: tournamentsLoading, error: tournamentsError } = useTournaments();
  const { data: payments, isLoading: paymentsLoading } = useUserPayments();

  // Filter available tournaments (more flexible than just upcoming)
  const availableTournaments = tournaments?.filter(t =>
    (t.status === 'upcoming' || t.status === 'active') &&
    new Date(t.date) >= new Date() // Only future or today
  ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()) || [];

  // Get user's tournament history from payments
  const myTournaments = payments?.map(payment => ({
    id: payment._id,
    name: payment.tournament?.title || 'Unknown Tournament',
    date: payment.tournament?.date || new Date(),
    status: payment.status.toLowerCase(),
    position: null,
    prize: null
  })) || [];

  // Calculate user stats
  const userStats = {
    tournamentsJoined: payments?.length || 0,
    totalSpent: payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0,
    upcoming: availableTournaments.length,
    wins: payments?.filter(p => p.status === 'Completed').length || 0
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-green-800">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900/80 to-green-800/80 backdrop-blur-md text-white p-6 border-b border-white/20">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Tournament Booking</h1>
              <p className="text-primary-foreground/80">Welcome back, {user?.name || 'User'}!</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <MagneticButton 
              variant="glass" 
              size="sm"
              onClick={() => navigate("/profile")}
            >
              <User className="w-4 h-4 mr-2" />
              Profile
            </MagneticButton>
            <MagneticButton 
              variant="glass" 
              size="sm"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Logout
            </MagneticButton>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-blue-400/20">
                  <Trophy className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{userStats.tournamentsJoined}</p>
                  <p className="text-sm text-white/70">Tournaments Joined</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-400/20">
                  <CreditCard className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">₹{userStats.totalSpent.toLocaleString()}</p>
                  <p className="text-sm text-white/70">Total Spent</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-yellow-400/20">
                  <Calendar className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{userStats.upcoming}</p>
                  <p className="text-sm text-white/70">Upcoming</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-400/20">
                  <Trophy className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{userStats.wins}</p>
                  <p className="text-sm text-white/70">Wins</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Available Tournaments */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Available Tournaments</h2>
              <MagneticButton 
                variant="glass"
                onClick={() => navigate("/history")}
              >
                <History className="w-4 h-4 mr-2" />
                View History
              </MagneticButton>
            </div>

            {tournamentsLoading ? (
              <div className="text-center py-8 text-white">Loading tournaments...</div>
            ) : tournamentsError ? (
              <div className="text-center py-8 text-red-400">Error loading tournaments</div>
            ) : (
              <div className="space-y-4">
                {availableTournaments.map((tournament) => {
                  const isFillingFast = tournament.participants.length / tournament.maxParticipants > 0.8;
                  return (
                    <Card key={tournament._id} className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300 hover:scale-[1.02]">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg text-white">{tournament.title}</CardTitle>
                            <CardDescription className="flex items-center gap-4 mt-2 text-white/70">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(tournament.date).toLocaleDateString()}
                              </span>
                              {tournament.time && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  {tournament.time}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {tournament.location}
                              </span>
                            </CardDescription>
                          </div>
                          <Badge 
                            variant={isFillingFast ? "destructive" : "secondary"}
                            className={isFillingFast ? "bg-red-500/20 text-red-400 border-red-400/30" : "bg-blue-500/20 text-blue-400 border-blue-400/30"}
                          >
                            {isFillingFast ? "Filling Fast" : "Open"}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-6">
                            <div>
                              <p className="text-2xl font-bold text-blue-400">₹{tournament.price}</p>
                              <p className="text-sm text-white/70">Entry Fee</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-white/70" />
                              <span className="text-sm text-white/70">
                                {tournament.participants.length}/{tournament.maxParticipants} participants
                              </span>
                            </div>
                          </div>
                          <MagneticButton 
                            variant="glass"
                            onClick={() => navigate(`/tournament/${tournament._id}/book`)}
                          >
                            Book Now
                          </MagneticButton>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                {availableTournaments.length === 0 && (
                  <div className="text-center py-8 text-white/70">
                    No upcoming tournaments available
                  </div>
                )}
              </div>
            )}
          </div>

          {/* My Tournaments Sidebar */}
          <div>
            <h2 className="text-2xl font-bold mb-6 text-white">My Tournaments</h2>
            {paymentsLoading ? (
              <div className="text-center py-4 text-white">Loading...</div>
            ) : (
              <div className="space-y-4">
                {myTournaments.map((tournament) => (
                  <Card key={tournament.id} className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 text-white">{tournament.name}</h3>
                      <p className="text-sm text-white/70 mb-3">
                        {new Date(tournament.date).toLocaleDateString()}
                      </p>
                      <div className="flex items-center justify-between">
                        <Badge 
                          variant={tournament.status === "completed" ? "secondary" : "default"}
                          className={tournament.status === "completed" ? "bg-green-500/20 text-green-400 border-green-400/30" : "bg-blue-500/20 text-blue-400 border-blue-400/30"}
                        >
                          {tournament.status}
                        </Badge>
                        {tournament.position && (
                          <div className="text-right">
                            <p className="text-sm font-medium text-green-400">{tournament.position}</p>
                            {tournament.prize && (
                              <p className="text-xs text-white/70">₹{tournament.prize}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {myTournaments.length === 0 && (
                  <div className="text-center py-4 text-white/70">
                    No tournament history yet
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;