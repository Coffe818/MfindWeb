import uvicorn
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException

from package.Reader import Reader
from package.Response import ResultResponse
from package.Request import  AnalysisRequest


app = FastAPI()

origins = [
    "*", # Allows all origins for testing purposes
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze/", response_model=ResultResponse)
async def analyze_sequences(analysis_request: AnalysisRequest):
    """
    Endpoint to analyze DNA sequences for specified motifs.

    - **sequences**: List of tuples, where each tuple contains the sequence name and the DNA sequence.
    - **motifs**: List of motifs to search for in the sequences.
    - **num_processes** (optional): Number of processes to use for parallel analysis. If not specified, uses the number of available CPUs.

    Returns a JSON with the details and summary of found motifs.
    """
    try:
        sequences_tuples = [(seq.name, seq.sequence) for seq in analysis_request.sequences]
        reader = Reader(
            sequences=sequences_tuples,
            motifs=analysis_request.motifs,
            num_processes=analysis_request.num_processes,
        )
        result = reader.result()
        return result 
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@app.get("/helo")
def read_root():
    return {"Hello": "World???"}

# if __name__ == "__main__":
#     uvicorn.run("package.endpoint:app", host="0.0.0.0", port=8000, reload=True)