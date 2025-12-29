export type FastState = {
  id: string;
  userId: string;
  label?: string;
  startedAt: string;
  endedAt?: string;
  durationHours?: number;
  status: 'active' | 'completed';
  createdAt: string;
};

export type FastStatus = {
  isActive: boolean;
  current?: {
    id: string;
    startedAt: string;
    elapsedHours: number;
    targetHours?: number;
  };
  recentFasts: Array<{
    id: string;
    startedAt: string;
    endedAt: string;
    durationHours: number;
  }>;
};
