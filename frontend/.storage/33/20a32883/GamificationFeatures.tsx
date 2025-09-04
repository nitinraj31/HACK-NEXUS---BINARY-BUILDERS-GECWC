import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Award, 
  Trophy, 
  Star, 
  Target, 
  Users, 
  Zap, 
  Crown, 
  Medal,
  TrendingUp,
  Calendar,
  BookOpen,
  Gamepad2,
  Gift,
  Coins
} from 'lucide-react';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  maxProgress: number;
  points: number;
  unlocked: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface LeaderboardEntry {
  rank: number;
  name: string;
  points: number;
  avatar: string;
  badges: number;
  category: string;
}

export function AchievementSystem() {
  const [achievements, setAchievements] = useState<Achievement[]>([
    {
      id: '1',
      title: 'Early Bird',
      description: 'Wake up before 6 AM for 7 consecutive days',
      icon: <Award className="h-6 w-6" />,
      progress: 5,
      maxProgress: 7,
      points: 100,
      unlocked: false,
      rarity: 'common'
    },
    {
      id: '2',
      title: 'Clean Freak',
      description: 'Maintain room cleanliness score above 90% for a month',
      icon: <Star className="h-6 w-6" />,
      progress: 28,
      maxProgress: 30,
      points: 250,
      unlocked: false,
      rarity: 'rare'
    },
    {
      id: '3',
      title: 'Social Butterfly',
      description: 'Participate in 10 hostel events',
      icon: <Users className="h-6 w-6" />,
      progress: 10,
      maxProgress: 10,
      points: 200,
      unlocked: true,
      rarity: 'epic'
    },
    {
      id: '4',
      title: 'Study Master',
      description: 'Book study rooms 50 times',
      icon: <BookOpen className="h-6 w-6" />,
      progress: 35,
      maxProgress: 50,
      points: 300,
      unlocked: false,
      rarity: 'rare'
    },
    {
      id: '5',
      title: 'Hostel Legend',
      description: 'Earn 1000 total points',
      icon: <Crown className="h-6 w-6" />,
      progress: 750,
      maxProgress: 1000,
      points: 500,
      unlocked: false,
      rarity: 'legendary'
    }
  ]);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-500 border-gray-200';
      case 'rare': return 'text-blue-500 border-blue-200';
      case 'epic': return 'text-purple-500 border-purple-200';
      case 'legendary': return 'text-yellow-500 border-yellow-200';
      default: return 'text-gray-500 border-gray-200';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          <span>Achievements</span>
        </CardTitle>
        <CardDescription>Unlock badges and earn points for good behavior</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={`p-4 border rounded-lg transition-all ${
                achievement.unlocked ? 'bg-green-50 border-green-200' : 'bg-gray-50'
              } ${getRarityColor(achievement.rarity)}`}
            >
              <div className="flex items-start space-x-3">
                <div className={`${achievement.unlocked ? 'text-green-500' : 'text-gray-400'}`}>
                  {achievement.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-medium text-sm">{achievement.title}</h3>
                    <Badge variant="outline" className="text-xs capitalize">
                      {achievement.rarity}
                    </Badge>
                    {achievement.unlocked && <Medal className="h-4 w-4 text-yellow-500" />}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{achievement.description}</p>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span>Progress</span>
                      <span>{achievement.progress}/{achievement.maxProgress}</span>
                    </div>
                    <Progress 
                      value={(achievement.progress / achievement.maxProgress) * 100} 
                      className="h-2"
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500">Reward: {achievement.points} points</span>
                    {achievement.unlocked && (
                      <Badge className="text-xs bg-green-100 text-green-800">Unlocked!</Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function LeaderboardSystem() {
  const [activeTab, setActiveTab] = useState('overall');
  const [leaderboards, setLeaderboards] = useState({
    overall: [
      { rank: 1, name: 'Arjun Patel', points: 1250, avatar: 'AP', badges: 12, category: 'Overall Champion' },
      { rank: 2, name: 'Priya Sharma', points: 1180, avatar: 'PS', badges: 10, category: 'Study Master' },
      { rank: 3, name: 'Rahul Kumar', points: 1050, avatar: 'RK', badges: 9, category: 'Social Star' },
      { rank: 4, name: 'Sneha Gupta', points: 980, avatar: 'SG', badges: 8, category: 'Clean Champion' },
      { rank: 5, name: 'Vikram Singh', points: 920, avatar: 'VS', badges: 7, category: 'Early Bird' }
    ],
    cleanliness: [
      { rank: 1, name: 'Sneha Gupta', points: 98, avatar: 'SG', badges: 8, category: 'Cleanliness Score' },
      { rank: 2, name: 'Arjun Patel', points: 96, avatar: 'AP', badges: 12, category: 'Cleanliness Score' },
      { rank: 3, name: 'Priya Sharma', points: 94, avatar: 'PS', badges: 10, category: 'Cleanliness Score' }
    ],
    attendance: [
      { rank: 1, name: 'Vikram Singh', points: 100, avatar: 'VS', badges: 7, category: 'Attendance %' },
      { rank: 2, name: 'Rahul Kumar', points: 98, avatar: 'RK', badges: 9, category: 'Attendance %' },
      { rank: 3, name: 'Priya Sharma', points: 96, avatar: 'PS', badges: 10, category: 'Attendance %' }
    ]
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <TrendingUp className="h-5 w-5 text-blue-500" />
          <span>Leaderboards</span>
        </CardTitle>
        <CardDescription>Compete with fellow hostelites</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overall">Overall</TabsTrigger>
            <TabsTrigger value="cleanliness">Cleanliness</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
          </TabsList>
          
          {Object.entries(leaderboards).map(([category, entries]) => (
            <TabsContent key={category} value={category} className="space-y-4">
              {entries.map((entry, index) => (
                <div
                  key={entry.rank}
                  className={`flex items-center space-x-4 p-3 rounded-lg border ${
                    entry.rank === 1 ? 'bg-yellow-50 border-yellow-200' :
                    entry.rank === 2 ? 'bg-gray-50 border-gray-200' :
                    entry.rank === 3 ? 'bg-orange-50 border-orange-200' :
                    'bg-white border-gray-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      entry.rank === 1 ? 'bg-yellow-500 text-white' :
                      entry.rank === 2 ? 'bg-gray-400 text-white' :
                      entry.rank === 3 ? 'bg-orange-500 text-white' :
                      'bg-blue-500 text-white'
                    }`}>
                      {entry.rank}
                    </div>
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>{entry.avatar}</AvatarFallback>
                    </Avatar>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium">{entry.name}</h3>
                      {entry.rank <= 3 && (
                        <Crown className={`h-4 w-4 ${
                          entry.rank === 1 ? 'text-yellow-500' :
                          entry.rank === 2 ? 'text-gray-400' :
                          'text-orange-500'
                        }`} />
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{entry.category}</p>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-lg">{entry.points}</div>
                    <div className="text-sm text-gray-500">{entry.badges} badges</div>
                  </div>
                </div>
              ))}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}

export function RewardSystem() {
  const [userPoints, setUserPoints] = useState(750);
  const [rewards, setRewards] = useState([
    { id: '1', name: 'Free Laundry Service', cost: 100, available: true, icon: <Gift className="h-5 w-5" /> },
    { id: '2', name: 'Extra Mess Meal', cost: 150, available: true, icon: <Utensils className="h-5 w-5" /> },
    { id: '3', name: 'Late Night Study Room', cost: 200, available: true, icon: <BookOpen className="h-5 w-5" /> },
    { id: '4', name: 'Weekend Home Pass', cost: 300, available: true, icon: <Calendar className="h-5 w-5" /> },
    { id: '5', name: 'Premium Room Upgrade', cost: 500, available: true, icon: <Star className="h-5 w-5" /> },
    { id: '6', name: 'Hostel Merchandise', cost: 250, available: false, icon: <Gift className="h-5 w-5" /> }
  ]);

  const redeemReward = (rewardId: string, cost: number) => {
    if (userPoints >= cost) {
      setUserPoints(prev => prev - cost);
      setRewards(prev => prev.map(reward => 
        reward.id === rewardId ? { ...reward, available: false } : reward
      ));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Coins className="h-5 w-5 text-green-500" />
          <span>Reward Store</span>
        </CardTitle>
        <CardDescription>Redeem your points for exciting rewards</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">Your Points</h3>
              <p className="text-sm text-gray-600">Available for redemption</p>
            </div>
            <div className="text-3xl font-bold text-blue-600">{userPoints}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rewards.map((reward) => (
            <div
              key={reward.id}
              className={`p-4 border rounded-lg transition-all ${
                reward.available && userPoints >= reward.cost
                  ? 'border-green-200 bg-green-50'
                  : reward.available
                  ? 'border-gray-200 bg-white'
                  : 'border-gray-100 bg-gray-50 opacity-60'
              }`}
            >
              <div className="flex items-center space-x-3 mb-3">
                <div className="text-blue-500">{reward.icon}</div>
                <div className="flex-1">
                  <h3 className="font-medium">{reward.name}</h3>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {reward.cost} points
                    </Badge>
                    {!reward.available && (
                      <Badge className="text-xs bg-red-100 text-red-800">Redeemed</Badge>
                    )}
                  </div>
                </div>
              </div>
              <Button
                onClick={() => redeemReward(reward.id, reward.cost)}
                disabled={!reward.available || userPoints < reward.cost}
                className="w-full"
                size="sm"
              >
                {!reward.available ? 'Redeemed' : 
                 userPoints < reward.cost ? 'Not Enough Points' : 'Redeem'}
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function SocialFeatures() {
  const [studyGroups, setStudyGroups] = useState([
    { id: '1', name: 'Data Structures Study Group', members: 8, subject: 'Computer Science', nextSession: '2024-03-15 18:00' },
    { id: '2', name: 'Physics Problem Solving', members: 6, subject: 'Physics', nextSession: '2024-03-16 19:00' },
    { id: '3', name: 'English Literature Club', members: 12, subject: 'Literature', nextSession: '2024-03-17 17:00' }
  ]);

  const [hobbyClubs, setHobbyClubs] = useState([
    { id: '1', name: 'Photography Club', members: 15, activity: 'Weekend Photo Walk', nextEvent: '2024-03-16 08:00' },
    { id: '2', name: 'Gaming Squad', members: 20, activity: 'Tournament Night', nextEvent: '2024-03-15 20:00' },
    { id: '3', name: 'Music Jam Session', members: 10, activity: 'Open Mic Night', nextEvent: '2024-03-18 19:00' }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Users className="h-5 w-5 text-purple-500" />
          <span>Social Hub</span>
        </CardTitle>
        <CardDescription>Connect with fellow students</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="study" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="study">Study Groups</TabsTrigger>
            <TabsTrigger value="hobbies">Hobby Clubs</TabsTrigger>
          </TabsList>
          
          <TabsContent value="study" className="space-y-4">
            {studyGroups.map((group) => (
              <div key={group.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium">{group.name}</h3>
                  <Badge variant="outline">{group.members} members</Badge>
                </div>
                <p className="text-sm text-gray-600 mb-2">Subject: {group.subject}</p>
                <p className="text-xs text-gray-500 mb-3">Next session: {new Date(group.nextSession).toLocaleString()}</p>
                <Button size="sm" className="w-full">Join Group</Button>
              </div>
            ))}
          </TabsContent>
          
          <TabsContent value="hobbies" className="space-y-4">
            {hobbyClubs.map((club) => (
              <div key={club.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium">{club.name}</h3>
                  <Badge variant="outline">{club.members} members</Badge>
                </div>
                <p className="text-sm text-gray-600 mb-2">Activity: {club.activity}</p>
                <p className="text-xs text-gray-500 mb-3">Next event: {new Date(club.nextEvent).toLocaleString()}</p>
                <Button size="sm" className="w-full">Join Club</Button>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}