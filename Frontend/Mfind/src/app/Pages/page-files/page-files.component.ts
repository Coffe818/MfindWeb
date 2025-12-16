// page-files.component.ts
import { Component } from '@angular/core';
import { FileUploadComponent } from '../../Components/file-upload/file-upload.component';
import { NavbarComponent } from '../../Components/navbar/navbar.component';
import { SidebarComponent } from '../../Components/sidebar/sidebar.component';

@Component({
  selector: 'app-page-files',
  imports: [FileUploadComponent, SidebarComponent, NavbarComponent],
  templateUrl: './page-files.component.html'
})
export class PageFilesComponent {
  isSidebarOpen = false;

}
