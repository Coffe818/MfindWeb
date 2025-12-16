from typing import List, Optional
from pydantic import BaseModel

class SequenceInput(BaseModel):
    name: str
    sequence: str

class AnalysisRequest(BaseModel):
    sequences: List[SequenceInput]
    motifs: List[str]
    num_processes: Optional[int] = None