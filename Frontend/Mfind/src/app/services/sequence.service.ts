import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http'; // Importa HttpClient
import { BehaviorSubject, Observable } from 'rxjs';
import { SequenceInput } from '../Models/Sequence.model';
import { AnalysisRequest, AnalysisResponse } from '../Models/Sequence.model'; 
@Injectable({
  providedIn: 'root'
})
export class SequenceService {
  private sequencesSource = new BehaviorSubject<SequenceInput[]>([]);
  sequences$ = this.sequencesSource.asObservable();

  private motifsSource = new BehaviorSubject<string[]>([]);
  motifs$ = this.motifsSource.asObservable();

  private filesSource = new BehaviorSubject<string[]>([]);
  files$ = this.filesSource.asObservable();

  private apiUrl = 'http://127.0.0.1:8000/analyze';

  constructor(private http: HttpClient) { } 

  updateSequences(sequences: SequenceInput[]) {
    this.sequencesSource.next(sequences);
  }

  updateMotifs(motifs: string[]) {
    this.motifsSource.next(motifs);
  }

  updateFiles(files: string[]) {
    this.filesSource.next(files);
  }

  getMotifs(): string[] {
    return this.motifsSource.getValue();
  }
  getSequences(): SequenceInput[] {
    return this.sequencesSource.getValue();
  }

  getFiles(): string[] {
    return this.filesSource.getValue();
  }

  isFileLoaded(): boolean {
    return this.sequencesSource.getValue().length > 0;
  }

  analyzeSequences(request: AnalysisRequest): Observable<AnalysisResponse> {
   
    return this.http.post<AnalysisResponse>(this.apiUrl, request);
  }
}