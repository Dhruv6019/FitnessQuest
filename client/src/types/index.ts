export interface LeaderboardEntry {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  totalPoints: number;
  level: number;
  currentStreak: number;
}

export interface WebSocketMessage {
  type: 'leaderboard_update' | 'notification' | 'challenge_update';
  data: any;
}

export interface ChallengeWithParticipation {
  id: string;
  title: string;
  description: string;
  type: string;
  target: number;
  duration: number;
  reward: number;
  status: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  progress?: number;
  completed?: boolean;
  joinedAt?: string;
}

export interface BadgeWithDetails {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: string;
  requirement: number;
  points: number;
  earnedAt?: string;
}
