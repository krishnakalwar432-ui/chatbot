
export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  imageUrl?: string;
  groundingLinks?: { title: string; uri: string }[];
  isPending?: boolean;
  thought?: string; // Captures the model's reasoning process
}

export interface WorkoutStats {
  duration: number;
  calories: number;
  heartRate: number;
  totalVolume: number;
  intensityScore: number; // 0-100
}

export interface CoachConfig {
  intensity: 'Low' | 'Moderate' | 'High' | 'Elite';
  style: 'Encouraging' | 'Drill Sergeant' | 'Zen' | 'Technical';
  useSearch: boolean;
  generateVisuals: boolean;
  modelType: 'flash' | 'pro';
}
