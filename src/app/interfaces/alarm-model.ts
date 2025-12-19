export type AlarmType = 'no_location' | 'outdated_location' | 'off_route';

export interface Alarm {
  id: string;
  accountId: string;
  operatorName: string;
  basketIds: string[];
  teamNames: string[];
  type: AlarmType;
  message: string;
  startedAt: Date;
  endedAt: Date | null;
  isRead: boolean;
  // Dados adicionais
  minutesSinceLastUpdate?: number;
  minDistanceFromRoutesKm?: number;
  // Campos do backend
  contractId?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export const ALARM_MESSAGES: Record<AlarmType, string> = {
  no_location: 'Falta de informações de localização para este usuário',
  outdated_location: 'Sem informações atualizadas de localização',
  off_route: 'Há mais de 10km da rota',
};

