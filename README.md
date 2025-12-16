# MfindWeb

Web application for DNA sequence analysis and microsatellite detection.

## 📁 Project Structure

```
MfindWeb/
├── Backend/          # FastAPI Python backend
├── Frontend/         # Angular frontend
└── MfindAll/         # Jupyter notebooks and additional tools
```

## 🚀 Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **Pydantic** - Data validation
- **Uvicorn** - ASGI server
- **Multiprocessing** - Parallel sequence analysis

### Frontend  
- **Angular** - Modern web framework
- **TypeScript** - Type-safe JavaScript
- **Chart.js** - Data visualization
- **Bootstrap** - UI components

### Features
- 🧬 DNA sequence upload and processing
- 🔍 Microsatellite motif detection
- 📊 Interactive data visualization
- 📥 CSV export functionality
- ⚡ Parallel processing for large datasets

## 🏃‍♂️ Quick Start

### Backend Setup
```bash
cd Backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup
```bash
cd Frontend/Mfind
npm install
npm start
```

## 🔧 Configuration

- **Backend API URL:** `http://127.0.0.1:8000`
- **Frontend URL:** `http://localhost:4200`
- **API Endpoint:** `/analyze/`

## 📝 Usage

1. Upload DNA sequence files (.fas format)
2. Specify microsatellite motifs to search
3. Click "Go to Graphs" to start analysis
4. View interactive results and export data

## ⚠️ Known Issues

- Multiprocessing may cause deadlocks with async FastAPI
- Working on ThreadPoolExecutor implementation

## 🛠️ Development

### Project Structure Details

- **Backend/package/**: Core analysis modules
  - `endpoint.py`: FastAPI routes
  - `Reader.py`: Sequence processing coordinator
  - `Parallel.py`: Parallel execution engine
  - `Request.py`: Data models for requests
  - `Response.py`: Data models for responses

- **Frontend/src/app/**: Angular application
  - `Components/`: Reusable UI components
  - `Pages/`: Main application pages
  - `services/`: HTTP and data management
  - `Models/`: TypeScript interfaces

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is for educational and research purposes.