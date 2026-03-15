import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Trophy, 
  Users, 
  Calendar, 
  CreditCard, 
  Settings, 
  Plus,
  TrendingUp,
  DollarSign,
  UserCheck,
  Eye,
  Edit,
  Trash2
} from "lucide-react";
import MagneticButton from "@/components/ui/magnetic-button";
import { useAuth } from "@/contexts/AuthContext";
import { useTournaments, useCreateTournament, useDeleteTournament } from "@/hooks/useTournaments";
import { useAdminStats, useUsers } from "@/hooks/useAdmin";
import { toast } from "@/hooks/use-toast";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const [newTournament, setNewTournament] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    price: "",
    maxParticipants: "",
    prizePool: "",
    organizer: ""
  });

  // Redirect if not admin
  React.useEffect(() => {
    if (!isAdmin) {
      navigate("/");
      return;
    }
  }, [isAdmin, navigate]);

  // API data
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: tournaments, isLoading: tournamentsLoading } = useTournaments();
  const { data: users, isLoading: usersLoading } = useUsers();
  const createTournamentMutation = useCreateTournament();
  const deleteTournamentMutation = useDeleteTournament();

  const handleCreateTournament = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await createTournamentMutation.mutateAsync({
        title: newTournament.title,
        description: newTournament.description,
        date: newTournament.date,
        time: newTournament.time,
        location: newTournament.location,
        price: parseFloat(newTournament.price),
        maxParticipants: parseInt(newTournament.maxParticipants),
        prizePool: parseFloat(newTournament.prizePool),
        organizer: newTournament.organizer
      });
      
      toast({
        title: "Success",
        description: "Tournament created successfully!",
      });
      
      // Reset form
      setNewTournament({
        title: "",
        description: "",
        date: "",
        time: "",
        location: "",
        price: "",
        maxParticipants: "",
        prizePool: "",
        organizer: ""
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create tournament",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTournament = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this tournament?")) {
      try {
        await deleteTournamentMutation.mutateAsync(id);
        toast({
          title: "Success",
          description: "Tournament deleted successfully!",
        });
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to delete tournament",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-green-800">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900/80 to-green-800/80 backdrop-blur-md text-white p-6 border-b border-white/20">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Admin Dashboard</h1>
              <p className="text-yellow-100">Tournament Management Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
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
        {/* Stats Cards */}
        <div className="grid md:grid-cols-5 gap-6 mb-8">
          <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-blue-400/20">
                  <Trophy className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{statsLoading ? "..." : stats?.tournamentsCount || 0}</p>
                  <p className="text-sm text-white/70">Total Tournaments</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-400/20">
                  <Calendar className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{statsLoading ? "..." : tournaments?.filter(t => t.status === 'upcoming').length || 0}</p>
                  <p className="text-sm text-white/70">Active Tournaments</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-yellow-400/20">
                  <DollarSign className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">₹{statsLoading ? "..." : (stats?.revenue || 0).toLocaleString()}</p>
                  <p className="text-sm text-white/70">Total Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-blue-400/20">
                  <Users className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{statsLoading ? "..." : stats?.usersCount || 0}</p>
                  <p className="text-sm text-white/70">Total Users</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-400/20">
                  <TrendingUp className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{statsLoading ? "..." : stats?.paymentsCount || 0}</p>
                  <p className="text-sm text-white/70">Total Payments</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="tournaments" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white/10 backdrop-blur-md border-white/20">
            <TabsTrigger value="tournaments" className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/80">Tournament Management</TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/80">User Management</TabsTrigger>
            <TabsTrigger value="create" className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/80">Create Tournament</TabsTrigger>
          </TabsList>

          {/* Tournament Management */}
          <TabsContent value="tournaments" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Tournament Management</h2>
              <Badge variant="secondary">{tournaments?.length || 0} Active</Badge>
            </div>

            {tournamentsLoading ? (
              <div className="text-center py-8">Loading tournaments...</div>
            ) : (
              <div className="space-y-4">
                {tournaments?.map((tournament) => {
                  const isFillingFast = tournament.participants.length / tournament.maxParticipants > 0.8;
                  const revenue = tournament.participants.length * tournament.price;
                  return (
                    <Card key={tournament._id} className="shadow-card">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{tournament.title}</CardTitle>
                            <CardDescription>{new Date(tournament.date).toLocaleDateString()}</CardDescription>
                          </div>
                          <Badge 
                            variant={isFillingFast ? "destructive" : "secondary"}
                          >
                            {isFillingFast ? "Filling Fast" : tournament.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Participants</p>
                            <p className="font-semibold">{tournament.participants.length}/{tournament.maxParticipants}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Revenue</p>
                            <p className="font-semibold text-success">₹{revenue.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Fill Rate</p>
                            <p className="font-semibold">{Math.round((tournament.participants.length / tournament.maxParticipants) * 100)}%</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleDeleteTournament(tournament._id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                {(!tournaments || tournaments.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    No tournaments found
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* User Management */}
          <TabsContent value="users" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">User Management</h2>
              <Badge variant="secondary">{users?.length || 0} Active Users</Badge>
            </div>

            {usersLoading ? (
              <div className="text-center py-8">Loading users...</div>
            ) : (
              <div className="space-y-4">
                {users?.map((user) => (
                  <Card key={user._id} className="shadow-card">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-full bg-primary/10">
                            <UserCheck className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{user.name}</h3>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <p className="font-semibold">{user.tournamentsJoined || 0}</p>
                            <p className="text-xs text-muted-foreground">Tournaments</p>
                          </div>
                          <div className="text-center">
                            <p className="font-semibold text-success">₹{(user.totalSpent || 0).toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">Total Spent</p>
                          </div>
                          <Badge variant="secondary">{user.role}</Badge>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {(!users || users.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    No users found
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* Create Tournament */}
          <TabsContent value="create" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl hover:bg-white/20 transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Create New Tournament
                </CardTitle>
                <CardDescription>
                  Set up a new tournament with digital payment requirements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateTournament} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="tournament-name">Tournament Name</Label>
                      <Input
                        id="tournament-name"
                        placeholder="Enter tournament name"
                        value={newTournament.title}
                        onChange={(e) => setNewTournament(prev => ({ ...prev, title: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="tournament-location">Location</Label>
                      <Input
                        id="tournament-location"
                        placeholder="Enter location"
                        value={newTournament.location}
                        onChange={(e) => setNewTournament(prev => ({ ...prev, location: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="tournament-date">Date</Label>
                      <Input
                        id="tournament-date"
                        type="date"
                        value={newTournament.date}
                        onChange={(e) => setNewTournament(prev => ({ ...prev, date: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="tournament-time">Time</Label>
                      <Input
                        id="tournament-time"
                        type="time"
                        value={newTournament.time}
                        onChange={(e) => setNewTournament(prev => ({ ...prev, time: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="tournament-price">Entry Fee (₹)</Label>
                      <Input
                        id="tournament-price"
                        type="number"
                        placeholder="0"
                        value={newTournament.price}
                        onChange={(e) => setNewTournament(prev => ({ ...prev, price: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="tournament-participants">Max Participants</Label>
                      <Input
                        id="tournament-participants"
                        type="number"
                        placeholder="0"
                        value={newTournament.maxParticipants}
                        onChange={(e) => setNewTournament(prev => ({ ...prev, maxParticipants: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="tournament-prize">Prize Pool (₹)</Label>
                      <Input
                        id="tournament-prize"
                        type="number"
                        placeholder="0"
                        value={newTournament.prizePool}
                        onChange={(e) => setNewTournament(prev => ({ ...prev, prizePool: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="tournament-organizer">Organizer</Label>
                      <Input
                        id="tournament-organizer"
                        placeholder="Enter organizer name"
                        value={newTournament.organizer}
                        onChange={(e) => setNewTournament(prev => ({ ...prev, organizer: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="tournament-description">Description</Label>
                    <Input
                      id="tournament-description"
                      placeholder="Enter tournament description"
                      value={newTournament.description}
                      onChange={(e) => setNewTournament(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>

                  <Button type="submit" variant="tournament" size="lg" className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Tournament
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;