import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BaseModel } from '../../interfaces/base-model';
import { BaseData } from '../../interfaces/base-data';
import { BaseService } from '../../services/base/base.service';

@Component({
  selector: 'app-base-form-modal',
  templateUrl: './base-form-modal.component.html',
  styleUrl: './base-form-modal.component.css',
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class BaseFormModalComponent implements OnInit {
  @Input() contractId!: string;
  @Input() base?: BaseModel | null;
  @Output() save = new EventEmitter<BaseData>();
  @Output() cancel = new EventEmitter<void>();

  model = {
    name: '',
    street: '',
    number: '',
    complement: '',
    zipCode: '',
    neighborhood: '',
    city: '',
    state: '',
    latitude: '',
    longitude: '',
  };

  isEditMode = false;
  errors: { [key: string]: string } = {};
  isLoadingGeocode = false;
  geocodeError: string | null = null;
  canSave = false;
  private geocodeTimeout: any = null;

  constructor(private baseService: BaseService) {}

  ngOnInit(): void {
    if (this.base) {
      this.isEditMode = true;
      this.model.name = this.base.name || '';
      this.model.street = this.base.street || '';
      this.model.number = this.base.number || '';
      this.model.complement = this.base.complement || '';
      this.model.zipCode = this.base.zipCode || '';
      this.model.neighborhood = this.base.neighborhood || '';
      this.model.city = this.base.city || '';
      this.model.state = this.base.state || '';
      this.model.latitude = this.base.latitude?.toString() || '';
      this.model.longitude = this.base.longitude?.toString() || '';
    }
    this.updateCanSave();
  }

  validateForm(): boolean {
    this.errors = {};

    if (!this.model.name || this.model.name.trim() === '') {
      this.errors['name'] = 'Nome é obrigatório';
      return false;
    }

    if (!this.contractId) {
      this.errors['contractId'] = 'ContractId é obrigatório';
      return false;
    }

    // Validação opcional de CEP (formato brasileiro: 00000-000 ou 00000000)
    if (this.model.zipCode && this.model.zipCode.trim() !== '') {
      const zipCodeRegex = /^\d{5}-?\d{3}$/;
      if (!zipCodeRegex.test(this.model.zipCode.replace(/\D/g, ''))) {
        this.errors['zipCode'] = 'CEP inválido. Use o formato 00000-000';
        return false;
      }
    }

    // Validação de coordenadas (se informadas, devem ser números válidos)
    if (this.model.latitude && this.model.latitude.trim() !== '') {
      const lat = parseFloat(this.model.latitude);
      if (isNaN(lat) || lat < -90 || lat > 90) {
        this.errors['latitude'] = 'Latitude deve ser um número entre -90 e 90';
        return false;
      }
    }

    if (this.model.longitude && this.model.longitude.trim() !== '') {
      const lng = parseFloat(this.model.longitude);
      if (isNaN(lng) || lng < -180 || lng > 180) {
        this.errors['longitude'] = 'Longitude deve ser um número entre -180 e 180';
        return false;
      }
    }

    // No modo de criação, latitude e longitude são obrigatórias
    if (!this.isEditMode) {
      if (!this.model.latitude || this.model.latitude.trim() === '') {
        this.errors['latitude'] = 'Latitude é obrigatória. Preencha os campos de endereço para obter as coordenadas.';
        return false;
      }
      if (!this.model.longitude || this.model.longitude.trim() === '') {
        this.errors['longitude'] = 'Longitude é obrigatória. Preencha os campos de endereço para obter as coordenadas.';
        return false;
      }
    }

    return true;
  }

  onSubmit(): void {
    if (!this.canSave) {
      return;
    }

    if (!this.validateForm()) {
      return;
    }

    const baseData: BaseData = {
      name: this.model.name.trim(),
      street: this.model.street.trim() || null,
      number: this.model.number.trim() || null,
      complement: this.model.complement.trim() || null,
      zipCode: this.model.zipCode.trim() || null,
      neighborhood: this.model.neighborhood.trim() || null,
      city: this.model.city.trim() || null,
      state: this.model.state.trim() || null,
      latitude: this.model.latitude ? parseFloat(this.model.latitude) : null,
      longitude: this.model.longitude ? parseFloat(this.model.longitude) : null,
      contractId: this.contractId,
    };

    this.save.emit(baseData);
    this.hideModal();
  }

  hideModal(): void {
    const modal = document.getElementById('base-form-modal');
    if (modal) {
      modal.classList.add('hidden');
    }
    this.cancel.emit();
    this.resetForm();
  }

  showModal(): void {
    const modal = document.getElementById('base-form-modal');
    if (modal) {
      modal.classList.remove('hidden');
    }
  }

  resetForm(): void {
    this.model = {
      name: '',
      street: '',
      number: '',
      complement: '',
      zipCode: '',
      neighborhood: '',
      city: '',
      state: '',
      latitude: '',
      longitude: '',
    };
    this.errors = {};
    this.isEditMode = false;
    this.isLoadingGeocode = false;
    this.geocodeError = null;
    this.canSave = false;
    if (this.geocodeTimeout) {
      clearTimeout(this.geocodeTimeout);
      this.geocodeTimeout = null;
    }
  }

  onAddressFieldChange(): void {
    if (!this.isEditMode) {
      // Limpar coordenadas quando campos de endereço mudarem
      this.model.latitude = '';
      this.model.longitude = '';
      this.geocodeError = null;
      this.updateCanSave();

      // Debounce: aguardar 500ms após a última mudança antes de chamar geocoding
      if (this.geocodeTimeout) {
        clearTimeout(this.geocodeTimeout);
      }
      this.geocodeTimeout = setTimeout(() => {
        this.checkAndGeocode();
      }, 500);
    }
  }

  checkAndGeocode(): void {
    if (this.isEditMode || this.isLoadingGeocode) {
      return;
    }

    const hasRequiredFields = this.hasRequiredAddressFields();
    if (hasRequiredFields) {
      this.geocodeAddress();
    }
  }

  hasRequiredAddressFields(): boolean {
    return !!(
      this.model.street?.trim() &&
      this.model.number?.trim() &&
      this.model.neighborhood?.trim() &&
      this.model.city?.trim() &&
      this.model.state?.trim() &&
      this.model.zipCode?.trim()
    );
  }

  geocodeAddress(): void {
    if (this.isEditMode || this.isLoadingGeocode || !this.hasRequiredAddressFields()) {
      return;
    }

    this.isLoadingGeocode = true;
    this.geocodeError = null;
    this.updateCanSave();

    const addressData = {
      logradouro: this.model.street.trim(),
      numero: this.model.number.trim(),
      complemento: this.model.complement?.trim() || null,
      bairro: this.model.neighborhood.trim(),
      cidade: this.model.city.trim(),
      estado: this.model.state.trim().toUpperCase(),
      cep: this.model.zipCode.trim().replace(/\D/g, ''),
    };

    this.baseService.geocodeAddress(addressData).subscribe({
      next: (response) => {
        this.model.latitude = response.latitude.toString();
        this.model.longitude = response.longitude.toString();
        this.geocodeError = null;
        this.isLoadingGeocode = false;
        this.updateCanSave();
      },
      error: (err) => {
        this.isLoadingGeocode = false;
        this.model.latitude = '';
        this.model.longitude = '';
        
        if (err.status === 400) {
          this.geocodeError = err.error?.message || 'Erro de validação. Verifique os campos de endereço.';
        } else if (err.status === 403) {
          this.geocodeError = 'Acesso negado. Apenas usuários root podem usar esta funcionalidade.';
        } else if (err.status === 404) {
          this.geocodeError = 'Endereço não encontrado. Verifique os dados informados.';
        } else if (err.status === 500) {
          this.geocodeError = err.error?.message || 'Erro ao buscar coordenadas. Tente novamente.';
        } else {
          this.geocodeError = 'Erro ao buscar coordenadas. Tente novamente.';
        }
        this.updateCanSave();
      },
    });
  }

  updateCanSave(): void {
    if (this.isLoadingGeocode) {
      this.canSave = false;
      return;
    }

    if (!this.model.name || this.model.name.trim() === '') {
      this.canSave = false;
      return;
    }

    if (this.isEditMode) {
      this.canSave = true;
    } else {
      // No modo de criação, precisa ter latitude e longitude
      this.canSave = !!(
        this.model.latitude?.trim() &&
        this.model.longitude?.trim()
      );
    }
  }
}

