// microsatellite-table.component.ts
import { Component, Input } from '@angular/core';
import {  SequenceResult } from '../../Models/Sequence.model';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-microsatellite-table',
  templateUrl: './microsatellite-table.component.html',
  imports: [CommonModule],
})
export class MicrosatelliteTableComponent {
  @Input() microsatellites: string[] = [];
  @Input() sequenceResults: { [key: string]: SequenceResult[] } = {};

  getMaxRows(): number {
    return Math.max(...this.microsatellites.map(key => this.sequenceResults[key]?.length ?? 0));
  }

  getSequenceResult(key: string, index: number): SequenceResult | null {
    return this.sequenceResults[key]?.[index] || null;
  }
}