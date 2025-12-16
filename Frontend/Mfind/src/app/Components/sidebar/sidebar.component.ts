// sidebar.component.ts
import {
  Component,
  OnInit,
  HostListener,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { SequenceService } from '../../services/sequence.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent implements OnInit {
  @Output() sidebarStateChange = new EventEmitter<boolean>();
  @Input() isSidebarOpen = false;
  items: string[] = [];
  newItem: string = '';
  isSmallScreen = false;

  constructor(
    private router: Router,
    private sequenceService: SequenceService
  ) {
    this.checkScreenSize();
  }

  ngOnInit(): void {
    this.items = this.sequenceService.getMotifs();

  }

  @HostListener('window:resize', [])
  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 1200;
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
    this.sidebarStateChange.emit(this.isSidebarOpen);
  }
  addItem(): void {
    if (this.newItem) {
      this.items.push(this.newItem.toUpperCase());
      this.newItem = '';
      this.sequenceService.updateMotifs(this.items);
    }
  }

  finishItem(item: string): void {
    this.items = this.items.filter((i) => i !== item);
    this.sequenceService.updateMotifs(this.items);
  }

  clearItems(): void {
    this.items = [];
    this.sequenceService.updateMotifs(this.items);
  }
  updateNewItem(inputElement: HTMLInputElement): void {
    this.newItem = inputElement.value;
  }

  goToGraphs(): void {
    this.router.navigate(['/graphs']);
  }

  disableButton(): boolean {
    return (
      this.items.length === 0 || this.sequenceService.isFileLoaded() === false
    );
  }
}
