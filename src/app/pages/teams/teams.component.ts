import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { TeamModel } from 'src/app/interfaces/team-model';
import { TeamService } from 'src/app/services/team/team.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsComponent } from 'src/app/ui/adm-tabs/adm-tabs.component';

export function formatDateBR(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const ano = date.getFullYear();
  const horas = String(date.getHours()).padStart(2, '0');
  const minutos = String(date.getMinutes()).padStart(2, '0');
  return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
}

@Component({
  selector: 'app-teams',
  templateUrl: './teams.component.html',
  styleUrl: './teams.component.css',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsComponent,
  ],
})
export class TeamsComponent implements OnInit {
  teamData: TeamModel[] = [];

  constructor(private teamService: TeamService, public router: Router) {}

  ngOnInit(): void {
    this.teamService.list().subscribe({
      next: (res: any) => {
        res.teams.forEach((item: TeamModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          this.teamData.push(item);
        });
      },
    });
  }

  editTeam(teamId: string): void {
    this.router.navigate(['/vehicles/edit', teamId]);
  }
}
