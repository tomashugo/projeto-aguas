import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class GoogleMapsLoaderService {
  private isLoaded = false;
  private loadingPromise: Promise<void> | null = null;

  /**
   * Carrega o script do Google Maps dinamicamente
   * @returns Promise que resolve quando o script é carregado
   */
  load(): Promise<void> {
    // Se já está carregado, retorna Promise resolvida
    if (this.isLoaded) {
      return Promise.resolve();
    }

    // Se já está carregando, retorna a mesma Promise
    if (this.loadingPromise) {
      return this.loadingPromise;
    }

    // Cria nova Promise para carregar o script
    this.loadingPromise = new Promise((resolve, reject) => {
      // Verifica se o Google Maps já está disponível
      if (
        typeof (window as any).google !== 'undefined' &&
        (window as any).google.maps
      ) {
        this.isLoaded = true;
        this.loadingPromise = null;
        resolve();
        return;
      }

      // Verifica se o script já existe no DOM
      const existingScript = document.querySelector(
        'script[src*="maps.googleapis.com"]'
      );
      if (existingScript) {
        // Script existe, aguarda carregar
        existingScript.addEventListener('load', () => {
          this.isLoaded = true;
          this.loadingPromise = null;
          resolve();
        });
        existingScript.addEventListener('error', () => {
          this.loadingPromise = null;
          reject(new Error('Failed to load Google Maps script'));
        });
        return;
      }

      // Cria novo script tag
      const script = document.createElement('script');
      script.type = 'text/javascript';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${environment.GOOGLE_MAPS_API_KEY}`;
      script.async = true;
      script.defer = true;

      script.onload = () => {
        this.isLoaded = true;
        this.loadingPromise = null;
        resolve();
      };

      script.onerror = () => {
        this.loadingPromise = null;
        reject(new Error('Failed to load Google Maps script'));
      };

      document.head.appendChild(script);
    });

    return this.loadingPromise;
  }

  /**
   * Verifica se o Google Maps já foi carregado
   */
  isGoogleMapsLoaded(): boolean {
    return (
      this.isLoaded ||
      (typeof (window as any).google !== 'undefined' &&
        !!(window as any).google.maps)
    );
  }
}
