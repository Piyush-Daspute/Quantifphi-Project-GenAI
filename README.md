# HR AI Analytics Dashboard

An end-to-end HR Data Pipeline and Interactive Dashboard using React, FastAPI, Machine Learning, and local LLMs (Ollama) to extract insights from employee data.

## Features
- **Predictive Analytics**: XGBoost models predicting Attrition Drivers and Project Outcomes.
- **Clustering**: K-Means clustering identifying behavioral and soft-skill groups.
- **Local LLM Integration**: Uses local Ollama (`gemma4:31b-cloud` / `llama3`) to generate natural language executive summaries and answers to chat queries.
- **Interactive Dashboard**: A beautiful, corporate-themed responsive React UI showing KPIs, interactive charts (Recharts), data explorer, and AI insights.

## Project Structure
- `backend/`: FastAPI server, ML pipelines, and LLM orchestration.
  - `data/`: Contains the processed employee data (`processed_employee_data.csv`) and generated insights JSONs. **Do not ignore this directory** as it holds the core data files required to run the dashboard.
- `frontend/`: React + Vite frontend application.
- `graphify-out/`: Project requirement docs.

## Prerequisites
- **Python 3.9+**
- **Node.js 18+**
- **Ollama**: Must be installed locally and running to use the AI Insights and Chat Widget. (Make sure you have pulled a model like `llama3` or `gemma4:31b-cloud`).

## Setup Instructions

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```
3. Install the Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the data pipelines (generates the `processed_employee_data.csv`, ML weights, and LLM narratives):
   ```bash
   python pipeline.py
   python llm.py
   ```
5. Start the FastAPI server:
   ```bash
   python main.py
   ```
   *The backend runs on `http://localhost:8000`.*

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend runs on `http://localhost:5173`.*

## Data & Requirements Notes
- Ensure that you do not delete `backend/data/Employee Data.xlsx` or `backend/data/processed_employee_data.csv` before running the API.
- If you modify the backend imports, please run `pip freeze > requirements.txt` to update the dependencies.
