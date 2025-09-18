import {
  users,
  workouts,
  challenges,
  challengeParticipants,
  badges,
  userBadges,
  rewards,
  userRewards,
  friendships,
  friendChallenges,
  notifications,
  type User,
  type UpsertUser,
  type Workout,
  type InsertWorkout,
  type Challenge,
  type InsertChallenge,
  type ChallengeParticipant,
  type Badge,
  type InsertBadge,
  type UserBadge,
  type Reward,
  type InsertReward,
  type UserReward,
  type Friendship,
  type FriendChallenge,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, or, gte, lte, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;

  // Workout operations
  createWorkout(workout: InsertWorkout): Promise<Workout>;
  getUserWorkouts(userId: string, limit?: number): Promise<Workout[]>;
  getWorkout(id: string): Promise<Workout | undefined>;
  updateWorkout(id: string, updates: Partial<Workout>): Promise<Workout>;
  deleteWorkout(id: string): Promise<void>;
  getUserWorkoutStats(userId: string, days?: number): Promise<{
    totalWorkouts: number;
    totalCalories: number;
    totalDuration: number;
    totalDistance: number;
  }>;

  // Challenge operations
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  getChallenges(status?: string): Promise<Challenge[]>;
  getChallenge(id: string): Promise<Challenge | undefined>;
  updateChallenge(id: string, updates: Partial<Challenge>): Promise<Challenge>;
  deleteChallenge(id: string): Promise<void>;
  joinChallenge(challengeId: string, userId: string): Promise<ChallengeParticipant>;
  getUserChallenges(userId: string): Promise<ChallengeParticipant[]>;
  updateChallengeProgress(challengeId: string, userId: string, progress: number): Promise<void>;
  completeChallengeParticipation(challengeId: string, userId: string): Promise<void>;

  // Badge operations
  createBadge(badge: InsertBadge): Promise<Badge>;
  getBadges(): Promise<Badge[]>;
  awardBadge(userId: string, badgeId: string): Promise<UserBadge>;
  getUserBadges(userId: string): Promise<UserBadge[]>;
  checkAndAwardBadges(userId: string): Promise<UserBadge[]>;

  // Reward operations
  createReward(reward: InsertReward): Promise<Reward>;
  getRewards(): Promise<Reward[]>;
  redeemReward(userId: string, rewardId: string): Promise<UserReward>;
  getUserRewards(userId: string): Promise<UserReward[]>;

  // Social operations
  sendFriendRequest(requesterId: string, addresseeId: string): Promise<Friendship>;
  acceptFriendRequest(requesterId: string, addresseeId: string): Promise<void>;
  getUserFriends(userId: string): Promise<User[]>;
  createFriendChallenge(challenge: Omit<FriendChallenge, 'id' | 'createdAt'>): Promise<FriendChallenge>;
  getFriendChallenges(userId: string): Promise<FriendChallenge[]>;

  // Leaderboard operations
  getLeaderboard(type: 'points' | 'calories' | 'streak', limit?: number): Promise<User[]>;
  getUserRanking(userId: string, type: 'points' | 'calories' | 'streak'): Promise<number>;

  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string, unreadOnly?: boolean): Promise<Notification[]>;
  markNotificationRead(id: string): Promise<void>;
  markAllNotificationsRead(userId: string): Promise<void>;

  // Analytics operations
  getSystemStats(): Promise<{
    totalUsers: number;
    totalWorkouts: number;
    activeChallenges: number;
    badgesAwarded: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Workout operations
  async createWorkout(workout: InsertWorkout): Promise<Workout> {
    const [newWorkout] = await db.insert(workouts).values(workout).returning();
    
    // Update user stats and streak
    await this.updateUserStatsAfterWorkout(workout.userId);
    
    return newWorkout;
  }

  async getUserWorkouts(userId: string, limit = 20): Promise<Workout[]> {
    return await db
      .select()
      .from(workouts)
      .where(eq(workouts.userId, userId))
      .orderBy(desc(workouts.createdAt))
      .limit(limit);
  }

  async getWorkout(id: string): Promise<Workout | undefined> {
    const [workout] = await db.select().from(workouts).where(eq(workouts.id, id));
    return workout;
  }

  async updateWorkout(id: string, updates: Partial<Workout>): Promise<Workout> {
    const [workout] = await db
      .update(workouts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(workouts.id, id))
      .returning();
    return workout;
  }

  async deleteWorkout(id: string): Promise<void> {
    await db.delete(workouts).where(eq(workouts.id, id));
  }

  async getUserWorkoutStats(userId: string, days = 30): Promise<{
    totalWorkouts: number;
    totalCalories: number;
    totalDuration: number;
    totalDistance: number;
  }> {
    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - days);

    const [stats] = await db
      .select({
        totalWorkouts: count(),
        totalCalories: sql<number>`COALESCE(SUM(${workouts.calories}), 0)`,
        totalDuration: sql<number>`COALESCE(SUM(${workouts.duration}), 0)`,
        totalDistance: sql<number>`COALESCE(SUM(${workouts.distance}), 0)`,
      })
      .from(workouts)
      .where(
        and(
          eq(workouts.userId, userId),
          gte(workouts.createdAt, sinceDate)
        )
      );

    return {
      totalWorkouts: Number(stats.totalWorkouts),
      totalCalories: Number(stats.totalCalories),
      totalDuration: Number(stats.totalDuration),
      totalDistance: Number(stats.totalDistance),
    };
  }

  // Challenge operations
  async createChallenge(challenge: InsertChallenge): Promise<Challenge> {
    const [newChallenge] = await db.insert(challenges).values(challenge).returning();
    return newChallenge;
  }

  async getChallenges(status?: string): Promise<Challenge[]> {
    const query = db.select().from(challenges);
    if (status) {
      query.where(eq(challenges.status, status as any));
    }
    return await query.orderBy(desc(challenges.createdAt));
  }

  async getChallenge(id: string): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge;
  }

  async updateChallenge(id: string, updates: Partial<Challenge>): Promise<Challenge> {
    const [challenge] = await db
      .update(challenges)
      .set(updates)
      .where(eq(challenges.id, id))
      .returning();
    return challenge;
  }

  async deleteChallenge(id: string): Promise<void> {
    await db.delete(challenges).where(eq(challenges.id, id));
  }

  async joinChallenge(challengeId: string, userId: string): Promise<ChallengeParticipant> {
    const [participant] = await db
      .insert(challengeParticipants)
      .values({ challengeId, userId })
      .returning();
    return participant;
  }

  async getUserChallenges(userId: string): Promise<ChallengeParticipant[]> {
    return await db
      .select()
      .from(challengeParticipants)
      .where(eq(challengeParticipants.userId, userId))
      .orderBy(desc(challengeParticipants.joinedAt));
  }

  async updateChallengeProgress(challengeId: string, userId: string, progress: number): Promise<void> {
    await db
      .update(challengeParticipants)
      .set({ progress })
      .where(
        and(
          eq(challengeParticipants.challengeId, challengeId),
          eq(challengeParticipants.userId, userId)
        )
      );
  }

  async completeChallengeParticipation(challengeId: string, userId: string): Promise<void> {
    await db
      .update(challengeParticipants)
      .set({ completed: true, completedAt: new Date() })
      .where(
        and(
          eq(challengeParticipants.challengeId, challengeId),
          eq(challengeParticipants.userId, userId)
        )
      );

    // Award challenge completion points
    const challenge = await this.getChallenge(challengeId);
    if (challenge) {
      await this.addUserPoints(userId, challenge.reward);
    }
  }

  // Badge operations
  async createBadge(badge: InsertBadge): Promise<Badge> {
    const [newBadge] = await db.insert(badges).values(badge).returning();
    return newBadge;
  }

  async getBadges(): Promise<Badge[]> {
    return await db.select().from(badges).orderBy(asc(badges.name));
  }

  async awardBadge(userId: string, badgeId: string): Promise<UserBadge> {
    const [userBadge] = await db
      .insert(userBadges)
      .values({ userId, badgeId })
      .returning();
    
    // Award points for earning badge
    const badge = await db.select().from(badges).where(eq(badges.id, badgeId));
    if (badge[0]) {
      await this.addUserPoints(userId, badge[0].points);
    }

    return userBadge;
  }

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    return await db
      .select()
      .from(userBadges)
      .where(eq(userBadges.userId, userId))
      .orderBy(desc(userBadges.earnedAt));
  }

  async checkAndAwardBadges(userId: string): Promise<UserBadge[]> {
    const user = await this.getUser(userId);
    if (!user) return [];

    const allBadges = await this.getBadges();
    const earnedBadges = await this.getUserBadges(userId);
    const earnedBadgeIds = earnedBadges.map(ub => ub.badgeId);
    
    const newBadges: UserBadge[] = [];
    
    for (const badge of allBadges) {
      if (earnedBadgeIds.includes(badge.id)) continue;
      
      let shouldAward = false;
      
      switch (badge.type) {
        case 'streak':
          shouldAward = user.currentStreak >= badge.requirement;
          break;
        case 'workouts':
          const workoutCount = await db
            .select({ count: count() })
            .from(workouts)
            .where(eq(workouts.userId, userId));
          shouldAward = Number(workoutCount[0].count) >= badge.requirement;
          break;
        case 'calories':
          const calorieStats = await this.getUserWorkoutStats(userId, 365);
          shouldAward = calorieStats.totalCalories >= badge.requirement;
          break;
        case 'distance':
          const distanceStats = await this.getUserWorkoutStats(userId, 365);
          shouldAward = distanceStats.totalDistance >= badge.requirement;
          break;
      }
      
      if (shouldAward) {
        const newBadge = await this.awardBadge(userId, badge.id);
        newBadges.push(newBadge);
        
        // Create notification
        await this.createNotification({
          userId,
          type: 'achievement',
          title: 'Badge Earned!',
          message: `You've earned the "${badge.name}" badge!`,
        });
      }
    }
    
    return newBadges;
  }

  // Reward operations
  async createReward(reward: InsertReward): Promise<Reward> {
    const [newReward] = await db.insert(rewards).values(reward).returning();
    return newReward;
  }

  async getRewards(): Promise<Reward[]> {
    return await db.select().from(rewards).where(eq(rewards.available, true));
  }

  async redeemReward(userId: string, rewardId: string): Promise<UserReward> {
    const user = await this.getUser(userId);
    const reward = await db.select().from(rewards).where(eq(rewards.id, rewardId));
    
    if (!user || !reward[0]) {
      throw new Error('User or reward not found');
    }
    
    if (user.totalPoints < reward[0].cost) {
      throw new Error('Insufficient points');
    }
    
    // Deduct points
    await this.updateUser(userId, {
      totalPoints: user.totalPoints - reward[0].cost,
    });
    
    const [userReward] = await db
      .insert(userRewards)
      .values({ userId, rewardId })
      .returning();
    
    return userReward;
  }

  async getUserRewards(userId: string): Promise<UserReward[]> {
    return await db
      .select()
      .from(userRewards)
      .where(eq(userRewards.userId, userId))
      .orderBy(desc(userRewards.redeemedAt));
  }

  // Social operations
  async sendFriendRequest(requesterId: string, addresseeId: string): Promise<Friendship> {
    const [friendship] = await db
      .insert(friendships)
      .values({ requesterId, addresseeId })
      .returning();
    return friendship;
  }

  async acceptFriendRequest(requesterId: string, addresseeId: string): Promise<void> {
    await db
      .update(friendships)
      .set({ accepted: true })
      .where(
        and(
          eq(friendships.requesterId, requesterId),
          eq(friendships.addresseeId, addresseeId)
        )
      );
  }

  async getUserFriends(userId: string): Promise<User[]> {
    const friends = await db
      .select()
      .from(friendships)
      .where(
        and(
          or(
            eq(friendships.requesterId, userId),
            eq(friendships.addresseeId, userId)
          ),
          eq(friendships.accepted, true)
        )
      );
    
    const friendIds = friends.map(f => 
      f.requesterId === userId ? f.addresseeId : f.requesterId
    );
    
    if (friendIds.length === 0) return [];
    
    return await db
      .select()
      .from(users)
      .where(sql`${users.id} IN (${friendIds.map(id => `'${id}'`).join(', ')})`);
  }

  async createFriendChallenge(challenge: Omit<FriendChallenge, 'id' | 'createdAt'>): Promise<FriendChallenge> {
    const [newChallenge] = await db
      .insert(friendChallenges)
      .values(challenge)
      .returning();
    return newChallenge;
  }

  async getFriendChallenges(userId: string): Promise<FriendChallenge[]> {
    return await db
      .select()
      .from(friendChallenges)
      .where(
        or(
          eq(friendChallenges.challengerId, userId),
          eq(friendChallenges.challengeeId, userId)
        )
      )
      .orderBy(desc(friendChallenges.createdAt));
  }

  // Leaderboard operations
  async getLeaderboard(type: 'points' | 'calories' | 'streak', limit = 50): Promise<User[]> {
    let orderBy;
    switch (type) {
      case 'points':
        orderBy = desc(users.totalPoints);
        break;
      case 'streak':
        orderBy = desc(users.currentStreak);
        break;
      case 'calories':
        // For calories, we need to join with workouts and sum
        const calorieLeaderboard = await db
          .select({
            id: users.id,
            email: users.email,
            firstName: users.firstName,
            lastName: users.lastName,
            profileImageUrl: users.profileImageUrl,
            totalPoints: users.totalPoints,
            level: users.level,
            currentStreak: users.currentStreak,
            totalCalories: sql<number>`COALESCE(SUM(${workouts.calories}), 0)`,
          })
          .from(users)
          .leftJoin(workouts, eq(workouts.userId, users.id))
          .groupBy(users.id)
          .orderBy(desc(sql`COALESCE(SUM(${workouts.calories}), 0)`))
          .limit(limit);
        
        return calorieLeaderboard.map(row => ({
          ...row,
          weight: null,
          height: null,
          age: null,
          fitnessGoals: null,
          activityPreferences: null,
          longestStreak: 0,
          lastWorkoutDate: null,
          isAdmin: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        }));
    }
    
    return await db
      .select()
      .from(users)
      .orderBy(orderBy!)
      .limit(limit);
  }

  async getUserRanking(userId: string, type: 'points' | 'calories' | 'streak'): Promise<number> {
    let rankingQuery;
    
    switch (type) {
      case 'points':
        rankingQuery = db
          .select({ count: count() })
          .from(users)
          .where(
            sql`${users.totalPoints} > (SELECT ${users.totalPoints} FROM ${users} WHERE ${users.id} = ${userId})`
          );
        break;
      case 'streak':
        rankingQuery = db
          .select({ count: count() })
          .from(users)
          .where(
            sql`${users.currentStreak} > (SELECT ${users.currentStreak} FROM ${users} WHERE ${users.id} = ${userId})`
          );
        break;
      case 'calories':
        rankingQuery = db
          .select({ count: count() })
          .from(
            db
              .select({
                userId: users.id,
                totalCalories: sql<number>`COALESCE(SUM(${workouts.calories}), 0)`,
              })
              .from(users)
              .leftJoin(workouts, eq(workouts.userId, users.id))
              .groupBy(users.id)
              .as('user_calories')
          )
          .where(
            sql`user_calories.total_calories > (
              SELECT COALESCE(SUM(${workouts.calories}), 0) 
              FROM ${workouts} 
              WHERE ${workouts.userId} = ${userId}
            )`
          );
        break;
    }
    
    const [result] = await rankingQuery!;
    return Number(result.count) + 1;
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return newNotification;
  }

  async getUserNotifications(userId: string, unreadOnly = false): Promise<Notification[]> {
    const query = db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId));
    
    if (unreadOnly) {
      query.where(eq(notifications.read, false));
    }
    
    return await query.orderBy(desc(notifications.createdAt));
  }

  async markNotificationRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id));
  }

  async markAllNotificationsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.userId, userId));
  }

  // Analytics operations
  async getSystemStats(): Promise<{
    totalUsers: number;
    totalWorkouts: number;
    activeChallenges: number;
    badgesAwarded: number;
  }> {
    const [userCount] = await db.select({ count: count() }).from(users);
    const [workoutCount] = await db.select({ count: count() }).from(workouts);
    const [challengeCount] = await db
      .select({ count: count() })
      .from(challenges)
      .where(eq(challenges.status, 'active'));
    const [badgeCount] = await db.select({ count: count() }).from(userBadges);

    return {
      totalUsers: Number(userCount.count),
      totalWorkouts: Number(workoutCount.count),
      activeChallenges: Number(challengeCount.count),
      badgesAwarded: Number(badgeCount.count),
    };
  }

  // Helper methods
  private async addUserPoints(userId: string, points: number): Promise<void> {
    const user = await this.getUser(userId);
    if (!user) return;

    const newPoints = user.totalPoints + points;
    const newLevel = Math.floor(newPoints / 200) + 1; // 200 points per level
    
    await this.updateUser(userId, {
      totalPoints: newPoints,
      level: newLevel,
    });

    if (newLevel > user.level) {
      await this.createNotification({
        userId,
        type: 'achievement',
        title: 'Level Up!',
        message: `Congratulations! You've reached Level ${newLevel}!`,
      });
    }
  }

  private async updateUserStatsAfterWorkout(userId: string): Promise<void> {
    const user = await this.getUser(userId);
    if (!user) return;

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let newStreak = user.currentStreak;
    
    if (!user.lastWorkoutDate) {
      newStreak = 1;
    } else {
      const lastWorkout = new Date(user.lastWorkoutDate);
      const daysDiff = Math.floor((today.getTime() - lastWorkout.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        newStreak += 1;
      } else if (daysDiff > 1) {
        newStreak = 1;
      }
    }

    await this.updateUser(userId, {
      currentStreak: newStreak,
      longestStreak: Math.max(user.longestStreak, newStreak),
      lastWorkoutDate: today,
    });

    // Check for new badges
    await this.checkAndAwardBadges(userId);
  }
}

export const storage = new DatabaseStorage();
