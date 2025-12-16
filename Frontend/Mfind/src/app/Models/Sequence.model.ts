export interface SequenceInput {
  name: string;
  sequence: string;
}

export interface AnalysisRequest {
  sequences: SequenceInput[];
  motifs: string[];
  num_processes?: number;
}

//////////////////
export interface SequenceResult {
  sequence_number: number;
  hits: number;
  positions: number[];
  largest_position: number;
}

export interface MotifData {
  [key: string]: SequenceResult[];
}

export interface SequenceName {
  name: string;
  number: number;
}

export interface AnalysisResponse {
  data: MotifData;
  names: SequenceName[];
}
