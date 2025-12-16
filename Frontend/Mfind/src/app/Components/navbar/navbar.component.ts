// navbar.component.ts
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  imports: [CommonModule],
})
export class NavbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
}
