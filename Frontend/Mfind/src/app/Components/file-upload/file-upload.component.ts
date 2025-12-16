// file-upload.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { SequenceService } from '../../services/sequence.service';
import { SequenceInput } from '../../Models/Sequence.model';

@Component({
  selector: 'app-file-upload',
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './file-upload.component.html',
})
export class FileUploadComponent implements OnInit {
  files: string[] = [];
  seqList: string[] = [];
  sequencesFile: SequenceInput[] = [];
  sequences: SequenceInput[] = [];
  selectedFile: File | null = null;

  constructor(private sequenceService: SequenceService) { }

  ngOnInit(): void {
    this.sequences = this.sequenceService.getSequences(); 
    this.files = this.sequenceService.getFiles();
  }

  async onFileSelected(event: any): Promise<void> {
    const files: FileList = event.target.files;
    if (files && files.length > 0) {
      this.selectedFile = files[0];
      await this.processFile(); 
    }
  }

  async onDrop(event: DragEvent): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    const files: FileList | null = event.dataTransfer?.files || null;

    if (files && files.length > 0) {
      this.selectedFile = files[0];
      await this.processFile(); 
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  async processFile(): Promise<void> {
    if (this.selectedFile) {
      try {
        const content = await this.readFileContent(this.selectedFile);
        this.files.push(this.selectedFile.name);
        this.seqList.push(content);
        this.sequencesFile.push(...this.extractSequencesFile(content));
      } catch (error) {
        console.error('Error reading or processing file:', error);
      }

      this.joinSequencesFile(this.sequencesFile);

      this.sequenceService.updateSequences(this.sequences);
      this.sequenceService.updateFiles(this.files);

      this.selectedFile = null;
    }
  }

  private async readFileContent(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result as string);
      };
      reader.onerror = () => {
        reject(reader.error);
      };
      reader.readAsText(file);
    });
  }

  clear(): void {
    this.files = [];
    this.seqList = [];
    this.sequencesFile = [];
    this.sequences = [];
    this.selectedFile = null;

    this.sequenceService.updateSequences([]);
  }

  extractSequencesFile(fileContent: string): SequenceInput[] {
    const sequencesFile: SequenceInput[] = [];
    let seqName = "";
    let seq = "";

    for (const line of fileContent.split('\n')) {
      if (line.startsWith(">")) {
        if (seq) {
          sequencesFile.push({ name: seqName, sequence: seq });
        }
        seqName = line.substring(1).trim();
        seq = "";
      } else {
        seq += line.trim();
      }
    }

    if (seq) {
      sequencesFile.push({ name: seqName, sequence: seq });
    }

    return sequencesFile;
  }

  joinSequencesFile(sequencesFile: SequenceInput[]): void {
    this.sequences = [...sequencesFile];
  }
}