import { environment } from '../../../environments/environment';

import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import ptBR from 'date-fns/locale/pt-BR';

import { format } from 'date-fns';
import { initFlowbite } from 'flowbite';
import { MultiRouterService } from 'src/app/services/multi-router/multi-router.service';

import { httpOptions } from 'config/http-options';
import { FrontendSetupService } from 'src/app/services/frontend-setup/frontend-setup.service';
import { DeleteFilterService } from 'src/app/services/filter/delete-filter.service';
import { ValidComponent } from 'src/app/ui/icons/valid/valid.component';
import { InfoComponent } from 'src/app/ui/icons/info/info.component';
import { DownloadComponent } from 'src/app/ui/icons/download/download.component';
import { DeleteComponent } from 'src/app/ui/icons/delete/delete.component';
import { ModalDeleteComponent } from 'src/app/ui/modal-delete/modal-delete.component';
import { ModalConfirmComponent } from 'src/app/ui/modal-confirm/modal-confirm.component';

@Component({
  templateUrl: './route.component.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    ValidComponent,
    InfoComponent,
    DownloadComponent,
    DeleteComponent,
    ModalDeleteComponent,
    ModalConfirmComponent,
  ],
})
export class RouteComponent implements OnInit {
  filters!: any;

  route_service!: string;
  company!: string;

  itemName!: string;
  itemId!: string;

  listMultiRoute!: any;
  skip!: number;

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    private readonly multiRouterService: MultiRouterService,
    private readonly frontendSetupService: FrontendSetupService,
    private readonly route: ActivatedRoute,
    private readonly deleteFilterService: DeleteFilterService
  ) {
    this.multiRouterService.setHttpClient(this.http);
    this.frontendSetupService.setHttpClient(this.http);
    this.deleteFilterService.setHttpClient(this.http);

    this.skip = Number(this.route.snapshot.paramMap.get('skip'));
  }

  accessToken = localStorage.getItem('accessToken') as string;

  ngOnInit() {
    this.frontendSetupService.getFrontendSetup().subscribe((response: any) => {
      response = response[0];
      this.route_service = response.route_service;
      this.company = response.empresa;
      this.start();
    });
  }

  getLinkDownload(item: any) {
    return `${environment.API_URL}/download-multi-router/${item.uploadId}/${this.accessToken}`;
  }

  compareCreatedAt(item1: any, item2: any): number {
    const date1 = new Date(item1.createdAt);
    const date2 = new Date(item2.createdAt);

    return date2.getTime() - date1.getTime();
  }

  async nextRoutePage() {
    await this.router.navigate(['/route', this.skip + 20]);
    this.start();
  }

  async previousRoutePage() {
    await this.router.navigate(['/route', this.skip - 20]);
    this.start();
  }

  openDeleteModal(itemName: string, itemId: string): void {
    document.getElementById('modal')?.classList.remove('hidden');
    this.itemName = itemName;
    this.itemId = itemId;
  }

  start(): void {
    this.skip = Number(this.route.snapshot.paramMap.get('skip'));

    initFlowbite();

    let skipParam;

    if (this.skip === undefined) {
      skipParam = `0`;
    } else {
      skipParam = `${this.skip}`;
    }

    if (this.route_service === 'single') {
      this.http
        .get(`${environment.API_URL}/list-filter/${skipParam}`, httpOptions)
        .subscribe((response) => {
          this.filters = response;

          this.filters.sort(this.compareCreatedAt);

          this.filters.forEach((filter: any) => {
            // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
            filter.linkDownload = `${environment.API_URL}/download/${filter._id}/${this.accessToken}`;
            filter.createdAt = format(
              new Date(filter.createdAt),
              'dd/MM/yy HH:mm:ss',
              { locale: ptBR }
            );
          });
        });
    }

    if (this.route_service === 'multi') {
      this.multiRouterService.list().subscribe((response) => {
        this.listMultiRoute = response;

        this.listMultiRoute.forEach((filter: any) => {
          filter.createdAt = format(
            new Date(filter.createdAt),
            'dd/MM/yy HH:mm:ss',
            { locale: ptBR }
          );
        });
      });
    }
  }

  deleteFilterItem(filterId: any) {
    this.deleteFilterService.delete(filterId).subscribe((response) => {
      document.getElementById('modal-confirm')?.classList.remove('hidden');
    });
  }

  confirmDelete(confirmation: boolean) {
    if (confirmation) {
      window.location.reload();
    }
  }

  download(file: string) {
    return (event: any) => {
      window.location.href = file;
    };
  }

  async goTo(path: string): Promise<void> {
    await this.router.navigate([path]);
  }
}
