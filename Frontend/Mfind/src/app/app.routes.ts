import { Routes } from '@angular/router';
import { PageFilesComponent } from './Pages/page-files/page-files.component';
import { PageGraphsComponent } from './Pages/page-graphs/page-graphs.component';

export const routes: Routes = [
    { path: 'files', component: PageFilesComponent },
    { path: 'graphs', component: PageGraphsComponent },


    { path: '',   redirectTo: '/files', pathMatch: 'full' }, 
    { path: '**', redirectTo: '/files' } 
];
