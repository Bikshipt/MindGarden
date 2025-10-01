import { Activity, Achievement, UserData, GardenUpdate, Challenge } from '@mindgarden/types';

export class GamificationEngine {
  private achievements: Achievement[] = [
    { id: 'first_bloom', name: 'First Bloom', points: 100, criteria: 'Complete first day' },
    { id: 'steady_hand', name: 'Steady Hand', points: 200, criteria: '95% motion accuracy' },
    { id: 'voice_warrior', name: 'Voice Warrior', points: 150, criteria: '7-day voice streak' },
    { id: 'medication_master', name: 'Medication Master', points: 250, criteria: '30-day adherence' },
  ];

  calculatePoints(activity: Activity): number {
    const base = activity.type === 'vocal' ? 100 : activity.type === 'motion' ? 150 : activity.type === 'medication' ? 80 : 120;
    const qualityMultiplier = activity.quality ? 0.5 + 0.5 * Math.min(Math.max(activity.quality, 0), 1) : 1;
    return Math.round(base * qualityMultiplier);
  }

  checkAchievements(userData: UserData): Achievement[] {
    const unlocked: Achievement[] = [];
    if (userData.dailyStreaks >= 1) unlocked.push(this.achievements[0]);
    if (userData.recentActivities.some((a) => a.type === 'motion' && (a.quality || 0) >= 0.95)) unlocked.push(this.achievements[1]);
    if (userData.dailyStreaks >= 7 && userData.recentActivities.some((a) => a.type === 'vocal')) unlocked.push(this.achievements[2]);
    return unlocked;
  }

  updateGardenState(points: number, activities: Activity[]): GardenUpdate {
    const water = activities.filter((a) => a.type === 'vocal').length * 10;
    const sun = activities.filter((a) => a.type === 'motion').length * 10;
    const nutrient = activities.filter((a) => a.type === 'medication').length * 10;
    return {
      waterLevel: water,
      sunlightLevel: sun,
      nutrientLevel: nutrient,
      pointsAwarded: points,
    };
  }

  generateDailyChallenge(userData: UserData): Challenge {
    return {
      id: 'daily-' + new Date().toISOString().slice(0, 10),
      title: 'Complete today\'s trio',
      description: 'Do VocalCheck, MotionQuest, and PharmaTrust once today.',
      target: 3,
      rewardPoints: 200,
    };
  }
}

export default GamificationEngine;

