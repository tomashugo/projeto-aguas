import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { of, throwError, delay } from 'rxjs';

import { EditServiceTypeComponent } from './edit-service-type.component';
import { ServiceTypeService } from '../../services/service-type/service-type.service';
import { ContractService } from '../../services/contract/contract.service';
import { SkillService } from '../../services/skill/skill.service';
import { UserService } from '../../services/user/user.service';
import { ServiceTypeModel } from '../../interfaces/service-type-model';
import { ContractModel } from '../../interfaces/contract-model';

describe('EditServiceTypeComponent', () => {
  let component: EditServiceTypeComponent;
  let fixture: ComponentFixture<EditServiceTypeComponent>;
  let serviceTypeService: jasmine.SpyObj<ServiceTypeService>;
  let contractService: jasmine.SpyObj<ContractService>;
  let skillService: jasmine.SpyObj<SkillService>;
  let userService: jasmine.SpyObj<UserService>;
  let activatedRoute: any;

  const mockServiceType: ServiceTypeModel = {
    id: 'test-id',
    name: 'Test Service Type',
    estimatedTimeMin: 30,
    estimatedCost: 200.00,
    estimatedMaterial: 'Material Test',
    estimatedReturnSuccess: 150.00,
    estimatedReturnFailure: 75.00,
    priority: 75,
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
    skillId: 'test-skill-id',
    skill: {
      id: 'test-skill-id',
      name: 'Test Skill',
      contractId: 'test-contract-id',
      monthlyCost: null,
      contract: {} as any,
      createdAt: '',
      updatedAt: '',
    },
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  beforeEach(async () => {
    const serviceTypeServiceSpy = jasmine.createSpyObj('ServiceTypeService', ['getById', 'update']);
    const contractServiceSpy = jasmine.createSpyObj('ContractService', ['list', 'getById']);
    const skillServiceSpy = jasmine.createSpyObj('SkillService', ['list']);
    const userServiceSpy = jasmine.createSpyObj('UserService', ['isRootUser', 'getAccountData']);

    activatedRoute = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue('test-id'),
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [EditServiceTypeComponent, HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: ServiceTypeService, useValue: serviceTypeServiceSpy },
        { provide: ContractService, useValue: contractServiceSpy },
        { provide: SkillService, useValue: skillServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: ActivatedRoute, useValue: activatedRoute },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EditServiceTypeComponent);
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
    serviceTypeService.getById.and.returnValue(of({ serviceType: mockServiceType }));
    
    // Inicializar serviceTypeId
    component.serviceTypeId = 'test-id';
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve inicializar os novos campos monetários como null', () => {
    expect(component.model.estimatedReturnSuccess).toBeNull();
    expect(component.model.estimatedReturnFailure).toBeNull();
  });

  it('deve carregar os novos campos monetários do backend no ngOnInit', async () => {
    // Act
    await component.ngOnInit();

    // Assert
    expect(serviceTypeService.getById).toHaveBeenCalledWith('test-id');
    expect(component.model.estimatedReturnSuccess).toBe(150.00);
    expect(component.model.estimatedReturnFailure).toBe(75.00);
  });

  it('deve tratar valores null dos novos campos monetários ao carregar do backend', async () => {
    // Arrange
    const serviceTypeWithNulls = {
      ...mockServiceType,
      estimatedReturnSuccess: null,
      estimatedReturnFailure: null,
    };
    serviceTypeService.getById.and.returnValue(of({ serviceType: serviceTypeWithNulls }));

    // Act
    await component.ngOnInit();

    // Assert
    expect(component.model.estimatedReturnSuccess).toBeNull();
    expect(component.model.estimatedReturnFailure).toBeNull();
  });

  it('deve incluir os novos campos monetários no onSubmit quando preenchidos', () => {
    // Arrange
    component.model.name = 'Updated Service Type';
    component.model.contractId = 'test-contract-id';
    component.model.priority = 50;
    component.model.estimatedReturnSuccess = 200.75;
    component.model.estimatedReturnFailure = 100.50;

    const mockForm = { valid: true };
    serviceTypeService.update.and.returnValue(of({}));

    // Act
    component.onSubmit(mockForm);

    // Assert
    expect(serviceTypeService.update).toHaveBeenCalledWith(
      'test-id',
      jasmine.objectContaining({
        estimatedReturnSuccess: 200.75,
        estimatedReturnFailure: 100.50,
      })
    );
  });

  it('deve incluir os novos campos como null no onSubmit quando não preenchidos', () => {
    // Arrange
    component.model.name = 'Updated Service Type';
    component.model.contractId = 'test-contract-id';
    component.model.priority = 50;
    component.model.estimatedReturnSuccess = null;
    component.model.estimatedReturnFailure = null;

    const mockForm = { valid: true };
    serviceTypeService.update.and.returnValue(of({}));

    // Act
    component.onSubmit(mockForm);

    // Assert
    expect(serviceTypeService.update).toHaveBeenCalledWith(
      'test-id',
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

  it('deve manter todos os campos existentes ao incluir os novos campos no onSubmit', () => {
    // Arrange
    component.model.name = 'Updated Service Type';
    component.model.estimatedTimeMin = 45;
    component.model.estimatedCost = 300.00;
    component.model.estimatedMaterial = 'Updated Material';
    component.model.priority = 80;
    component.model.contractId = 'test-contract-id';
    component.model.skillId = 'test-skill-id';
    component.model.estimatedReturnSuccess = 250.00;
    component.model.estimatedReturnFailure = 125.00;

    const mockForm = { valid: true };
    serviceTypeService.update.and.returnValue(of({}));

    // Act
    component.onSubmit(mockForm);

    // Assert
    expect(serviceTypeService.update).toHaveBeenCalledWith(
      'test-id',
      jasmine.objectContaining({
        name: 'Updated Service Type',
        estimatedTimeMin: 45,
        estimatedCost: 300.00,
        estimatedMaterial: 'Updated Material',
        priority: 80,
        contractId: 'test-contract-id',
        skillId: 'test-skill-id',
        estimatedReturnSuccess: 250.00,
        estimatedReturnFailure: 125.00,
      })
    );
  });

  it('deve carregar todos os campos incluindo os novos campos monetários do backend', async () => {
    // Act
    await component.ngOnInit();

    // Assert
    expect(component.model.name).toBe('Test Service Type');
    expect(component.model.estimatedTimeMin).toBe(30);
    expect(component.model.estimatedCost).toBe(200.00);
    expect(component.model.estimatedMaterial).toBe('Material Test');
    expect(component.model.estimatedReturnSuccess).toBe(150.00);
    expect(component.model.estimatedReturnFailure).toBe(75.00);
    expect(component.model.priority).toBe(75);
    expect(component.model.contractId).toBe('test-contract-id');
    expect(component.model.skillId).toBe('test-skill-id');
  });

  // Testes para garantir que o forkJoin previne race conditions
  describe('Race condition prevention with forkJoin', () => {
    const mockContracts: ContractModel[] = [
      {
        id: 'contract-1',
        number: '123',
        contractor: 'Contractor A',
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
      {
        id: 'contract-2',
        number: '456',
        contractor: 'Contractor B',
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
    ];

    const mockSkills = [
      {
        id: 'skill-1',
        name: 'Skill A',
        contractId: 'contract-1',
        monthlyCost: null,
        contract: { id: 'contract-1', number: '123' } as any,
        createdAt: '',
        updatedAt: '',
      },
    ];

    beforeEach(() => {
      // Configure root user for these tests
      userService.isRootUser.and.returnValue(true);
    });

    it('deve aguardar contratos e skills carregarem antes de popular o campo de contrato (root user)', fakeAsync(() => {
      // Arrange - simular delays diferentes para cada chamada
      contractService.list.and.returnValue(of({ contracts: mockContracts }).pipe(delay(100)));
      skillService.list.and.returnValue(of({ skills: mockSkills }).pipe(delay(50)));
      
      const serviceTypeWithContract = {
        ...mockServiceType,
        contractId: 'contract-1',
      };
      serviceTypeService.getById.and.returnValue(of({ serviceType: serviceTypeWithContract }).pipe(delay(10)));

      // Act
      component.ngOnInit();
      tick(150); // Wait for all observables to complete

      // Assert - contract data should be available and contract search term populated
      expect(component.contractData.length).toBe(2);
      expect(component.selectedContractId).toBe('contract-1');
      expect(component.contractSearchTerm).toBe('123 - Contractor A');
    }));

    it('deve popular contractSearchTerm corretamente mesmo quando serviceType retorna antes dos contratos', fakeAsync(() => {
      // Arrange - serviceType returns FAST, contracts return SLOW (simulating the race condition scenario)
      contractService.list.and.returnValue(of({ contracts: mockContracts }).pipe(delay(200))); // SLOW
      skillService.list.and.returnValue(of({ skills: mockSkills }).pipe(delay(50)));
      
      const serviceTypeWithContract = {
        ...mockServiceType,
        contractId: 'contract-2',
      };
      serviceTypeService.getById.and.returnValue(of({ serviceType: serviceTypeWithContract }).pipe(delay(10))); // FAST

      // Act
      component.ngOnInit();
      
      // After 10ms, serviceType would have returned, but forkJoin waits for all
      tick(100);
      // At this point, without forkJoin, contractData would be empty and contractSearchTerm would be empty
      // But with forkJoin, we haven't processed anything yet because contracts haven't returned
      
      tick(150); // Now all observables have completed

      // Assert - even though serviceType returned first, contractSearchTerm should be populated correctly
      expect(component.contractData.length).toBe(2);
      expect(component.selectedContractId).toBe('contract-2');
      expect(component.contractSearchTerm).toBe('456 - Contractor B');
    }));

    it('deve usar forkJoin para garantir que todas as chamadas HTTP são aguardadas', fakeAsync(() => {
      // Arrange
      let contractsLoaded = false;
      let skillsLoaded = false;
      let serviceTypeLoaded = false;

      contractService.list.and.returnValue(
        of({ contracts: mockContracts }).pipe(
          delay(150)
        )
      );
      skillService.list.and.returnValue(
        of({ skills: mockSkills }).pipe(
          delay(100)
        )
      );
      serviceTypeService.getById.and.returnValue(
        of({ serviceType: { ...mockServiceType, contractId: 'contract-1' } }).pipe(
          delay(50)
        )
      );

      // Act
      component.ngOnInit();

      // Assert - before all complete, nothing should be processed
      tick(75);
      expect(component.model.name).toBe(''); // Still empty because forkJoin waits for all

      tick(100); // 175ms total - all should be complete now
      expect(component.model.name).toBe('Test Service Type');
      expect(component.contractData.length).toBe(2);
      expect(component.skillData.length).toBe(1);
    }));

    it('deve popular skill corretamente quando skill data carrega junto com service type', fakeAsync(() => {
      // Arrange
      const serviceTypeWithSkill = {
        ...mockServiceType,
        contractId: 'contract-1',
        skillId: 'skill-1',
      };
      
      contractService.list.and.returnValue(of({ contracts: mockContracts }).pipe(delay(50)));
      skillService.list.and.returnValue(of({ skills: mockSkills }).pipe(delay(100)));
      serviceTypeService.getById.and.returnValue(of({ serviceType: serviceTypeWithSkill }).pipe(delay(25)));

      // Act
      component.ngOnInit();
      tick(150);

      // Assert
      expect(component.skillData.length).toBe(1);
      expect(component.skillSearchTerm).toBe('Skill A - 123');
      expect(component.model.skillId).toBe('skill-1');
    }));

    it('deve manter contractSearchTerm vazio quando contrato não é encontrado na lista', fakeAsync(() => {
      // Arrange - service type has a contract ID that doesn't exist in the list
      const serviceTypeWithUnknownContract = {
        ...mockServiceType,
        contractId: 'unknown-contract-id',
      };
      
      contractService.list.and.returnValue(of({ contracts: mockContracts }).pipe(delay(50)));
      skillService.list.and.returnValue(of({ skills: mockSkills }).pipe(delay(50)));
      serviceTypeService.getById.and.returnValue(of({ serviceType: serviceTypeWithUnknownContract }).pipe(delay(50)));

      // Act
      component.ngOnInit();
      tick(100);

      // Assert
      expect(component.contractData.length).toBe(2);
      expect(component.selectedContractId).toBe(''); // Empty because contract not found
      expect(component.contractSearchTerm).toBe(''); // Empty because contract not found
    }));

    it('não deve ter race condition - contractData sempre populado antes de buscar contrato', fakeAsync(() => {
      // This test specifically validates the fix for the race condition bug
      // Before the fix: serviceType could return before contracts, causing contractData to be empty
      // After the fix: forkJoin ensures all data is available before processing
      
      // Arrange - extreme case: contracts take much longer than serviceType
      contractService.list.and.returnValue(of({ contracts: mockContracts }).pipe(delay(500)));
      skillService.list.and.returnValue(of({ skills: mockSkills }).pipe(delay(100)));
      serviceTypeService.getById.and.returnValue(of({ serviceType: { ...mockServiceType, contractId: 'contract-1' } }).pipe(delay(1)));

      // Act
      component.ngOnInit();

      // At 2ms, serviceType would have returned in the old code
      tick(2);
      // In old code, contractData would be empty here
      // In new code, nothing is processed yet because forkJoin waits
      expect(component.contractSearchTerm).toBe('');
      
      // Wait for all to complete
      tick(600);

      // Now everything should be correctly populated
      expect(component.contractData.length).toBe(2);
      expect(component.selectedContractId).toBe('contract-1');
      expect(component.contractSearchTerm).toBe('123 - Contractor A');
    }));
  });
});

