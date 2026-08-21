import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-analytics-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics-dashboard.component.html',
  styleUrls: ['./analytics-dashboard.component.css']
})
export class AnalyticsDashboardComponent implements OnInit {
  hotspots: any[] = [];
  loading: boolean = true;
  error: string | null = null;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.apiService.getAnalyticsHotspots().subscribe({
      next: (data) => {
        this.hotspots = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to load analytics.';
        this.loading = false;
        console.error(err);
      }
    });
  }
}
