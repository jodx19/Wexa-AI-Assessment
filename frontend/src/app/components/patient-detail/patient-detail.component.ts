import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './patient-detail.component.html',
  styleUrls: ['./patient-detail.component.css']
})
export class PatientDetailComponent implements OnInit {
  patientId: string | null = null;
  loading: boolean = true;
  error: string | null = null;
  pathway: any = null;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id');
    if (this.patientId) {
      this.loadPathway(this.patientId);
    } else {
      this.error = "No patient ID provided.";
      this.loading = false;
    }
  }

  loadPathway(id: string) {
    this.apiService.getPatientPathway(id).subscribe({
      next: (data) => {
        // Parse the graph into something template-friendly
        this.pathway = this.processGraph(data, id);
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to load patient pathway.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  processGraph(data: any, patientId: string) {
    // Simplify for display: Group nodes by label
    const patientNode = data.nodes.find((n: any) => n.labels.includes('Patient'));
    const dentists = data.nodes.filter((n: any) => n.labels.includes('Dentist'));
    const diagnoses = data.nodes.filter((n: any) => n.labels.includes('Diagnosis'));
    const treatments = data.nodes.filter((n: any) => n.labels.includes('Treatment'));

    // Process visits, diagnoses, etc.
    const visits = data.links.filter((l: any) => l.type === 'VISITED').map((v: any) => {
      const dentist = dentists.find((d: any) => d.id === v.endNodeId);
      return {
        date: v.properties?.date,
        dentistName: dentist?.properties?.name || 'Unknown'
      };
    }).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return { patient: patientNode?.properties, dentists, diagnoses, treatments, visits };
  }
}
