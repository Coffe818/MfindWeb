// page-graphs.component.ts
import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { SequenceService } from '../../services/sequence.service';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import {
  AnalysisRequest,
  AnalysisResponse,
  SequenceInput,
  SequenceResult,
} from '../../Models/Sequence.model';
import { Chart, registerables } from 'chart.js';
import { NavbarComponent } from '../../Components/navbar/navbar.component';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MicrosatelliteTableComponent } from "../../Components/microsatellite-table/microsatellite-table.component";
Chart.register(...registerables);

@Component({
  selector: 'app-page-graphs',
  imports: [CommonModule, FormsModule, MicrosatelliteTableComponent],
  templateUrl: './page-graphs.component.html',
})
export class PageGraphsComponent implements OnInit, OnDestroy {
  @ViewChild('graphSection') graphSection!: ElementRef;
  @ViewChild('topSection') topSection!: ElementRef;

  sequences: SequenceInput[] = [];
  private sequenceSubscription: Subscription | undefined;
  motifs: string[] = [];
  private motifsSubscription: Subscription | undefined;

  analysisResponse: AnalysisResponse | null = null;
  groupSize: number = 1;
  currentGroupIndex: number = 0;
  isLoading: boolean = false;

  @ViewChild('chartsContainer') chartsContainer!: ElementRef;

  constructor(
    private sequenceService: SequenceService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.isLoading = true;
    this.sequenceSubscription = this.sequenceService.sequences$.subscribe(
      (sequences) => {
        this.sequences = sequences;
      }
    );
    this.motifsSubscription = this.sequenceService.motifs$.subscribe(
      (motifs) => {
        this.motifs = motifs;
      }
    );
    this.sendForAnalysis();
  }

  ngOnDestroy(): void {
    if (this.sequenceSubscription) {
      this.sequenceSubscription.unsubscribe();
    }
    if (this.motifsSubscription) {
      this.motifsSubscription.unsubscribe();
    }
  }

  sendForAnalysis(): void {
    this.isLoading = true;
    const sequencesForApi: SequenceInput[] = this.sequences.map((seq) => ({
      name: seq.name,
      sequence: seq.sequence,
    }));

    const request: AnalysisRequest = {
      sequences: sequencesForApi,
      motifs: this.motifs,
      num_processes: 4,
    };

    this.sequenceService.analyzeSequences(request).subscribe(
      (response: AnalysisResponse) => {
        console.log('API Response:', response);
        this.analysisResponse = response;
        this.processAnalysisResponse(response);
        this.isLoading = false;
      },
      (error) => {
        console.error('API call error:', error);
        this.isLoading = false;
      }
    );
  }

  processAnalysisResponse(response: AnalysisResponse): void {
    this.clearCharts();

    if (!this.chartsContainer || !this.chartsContainer.nativeElement) {
      console.error('chartsContainer is not available');
      return;
    }

    for (const motif in response.data) {
      if (response.data.hasOwnProperty(motif)) {
        const SequenceResultArray: SequenceResult[] = response.data[motif];
        this.createGroupedHitDistributionChart(motif, SequenceResultArray);
      }
    }
  }

  private groupData(
    SequenceResultArray: SequenceResult[],
    groupSize: number
  ): { labels: string[]; data: number[]; details: string[] } {
    const groups: { label: string; hits: number; details: string }[] = [];

    for (let i = 0; i < SequenceResultArray.length; i += groupSize) {
      const group = SequenceResultArray.slice(i, i + groupSize);
      const hitsSum = group.reduce((sum, item) => sum + item.hits, 0);
      const details = group
        .map(
          (item) =>
            `Sequence ${item.sequence_number}: ${
              item.hits
            } hits (positions: ${item.positions.join(', ')})`
        )
        .join('\n');
      if (groupSize > 1) {
        groups.push({
          label: `Sequence ${i + 1}-${Math.min(
            i + groupSize,
            SequenceResultArray.length
          )}`,
          hits: hitsSum,
          details: details,
        });
      } else {
        groups.push({
          label: `Sequence ${i + 1}`,
          hits: hitsSum,
          details: details,
        });
      }
    }

    return {
      labels: groups.map((g) => g.label),
      data: groups.map((g) => g.hits),
      details: groups.map((g) => g.details),
    };
  }

  createGroupedHitDistributionChart(
    motif: string,
    SequenceResultArray: SequenceResult[]
  ): void {
    const canvas = document.createElement('canvas');
    canvas.id = `hitDistributionChart-${motif}`;
    this.chartsContainer.nativeElement.appendChild(canvas);

    const groupedData = this.groupData(SequenceResultArray, this.groupSize);

    const chart = new Chart(canvas.id, {
      type: 'bar',
      data: {
        labels: groupedData.labels,
        datasets: [
          {
            label: `Hit Distribution for ${motif}`,
            data: groupedData.data,
            backgroundColor: 'rgba(54, 162, 235, 0.5)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Number of Hits',
            },
          },
          x: {
            title: {
              display: true,
              text: 'Group of Sequences',
            },
          },
        },
        plugins: {
          title: {
            display: true,
            text: `Hit Distribution for ${motif} (Grouped by ${this.groupSize})`,
            font: {
              size: 16,
            },
          },
          tooltip: {
            callbacks: {
              afterBody: (context) => {
                const index = context[0].dataIndex;
                return groupedData.details[index].split('\n');
              },
            },
          },
        },
        onClick: (event, elements) => {
          if (elements.length > 0) {
            const index = elements[0].index;
            this.currentGroupIndex = index;
          }
        },
      },
    });
  }

  getMicrosatelites(): string[] {
    return this.analysisResponse?.data
      ? Object.keys(this.analysisResponse.data)
      : [];
  }

  getMaxRows(): number {
    return this.analysisResponse?.data
      ? Math.max(
          ...this.getMicrosatelites().map(
            (key) => this.analysisResponse!.data![key].length
          )
        )
      : 0;
  }

  getSequenceResult(key: string, index: number): SequenceResult | null {
    return this.analysisResponse?.data?.[key]?.[index] || null;
  }

  clearCharts(): void {
    const container = this.chartsContainer.nativeElement;
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
  }

  scrollToGraphs(): void {
    this.graphSection.nativeElement.scrollIntoView({ behavior: 'smooth' });
  }
  scrollToTop(): void {
    this.topSection.nativeElement.scrollIntoView({ behavior: 'smooth' });
  }

  downloadCSV(): void {
    if (!this.analysisResponse) return;

    const nameMap = new Map(
      this.analysisResponse.names.map(({ number, name }) => [number, name])
    );
    let csv =
      '#,Microsatellite,Hits,Highest Position,Positions,Sequence Name\n';
    let rowId = 1;

    for (const microsatelite of this.getMicrosatelites()) {
      const hitsArray = this.analysisResponse.data[microsatelite];
      
      for (const hit of hitsArray) {
        const sequenceName = nameMap.get(hit.sequence_number) ?? 'Unknown';
        const positions = hit.positions.join(' ');
        csv += `${rowId},${microsatelite},${hit.hits},${hit.largest_position},${positions},"${sequenceName}"\n`;
        rowId++;
      }
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'microsatellite_analysis.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  goBack(): void {
    this.router.navigate(['/files']);
  }
}
