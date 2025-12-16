from typing import Dict, List
from pydantic import BaseModel, RootModel


class SequenceResult(BaseModel):
    sequence_number: int
    hits: int
    positions: List[int]
    largest_position: int
    
class MotifData(RootModel):
    root: Dict[str, List[SequenceResult]]

class SequenceName(BaseModel):
    name: str
    number: int


class ResultResponse(BaseModel):
    data: MotifData
    names: List[SequenceName]
