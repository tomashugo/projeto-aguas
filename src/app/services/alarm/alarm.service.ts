import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, forkJoin, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Alarm, AlarmType, ALARM_MESSAGES } from '../../interfaces/alarm-model';
import { TeamLocationService, TeamLocation } from '../team-location/team-location.service';
import { ServiceBasketService } from '../service-basket/service-basket.service';
import { environment } from '../../../environments/environment';
import polyline from '@mapbox/polyline';

interface OperatorBasketInfo {
  accountId: string;
  operatorName: string;
  basketIds: string[];
  teamNames: string[];
  geometries: string[];
}

@Injectable({
  providedIn: 'root',
})
export class AlarmService {
  private alarmsSubject = new BehaviorSubject<Alarm[]>([]);
  public alarms$ = this.alarmsSubject.asObservable();

  // Distância em km para considerar fora da rota
  private readonly OFF_ROUTE_THRESHOLD_KM = 10;

  // Minutos para considerar localização desatualizada (penúltimo ciclo = 10 min)
  private readonly OUTDATED_LOCATION_THRESHOLD_MINUTES = 10;

  constructor(
    private teamLocationService: TeamLocationService,
    private serviceBasketService: ServiceBasketService,
    private http: HttpClient
  ) {}

  /**
   * Retorna opções HTTP com token de autenticação
   */
  private getHttpOptions() {
    const accessToken = localStorage.getItem('accessToken') as string;
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PATCH',
        'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
        Authorization: `Bearer ${accessToken}`,
      }),
    };
  }

  /**
   * Retorna todos os alarmes
   */
  getAllAlarms(): Alarm[] {
    return this.alarmsSubject.getValue();
  }

  /**
   * Retorna apenas alarmes ativos (sem data de fim)
   */
  getActiveAlarms(): Alarm[] {
    return this.alarmsSubject.getValue().filter((a) => a.endedAt === null);
  }

  /**
   * Retorna apenas alarmes inativos (com data de fim)
   */
  getInactiveAlarms(): Alarm[] {
    return this.alarmsSubject.getValue().filter((a) => a.endedAt !== null);
  }

  /**
   * Retorna contagem de alarmes ativos e não lidos
   */
  getActiveAlarmsCount(): number {
    return this.alarmsSubject
      .getValue()
      .filter((a) => a.endedAt === null && !a.isRead).length;
  }

  /**
   * Observable para contagem de alarmes ativos e não lidos
   */
  get activeAlarmsCount$(): Observable<number> {
    return this.alarms$.pipe(
      map((alarms) =>
        alarms.filter((a) => a.endedAt === null && !a.isRead).length
      )
    );
  }

  /**
   * Marca um alarme como lido
   */
  markAlarmAsRead(alarmId: string): void {
    this.updateReadStatus(alarmId, true).subscribe({
      next: () => {
        // Estado já atualizado pelo tap no updateReadStatus
      },
      error: (error) => {
        console.error('Erro ao marcar alarme como lido:', error);
        // Fallback: atualizar localmente mesmo em caso de erro
        const currentAlarms = this.alarmsSubject.getValue();
        const updatedAlarms = currentAlarms.map((alarm) =>
          alarm.id === alarmId ? { ...alarm, isRead: true } : alarm
        );
        this.alarmsSubject.next(updatedAlarms);
      },
    });
  }

  /**
   * Marca um alarme como não lido
   */
  markAlarmAsUnread(alarmId: string): void {
    this.updateReadStatus(alarmId, false).subscribe({
      next: () => {
        // Estado já atualizado pelo tap no updateReadStatus
      },
      error: (error) => {
        console.error('Erro ao marcar alarme como não lido:', error);
        // Fallback: atualizar localmente mesmo em caso de erro
        const currentAlarms = this.alarmsSubject.getValue();
        const updatedAlarms = currentAlarms.map((alarm) =>
          alarm.id === alarmId ? { ...alarm, isRead: false } : alarm
        );
        this.alarmsSubject.next(updatedAlarms);
      },
    });
  }

  /**
   * Verifica alarmes de todos os operadores
   * Deve ser chamado a cada 5 minutos (nos minutos 00, 05, 10... 55)
   */
  checkOperatorAlarms(contractId?: string): void {
    const todayStr = this.getTodayDateString();

    // PRIMEIRO: Carregar alarmes do backend junto com localizações e cestas
    forkJoin({
      locations: this.teamLocationService.getLatestByDate(todayStr).pipe(
        catchError(() => of({ teamLocations: [] }))
      ),
      baskets: this.serviceBasketService.listServiceBaskets(contractId).pipe(
        catchError(() => of({ serviceBaskets: [] }))
      ),
      // NOVO: Carregar alarmes do backend antes de criar novos
      backendAlarms: this.http.get<any>(
        `${environment.API_URL}/location-alarms${contractId ? `?contractId=${contractId}` : ''}`,
        this.getHttpOptions()
      ).pipe(
        map(response => {
          const alarmsArray = response?.alarms || [];
          return alarmsArray.map((a: any) => this.mapAlarmFromBackend(a));
        }),
        catchError((error) => {
          console.error('[AlarmService] Erro ao carregar alarmes do backend:', error);
          return of([]);
        })
      )
    }).subscribe(({ locations, baskets, backendAlarms }) => {
      const teamLocations: TeamLocation[] = locations?.teamLocations || [];
      const serviceBaskets: any[] = baskets?.serviceBaskets || [];

      // Filtra apenas cestas do dia de hoje que têm operador alocado
      const today = new Date(todayStr);
      const todayBaskets = serviceBaskets.filter((b) => {
        const plannedDate = b?.plannedDate ? new Date(b.plannedDate) : null;
        if (!plannedDate) return false;

        const isToday =
          plannedDate.getFullYear() === today.getFullYear() &&
          plannedDate.getMonth() === today.getMonth() &&
          plannedDate.getDate() === today.getDate();

        const hasOperator = Boolean(b?.accountId || b?.account?.id);
        return isToday && hasOperator;
      });

      // Agrupa cestas por operador
      const operatorBasketsMap = this.groupBasketsByOperator(todayBaskets);

      // Cria mapa de localizações por accountId
      const locationsByAccountId = new Map<string, TeamLocation>();
      teamLocations.forEach((loc) => {
        locationsByAccountId.set(loc.accountId, loc);
      });

      // Verifica alarmes para cada operador
      const now = new Date();
      // MUDANÇA: Usar alarmes do backend em vez do BehaviorSubject local
      const currentAlarms = backendAlarms;
      const newAlarms: Alarm[] = [];

      operatorBasketsMap.forEach((operatorInfo, accountId) => {
        const location = locationsByAccountId.get(accountId);

        // Verifica cada tipo de alarme
        const alarmResults = this.checkOperatorConditions(
          operatorInfo,
          location,
          now
        );

        alarmResults.forEach((result) => {
          if (result.shouldAlarm) {
            // Verifica se já existe um alarme ativo do mesmo tipo para este operador
            const existingAlarm = currentAlarms.find(
              (a: Alarm) =>
                a.accountId === accountId &&
                a.type === result.type &&
                a.endedAt === null
            );

            if (existingAlarm) {
              // Atualiza dados do alarme existente se necessário
              // Mantém o estado isRead do alarme existente
              const updatedAlarm = {
                ...existingAlarm,
                message: result.message,
                minutesSinceLastUpdate: result.minutesSinceLastUpdate,
                minDistanceFromRoutesKm: result.minDistanceFromRoutesKm,
              };
              newAlarms.push(updatedAlarm);
            } else {
              // Cria novo alarme com isRead: false por padrão
              newAlarms.push({
                id: this.generateAlarmId(),
                accountId,
                operatorName: operatorInfo.operatorName,
                basketIds: operatorInfo.basketIds,
                teamNames: operatorInfo.teamNames,
                type: result.type,
                message: result.message,
                startedAt: now,
                endedAt: null,
                isRead: false,
                minutesSinceLastUpdate: result.minutesSinceLastUpdate,
                minDistanceFromRoutesKm: result.minDistanceFromRoutesKm,
                contractId: contractId, // IMPORTANTE: Adiciona contractId ao alarme
              });
            }
          }
        });

        // Verifica se alarmes ativos devem ser finalizados
        currentAlarms.forEach((alarm: Alarm) => {
          if (alarm.accountId === accountId && alarm.endedAt === null) {
            const stillActive = alarmResults.some(
              (r) => r.type === alarm.type && r.shouldAlarm
            );

            if (!stillActive) {
              // Finaliza o alarme mantendo o estado isRead
              newAlarms.push({
                ...alarm,
                endedAt: now,
              });
            }
          }
        });
      });

      // Mantém alarmes inativos (histórico) e alarmes de operadores não verificados neste ciclo
      const finalAlarms: Alarm[] = [];

      // Adiciona alarmes inativos do histórico
      currentAlarms.forEach((alarm: Alarm) => {
        if (alarm.endedAt !== null) {
          // Verifica se não foi atualizado neste ciclo
          const wasUpdated = newAlarms.some((na) => na.id === alarm.id);
          if (!wasUpdated) {
            finalAlarms.push(alarm);
          }
        }
      });

      // Adiciona novos/atualizados alarmes
      newAlarms.forEach((alarm) => {
        // Evita duplicatas
        const exists = finalAlarms.some((fa) => fa.id === alarm.id);
        if (!exists) {
          finalAlarms.push(alarm);
        }
      });

      // Persiste alarmes no backend
      this.persistAlarms(finalAlarms, newAlarms, currentAlarms, contractId);
    });
  }

  /**
   * Persiste alarmes no backend
   */
  private persistAlarms(
    finalAlarms: Alarm[],
    newAlarms: Alarm[],
    currentAlarms: Alarm[],
    contractId?: string
  ): void {
    const requests: Observable<Alarm>[] = [];

    // Identifica alarmes novos e atualizados que precisam ser persistidos
    newAlarms.forEach((alarm) => {
      // Verifica se é um ID local (gerado pelo frontend) ou do backend
      const isLocalId = alarm.id.startsWith('alarm_');
      
      if (isLocalId) {
        // ID local - criar novo alarme no backend
        console.log('[AlarmService] Criando novo alarme no backend:', alarm.operatorName, alarm.type);
        requests.push(
          this.createOrUpdateAlarm(alarm, contractId).pipe(
            catchError((error) => {
              console.error(`[AlarmService] Erro ao criar alarme ${alarm.id}:`, error);
              return of(alarm);
            })
          )
        );
      } else {
        // ID do backend - verificar se precisa atualizar
        const backendAlarm = currentAlarms.find(ca => ca.id === alarm.id);
        
        if (backendAlarm && this.hasAlarmChanged(backendAlarm, alarm)) {
          console.log('[AlarmService] Atualizando alarme existente:', alarm.operatorName, alarm.type);
          requests.push(
            this.createOrUpdateAlarm(alarm, contractId).pipe(
              catchError((error) => {
                console.error(`[AlarmService] Erro ao atualizar alarme ${alarm.id}:`, error);
                return of(alarm);
              })
            )
          );
        } else if (!backendAlarm) {
          // Alarme não encontrado no backend, pode ter sido criado localmente
          // mas ainda não persistido - criar
          console.log('[AlarmService] Criando alarme não encontrado no backend:', alarm.operatorName, alarm.type);
          requests.push(
            this.createOrUpdateAlarm(alarm, contractId).pipe(
              catchError((error) => {
                console.error(`[AlarmService] Erro ao criar alarme ${alarm.id}:`, error);
                return of(alarm);
              })
            )
          );
        }
      }
    });

    // Identifica alarmes finalizados que precisam ser persistidos
    currentAlarms.forEach((alarm) => {
      if (alarm.endedAt === null) {
        // Verifica se este alarme foi finalizado em newAlarms
        const endedAlarm = newAlarms.find(
          (na) =>
            na.id === alarm.id &&
            na.accountId === alarm.accountId &&
            na.type === alarm.type &&
            na.endedAt !== null
        );

        if (endedAlarm) {
          // Alarme foi finalizado - usar endpoint específico de finalização
          console.log('[AlarmService] Finalizando alarme:', alarm.operatorName, alarm.type);
          requests.push(
            this.endAlarm(alarm.id).pipe(
              catchError((error) => {
                console.error(`[AlarmService] Erro ao finalizar alarme ${alarm.id}:`, error);
                return of(endedAlarm);
              })
            )
          );
        }
      }
    });

    // Executa todas as requisições em paralelo
    if (requests.length > 0) {
      forkJoin(requests).subscribe({
        next: (persistedAlarms) => {
          // Cria um mapa de alarmes persistidos por chave única
          const persistedMap = new Map<string, Alarm>();
          persistedAlarms.forEach((pa) => {
            const key = this.getAlarmKey(pa);
            persistedMap.set(key, pa);
          });

          // Atualiza os alarmes com os dados persistidos do backend
          const updatedFinalAlarms = finalAlarms.map((alarm) => {
            // Tenta encontrar por ID primeiro
            let persisted = persistedAlarms.find((pa) => pa.id === alarm.id);

            // Se não encontrou por ID, tenta por chave única
            if (!persisted) {
              const key = this.getAlarmKey(alarm);
              persisted = persistedMap.get(key);
            }

            // Se encontrou, usa o alarme persistido (com ID do backend)
            if (persisted) {
              return persisted;
            }

            // Caso contrário, mantém o alarme original
            return alarm;
          });

          this.alarmsSubject.next(updatedFinalAlarms);
        },
        error: (error) => {
          console.error('Erro ao persistir alarmes:', error);
          // Em caso de erro geral, mantém o estado local
          this.alarmsSubject.next(finalAlarms);
        },
      });
    } else {
      // Se não há requisições, apenas atualiza o estado local
      this.alarmsSubject.next(finalAlarms);
    }
  }

  /**
   * Agrupa cestas por operador
   */
  private groupBasketsByOperator(
    baskets: any[]
  ): Map<string, OperatorBasketInfo> {
    const map = new Map<string, OperatorBasketInfo>();

    baskets.forEach((basket) => {
      const accountId = String(basket?.accountId || basket?.account?.id);
      if (!accountId) return;

      const existing = map.get(accountId);

      if (existing) {
        existing.basketIds.push(String(basket.id));
        const teamName =
          basket?.team?.identifier || basket?.team?.name || 'Equipe sem nome';
        if (!existing.teamNames.includes(teamName)) {
          existing.teamNames.push(teamName);
        }
        if (basket.geometry) {
          existing.geometries.push(basket.geometry);
        }
      } else {
        const operatorName =
          basket?.account?.name || basket?.accountName || 'Operador';
        const teamName =
          basket?.team?.identifier || basket?.team?.name || 'Equipe sem nome';

        map.set(accountId, {
          accountId,
          operatorName,
          basketIds: [String(basket.id)],
          teamNames: [teamName],
          geometries: basket.geometry ? [basket.geometry] : [],
        });
      }
    });

    return map;
  }

  /**
   * Verifica condições de alarme para um operador
   */
  private checkOperatorConditions(
    operatorInfo: OperatorBasketInfo,
    location: TeamLocation | undefined,
    now: Date
  ): Array<{
    type: AlarmType;
    shouldAlarm: boolean;
    message: string;
    minutesSinceLastUpdate?: number;
    minDistanceFromRoutesKm?: number;
  }> {
    const results: Array<{
      type: AlarmType;
      shouldAlarm: boolean;
      message: string;
      minutesSinceLastUpdate?: number;
      minDistanceFromRoutesKm?: number;
    }> = [];

    // Verifica: Sem localização
    if (!location) {
      results.push({
        type: 'no_location',
        shouldAlarm: true,
        message: ALARM_MESSAGES.no_location,
      });
      // Se não tem localização, não pode verificar os outros alarmes
      return results;
    } else {
      results.push({
        type: 'no_location',
        shouldAlarm: false,
        message: '',
      });
    }

    // Verifica: Localização desatualizada
    const locationTime = new Date(location.timestamp || location.createdAt);
    const minutesSinceUpdate = Math.floor(
      (now.getTime() - locationTime.getTime()) / (1000 * 60)
    );

    if (minutesSinceUpdate >= this.OUTDATED_LOCATION_THRESHOLD_MINUTES) {
      results.push({
        type: 'outdated_location',
        shouldAlarm: true,
        message: `${ALARM_MESSAGES.outdated_location} - última há ${minutesSinceUpdate} minutos`,
        minutesSinceLastUpdate: minutesSinceUpdate,
      });
    } else {
      results.push({
        type: 'outdated_location',
        shouldAlarm: false,
        message: '',
      });
    }

    // Verifica: Fora da rota (somente se tiver geometrias)
    if (operatorInfo.geometries.length > 0) {
      const minDistance = this.calculateMinDistanceToAllRoutes(
        location.latitude,
        location.longitude,
        operatorInfo.geometries
      );

      if (minDistance > this.OFF_ROUTE_THRESHOLD_KM) {
        results.push({
          type: 'off_route',
          shouldAlarm: true,
          message: `${ALARM_MESSAGES.off_route} (${minDistance.toFixed(1)}km da rota mais próxima)`,
          minDistanceFromRoutesKm: minDistance,
        });
      } else {
        results.push({
          type: 'off_route',
          shouldAlarm: false,
          message: '',
        });
      }
    } else {
      // Sem geometrias, não verifica off_route
      results.push({
        type: 'off_route',
        shouldAlarm: false,
        message: '',
      });
    }

    return results;
  }

  /**
   * Calcula a menor distância do ponto a todas as rotas (polylines)
   * Só dispara alarme se estiver > 10km de TODAS as rotas
   */
  private calculateMinDistanceToAllRoutes(
    lat: number,
    lng: number,
    geometries: string[]
  ): number {
    let minDistance = Infinity;

    geometries.forEach((geometry) => {
      const distance = this.calculateMinDistanceToPolyline(lat, lng, geometry);
      if (distance < minDistance) {
        minDistance = distance;
      }
    });

    return minDistance;
  }

  /**
   * Calcula a distância mínima de um ponto a um polyline encoded
   */
  private calculateMinDistanceToPolyline(
    lat: number,
    lng: number,
    encodedPolyline: string
  ): number {
    try {
      // Decodifica o polyline
      const coordinates = polyline.decode(encodedPolyline);
      if (!coordinates || coordinates.length === 0) {
        return Infinity;
      }

      let minDistance = Infinity;

      // Verifica distância para cada ponto do polyline
      coordinates.forEach((coord: [number, number]) => {
        const pointLat = coord[0];
        const pointLng = coord[1];
        const distance = this.haversineDistance(lat, lng, pointLat, pointLng);
        if (distance < minDistance) {
          minDistance = distance;
        }
      });

      // Também verifica distância aos segmentos entre pontos consecutivos
      for (let i = 0; i < coordinates.length - 1; i++) {
        const segmentDistance = this.distanceToSegment(
          lat,
          lng,
          coordinates[i][0],
          coordinates[i][1],
          coordinates[i + 1][0],
          coordinates[i + 1][1]
        );
        if (segmentDistance < minDistance) {
          minDistance = segmentDistance;
        }
      }

      return minDistance;
    } catch (error) {
      console.error('Erro ao decodificar polyline:', error);
      return Infinity;
    }
  }

  /**
   * Calcula a distância de um ponto a um segmento de linha
   */
  private distanceToSegment(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;

    if (dx === 0 && dy === 0) {
      // Segmento é um ponto
      return this.haversineDistance(px, py, x1, y1);
    }

    // Calcula a projeção do ponto no segmento
    let t = ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy);
    t = Math.max(0, Math.min(1, t));

    const nearestX = x1 + t * dx;
    const nearestY = y1 + t * dy;

    return this.haversineDistance(px, py, nearestX, nearestY);
  }

  /**
   * Calcula a distância entre dois pontos usando a fórmula de Haversine
   */
  private haversineDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number {
    const R = 6371; // Raio da Terra em km
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private getTodayDateString(): string {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /**
   * Gera chave única para identificar alarmes por accountId, tipo e status
   */
  private getAlarmKey(alarm: { accountId: string; type: AlarmType; endedAt: Date | null }): string {
    return `${alarm.accountId}_${alarm.type}_${alarm.endedAt ? 'inactive' : 'active'}`;
  }

  /**
   * Verifica se um alarme foi modificado
   */
  private hasAlarmChanged(oldAlarm: Alarm, newAlarm: Alarm): boolean {
    return oldAlarm.message !== newAlarm.message ||
           oldAlarm.minutesSinceLastUpdate !== newAlarm.minutesSinceLastUpdate ||
           oldAlarm.minDistanceFromRoutesKm !== newAlarm.minDistanceFromRoutesKm ||
           oldAlarm.isRead !== newAlarm.isRead ||
           (oldAlarm.endedAt === null) !== (newAlarm.endedAt === null);
  }

  private generateAlarmId(): string {
    return `alarm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Limpa todos os alarmes (útil para testes ou reset)
   */
  clearAlarms(): void {
    this.alarmsSubject.next([]);
  }

  /**
   * Carrega alarmes do backend
   */
  loadAlarms(contractId?: string): Observable<Alarm[]> {
    let url = `${environment.API_URL}/location-alarms`;
    const params: string[] = [];
    
    // Carrega todos os alarmes (ativos e inativos) para exibir na página de alarmes
    if (contractId) {
      params.push(`contractId=${contractId}`);
    }
    
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }

    return this.http.get<any>(url, this.getHttpOptions()).pipe(
      map((response) => {
        // Tenta diferentes formatos de resposta
        let alarmsArray: any[] = [];
        if (Array.isArray(response)) {
          alarmsArray = response;
        } else if (response && response.alarms && Array.isArray(response.alarms)) {
          alarmsArray = response.alarms;
        } else if (response && response.data && Array.isArray(response.data)) {
          alarmsArray = response.data;
        } else {
          console.warn('[AlarmService] Formato de resposta não reconhecido:', response);
        }
        
        const alarms = alarmsArray.map((alarm) => this.mapAlarmFromBackend(alarm));
        
        this.alarmsSubject.next(alarms);
        
        return alarms;
      }),
      catchError((error) => {
        console.error('[AlarmService] Erro ao carregar alarmes do backend:', error);
        return of([]);
      })
    );
  }

  /**
   * Cria ou atualiza um alarme no backend
   */
  createOrUpdateAlarm(
    alarm: Alarm,
    contractId?: string
  ): Observable<Alarm> {
    const payload: any = {
      accountId: alarm.accountId,
      operatorName: alarm.operatorName,
      basketIds: alarm.basketIds,
      teamNames: alarm.teamNames,
      type: alarm.type,
      message: alarm.message,
      startedAt: alarm.startedAt instanceof Date
        ? alarm.startedAt.toISOString()
        : alarm.startedAt,
      endedAt:
        alarm.endedAt instanceof Date
          ? alarm.endedAt.toISOString()
          : alarm.endedAt,
      isRead: alarm.isRead,
    };

    if (alarm.minutesSinceLastUpdate !== undefined) {
      payload.minutesSinceLastUpdate = alarm.minutesSinceLastUpdate;
    }

    if (alarm.minDistanceFromRoutesKm !== undefined) {
      payload.minDistanceFromRoutesKm = alarm.minDistanceFromRoutesKm;
    }

    if (contractId) {
      payload.contractId = contractId;
    }

    return this.http
      .post<Alarm>(`${environment.API_URL}/location-alarms`, payload, this.getHttpOptions())
      .pipe(
        map((response) => this.mapAlarmFromBackend(response)),
        catchError((error) => {
          console.error('[AlarmService] Erro ao criar/atualizar alarme no backend:', error);
          throw error;
        })
      );
  }

  /**
   * Finaliza um alarme no backend
   */
  endAlarm(alarmId: string): Observable<Alarm> {
    return this.http
      .patch<Alarm>(
        `${environment.API_URL}/location-alarms/${alarmId}/end`,
        { endedAt: new Date().toISOString() },
        this.getHttpOptions()
      )
      .pipe(
        map((response) => this.mapAlarmFromBackend(response)),
        tap((updatedAlarm) => {
          const currentAlarms = this.alarmsSubject.getValue();
          const updatedAlarms = currentAlarms.map((alarm) =>
            alarm.id === alarmId ? updatedAlarm : alarm
          );
          this.alarmsSubject.next(updatedAlarms);
        }),
        catchError((error) => {
          console.error('Erro ao finalizar alarme no backend:', error);
          throw error;
        })
      );
  }

  /**
   * Atualiza o status de leitura de um alarme no backend
   */
  updateReadStatus(alarmId: string, isRead: boolean): Observable<Alarm> {
    return this.http
      .patch<Alarm>(
        `${environment.API_URL}/location-alarms/${alarmId}/read-status`,
        { isRead },
        this.getHttpOptions()
      )
      .pipe(
        map((response) => this.mapAlarmFromBackend(response)),
        tap((updatedAlarm) => {
          const currentAlarms = this.alarmsSubject.getValue();
          const updatedAlarms = currentAlarms.map((alarm) =>
            alarm.id === alarmId ? updatedAlarm : alarm
          );
          this.alarmsSubject.next(updatedAlarms);
        }),
        catchError((error) => {
          console.error('Erro ao atualizar status de leitura no backend:', error);
          throw error;
        })
      );
  }

  /**
   * Retorna contagem de alarmes ativos não lidos do backend
   */
  getActiveUnreadCount(contractId?: string): Observable<number> {
    let url = `${environment.API_URL}/location-alarms/count/active-unread`;
    if (contractId) {
      url += `?contractId=${contractId}`;
    }

    return this.http
      .get<{ count: number }>(url, this.getHttpOptions())
      .pipe(
        map((response) => response.count || 0),
        catchError((error) => {
          console.error('Erro ao obter contagem de alarmes do backend:', error);
          return of(0);
        })
      );
  }

  /**
   * Inicializa alarmes carregando do backend
   */
  initializeAlarms(contractId?: string): void {
    this.loadAlarms(contractId).subscribe({
      next: (alarms) => {
        console.log(`Carregados ${alarms.length} alarmes do backend`);
      },
      error: (error) => {
        console.error('Erro ao inicializar alarmes:', error);
      },
    });
  }

  /**
   * Converte alarme do formato do backend para o formato local
   */
  private mapAlarmFromBackend(alarm: any): Alarm {
    // Converte endedAt de forma mais robusta
    let endedAt: Date | null = null;
    
    // Verifica se endedAt existe E não é string vazia
    if (alarm.endedAt && alarm.endedAt !== '') {
      const endedAtDate = new Date(alarm.endedAt);
      // Verifica se a data é válida (não é Invalid Date)
      if (!isNaN(endedAtDate.getTime())) {
        endedAt = endedAtDate;
      } else {
        console.warn('[AlarmService] endedAt inválido recebido do backend:', alarm.endedAt, 'para alarme:', alarm.id);
      }
    }

    return {
      id: alarm.id,
      accountId: alarm.accountId,
      operatorName: alarm.operatorName,
      basketIds: alarm.basketIds || [],
      teamNames: alarm.teamNames || [],
      type: alarm.type,
      message: alarm.message,
      startedAt: alarm.startedAt
        ? new Date(alarm.startedAt)
        : new Date(),
      endedAt: endedAt,
      isRead: alarm.isRead || false,
      minutesSinceLastUpdate: alarm.minutesSinceLastUpdate,
      minDistanceFromRoutesKm: alarm.minDistanceFromRoutesKm,
      contractId: alarm.contractId,
      createdAt: alarm.createdAt ? new Date(alarm.createdAt) : undefined,
      updatedAt: alarm.updatedAt ? new Date(alarm.updatedAt) : undefined,
    };
  }
}

