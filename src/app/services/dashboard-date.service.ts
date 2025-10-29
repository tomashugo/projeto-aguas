import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DashboardDateService {
  private readonly date$ = new BehaviorSubject<string>(this.formatToday());

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    const urlDate = this.route.snapshot.queryParamMap.get('date');
    let initial: string | null = this.isValidDate(urlDate)
      ? (urlDate as string)
      : null;
    if (!initial) {
      try {
        const saved = localStorage.getItem('dashboardDate');
        if (this.isValidDate(saved)) initial = saved as string;
      } catch {
        // ignore storage errors
      }
    }
    if (!initial) initial = this.formatToday();
    this.date$.next(initial);
  }

  get selectedDate$() {
    return this.date$.asObservable();
  }

  get selectedDate(): string {
    return this.date$.value;
  }

  setDate(date: string): void {
    const normalized = this.normalize(date);
    if (!this.isValidDate(normalized)) return;
    if (normalized === this.date$.value) return;
    this.date$.next(normalized);
    // reflect in URL and localStorage
    this.router.navigate([], {
      queryParams: { date: normalized },
      queryParamsHandling: 'merge',
    });
    try {
      localStorage.setItem('dashboardDate', normalized);
    } catch {
      // ignore storage issues
    }
  }

  // yyyy-mm-dd in local (tenant) timezone assumption
  private formatToday(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private normalize(input: string | null | undefined): string {
    return (input || '').trim();
  }

  private isValidDate(input: string | null | undefined): boolean {
    if (!input) return false;
    // Accept strictly YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) return false;
    const d = new Date(input + 'T00:00:00');
    return !isNaN(d.getTime());
  }
}
