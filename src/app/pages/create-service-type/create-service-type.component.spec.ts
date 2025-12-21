import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';

import { CreateServiceTypeComponent } from './create-service-type.component';
import { ServiceTypeService } from '../../services/service-type/service-type.service';
import { ContractService } from '../../services/contract/contract.service';
import { SkillService } from '../../services/skill/skill.service';
import { UserService } from '../../services/user/user.service';

describe('CreateServiceTypeComponent', () => {
  let component: CreateServiceTypeComponent;
  let fixture: ComponentFixture<CreateServiceTypeComponent>;
  let serviceTypeService: jasmine.SpyObj<ServiceTypeService>;
  let contractService: jasmine.SpyObj<ContractService>;
  let skillService: jasmine.SpyObj<SkillService>;
  let userService: jasmine.SpyObj<UserService>;

  beforeEach(async () => {
    const serviceTypeServiceSpy = jasmine.createSpyObj('ServiceTypeService', ['create']);
    const contractServiceSpy = jasmine.createSpyObj('ContractService', ['list', 'getById']);
    const skillServiceSpy = jasmine.createSpyObj('SkillService', ['list']);
    const userServiceSpy = jasmine.createSpyObj('UserService', ['isRootUser', 'getAccountData']);

    await TestBed.configureTestingModule({
      imports: [CreateServiceTypeComponent, HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: ServiceTypeService, useValue: serviceTypeServiceSpy },
        { provide: ContractService, useValue: contractServiceSpy },
        { provide: SkillService, useValue: skillServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateServiceTypeComponent);
    component = fixture.componentInstance;
    serviceTypeService = TestBed.inject(ServiceTypeService) as jasmine.SpyObj<ServiceTypeService>;
    contractService = TestBed.inject(ContractService) as jasmine.SpyObj<ContractService>;
    skillService = TestBed.inject(SkillService) as jasmine.SpyObj<SkillService>;
    userService = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;

    // Configurar mocks padrão
    userService.isRootUser.and.returnValue(false);
    userService.getAccountData.and.returnValue({
      contractId: 'test-contract-id',
      contract: {
        id: 'test-contract-id',
        number: '123',
        contractor: 'Test Contractor',
        cnpj: '',
        cpf: '',
        alias: '',
        startValidity: '',
        endValidity: '',
        statusText: '',
        planId: '',
        plan: {} as any,
        createdAt: '',
        updatedAt: '',
      },
    });
    contractService.getById.and.returnValue(of({ contract: {} }));
    skillService.list.and.returnValue(of({ skills: [] }));
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve inicializar os novos campos monetários como null', () => {
    expect(component.model.estimatedReturnSuccess).toBeNull();
    expect(component.model.estimatedReturnFailure).toBeNull();
  });

  it('deve incluir os novos campos monetários no onSubmit quando preenchidos', () => {
    // Arrange
    component.model.name = 'Test Service Type';
    component.model.contractId = 'test-contract-id';
    component.model.priority = 50;
    component.model.estimatedReturnSuccess = 100.50;
    component.model.estimatedReturnFailure = 50.25;

    const mockForm = { valid: true };
    serviceTypeService.create.and.returnValue(of({}));

    // Act
    component.onSubmit(mockForm);

    // Assert
    expect(serviceTypeService.create).toHaveBeenCalledWith(
      jasmine.objectContaining({
        estimatedReturnSuccess: 100.50,
        estimatedReturnFailure: 50.25,
      })
    );
  });

  it('deve incluir os novos campos como null no onSubmit quando não preenchidos', () => {
    // Arrange
    component.model.name = 'Test Service Type';
    component.model.contractId = 'test-contract-id';
    component.model.priority = 50;
    component.model.estimatedReturnSuccess = null;
    component.model.estimatedReturnFailure = null;

    const mockForm = { valid: true };
    serviceTypeService.create.and.returnValue(of({}));

    // Act
    component.onSubmit(mockForm);

    // Assert
    expect(serviceTypeService.create).toHaveBeenCalledWith(
      jasmine.objectContaining({
        estimatedReturnSuccess: null,
        estimatedReturnFailure: null,
      })
    );
  });

  it('deve permitir valores decimais nos novos campos monetários', () => {
    // Arrange
    component.model.estimatedReturnSuccess = 123.45;
    component.model.estimatedReturnFailure = 67.89;

    // Act & Assert
    expect(component.model.estimatedReturnSuccess).toBe(123.45);
    expect(component.model.estimatedReturnFailure).toBe(67.89);
  });

  it('deve manter os campos existentes ao incluir os novos campos no onSubmit', () => {
    // Arrange
    component.model.name = 'Test Service Type';
    component.model.estimatedTimeMin = 30;
    component.model.estimatedCost = 200.00;
    component.model.estimatedMaterial = 'Material Test';
    component.model.priority = 75;
    component.model.contractId = 'test-contract-id';
    component.model.skillId = 'test-skill-id';
    component.model.estimatedReturnSuccess = 150.00;
    component.model.estimatedReturnFailure = 75.00;

    const mockForm = { valid: true };
    serviceTypeService.create.and.returnValue(of({}));

    // Act
    component.onSubmit(mockForm);

    // Assert
    expect(serviceTypeService.create).toHaveBeenCalledWith(
      jasmine.objectContaining({
        name: 'Test Service Type',
        estimatedTimeMin: 30,
        estimatedCost: 200.00,
        estimatedMaterial: 'Material Test',
        priority: 75,
        contractId: 'test-contract-id',
        skillId: 'test-skill-id',
        estimatedReturnSuccess: 150.00,
        estimatedReturnFailure: 75.00,
      })
    );
  });
});

