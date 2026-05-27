from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import json
import os
from llm import generate_chat_response
from typing import List, Dict, Optional

app = FastAPI(title="Gen AI Data Analytics API")

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
CSV_PATH = os.path.join(DATA_DIR, "processed_employee_data.csv")
LLM_NARRATIVES_PATH = os.path.join(DATA_DIR, "llm_narratives.json")
ML_INSIGHTS_PATH = os.path.join(DATA_DIR, "ml_insights.json")

# Load data into memory once
try:
    df = pd.read_csv(CSV_PATH)
except Exception as e:
    df = pd.DataFrame()
    print(f"Warning: Could not load CSV data. {e}")

class ChatRequest(BaseModel):
    question: str
    history: Optional[List[Dict[str, str]]] = []

def apply_filters(dataframe, department=None, job_title=None, resignation=None):
    """Apply optional filters to the dataframe."""
    filtered = dataframe.copy()
    if department and department != "All":
        filtered = filtered[filtered['Department'] == department]
    if job_title and job_title != "All":
        filtered = filtered[filtered['Job_Title'] == job_title]
    if resignation and resignation != "All":
        filtered = filtered[filtered['Employee_Resignation_Status'] == resignation]
    return filtered

@app.get("/api/filters")
def get_filters():
    """Returns available filter options."""
    if df.empty:
        return {}
    return {
        "departments": ["All"] + sorted(df['Department'].dropna().unique().tolist()),
        "job_titles": ["All"] + sorted(df['Job_Title'].dropna().unique().tolist()),
        "resignation_status": ["All", "Yes", "No"]
    }

@app.get("/api/data")
def get_data(department: str = None, job_title: str = None, resignation: str = None):
    """Returns the processed employee data (limited to 1000 rows for performance)."""
    if df.empty:
        raise HTTPException(status_code=404, detail="Data not found")
    
    filtered = apply_filters(df, department, job_title, resignation)
    return filtered.head(1000).fillna("").to_dict(orient="records")

@app.get("/api/kpis")
def get_kpis(department: str = None, job_title: str = None, resignation: str = None):
    """Returns 9 high-level KPIs for the dashboard, with optional filters."""
    if df.empty:
        return {}

    filtered = apply_filters(df, department, job_title, resignation)
    total = len(filtered)
    
    if total == 0:
        return {
            "total_headcount": 0, "attrition_rate": 0, "avg_performance_rating": 0,
            "avg_engagement_score": 0, "avg_job_satisfaction": 0, "anomalies_detected": 0,
            "underpaid_employees": 0, "project_success_rate": 0, "avg_work_life_balance": 0
        }

    resigned = len(filtered[filtered['Employee_Resignation_Status'] == 'Yes']) if 'Employee_Resignation_Status' in filtered.columns else 0
    attrition_rate = (resigned / total * 100) if total > 0 else 0
    
    successful = len(filtered[filtered['Project_Outcome'] == 'Successful']) if 'Project_Outcome' in filtered.columns else 0
    failed = len(filtered[filtered['Project_Outcome'] == 'Failed']) if 'Project_Outcome' in filtered.columns else 0
    project_success_rate = (successful / (successful + failed) * 100) if (successful + failed) > 0 else 0

    anomalies = int((filtered['Anomaly_Flag'] == -1).sum()) if 'Anomaly_Flag' in filtered.columns else 0
    underpaid = int((filtered['Compensation_Residual'] < 0).sum()) if 'Compensation_Residual' in filtered.columns else 0
    
    return {
        "total_headcount": total,
        "attrition_rate": round(attrition_rate, 1),
        "avg_performance_rating": round(filtered['Performance_Rating'].mean(), 2) if 'Performance_Rating' in filtered.columns else 0,
        "avg_engagement_score": round(filtered['Employee_Engagement_Score'].mean(), 1) if 'Employee_Engagement_Score' in filtered.columns else 0,
        "avg_job_satisfaction": round(filtered['Employee_Job_Satisfaction_Score'].mean(), 1) if 'Employee_Job_Satisfaction_Score' in filtered.columns else 0,
        "anomalies_detected": anomalies,
        "underpaid_employees": underpaid,
        "project_success_rate": round(project_success_rate, 1),
        "avg_work_life_balance": round(filtered['Employee_Work_Life_Balance_Rating'].mean(), 1) if 'Employee_Work_Life_Balance_Rating' in filtered.columns else 0
    }

@app.get("/api/section-data")
def get_section_data(department: str = None, job_title: str = None, resignation: str = None):
    """Returns pre-aggregated data for all dashboard charts."""
    if df.empty:
        return {}
    
    filtered = apply_filters(df, department, job_title, resignation)
    
    # Department breakdown
    dept_headcount = filtered.groupby('Department').size().to_dict() if 'Department' in filtered.columns else {}
    dept_performance = filtered.groupby('Department')['Performance_Rating'].mean().round(2).to_dict() if 'Department' in filtered.columns and 'Performance_Rating' in filtered.columns else {}
    
    # Attrition by department
    attrition_by_dept = {}
    if 'Department' in filtered.columns and 'Employee_Resignation_Status' in filtered.columns:
        for dept in filtered['Department'].unique():
            dept_data = filtered[filtered['Department'] == dept]
            resigned_count = len(dept_data[dept_data['Employee_Resignation_Status'] == 'Yes'])
            retained_count = len(dept_data[dept_data['Employee_Resignation_Status'] == 'No'])
            attrition_by_dept[dept] = {"resigned": resigned_count, "retained": retained_count}
    
    # Training program distribution
    training_dist = {}
    if 'Training_Program' in filtered.columns and 'Performance_Rating' in filtered.columns:
        for prog in filtered['Training_Program'].unique():
            prog_data = filtered[filtered['Training_Program'] == prog]
            training_dist[prog] = {
                "count": len(prog_data),
                "avg_performance": round(prog_data['Performance_Rating'].mean(), 2),
                "avg_promotions": round(prog_data['Number_Of_Promotions'].mean(), 2) if 'Number_Of_Promotions' in prog_data.columns else 0
            }
    
    # Project outcome distribution
    project_outcomes = filtered['Project_Outcome'].value_counts().to_dict() if 'Project_Outcome' in filtered.columns else {}
    
    # Skill ratings averages
    skill_cols = ['Leadership_Qualities_Rating', 'Technical_Skills_Rating', 'Communication_Skills_Rating',
                  'Problem_Solving_Skills_Rating', 'Teamwork_Skills_Rating', 'Initiative_Rating',
                  'Adaptability_Rating', 'Creativity_Rating', 'Strategic_Thinking_Rating']
    skill_avgs = {}
    for col in skill_cols:
        if col in filtered.columns:
            skill_avgs[col.replace('_Rating', '').replace('_', ' ')] = round(filtered[col].mean(), 3)
    
    # Resigned vs Retained comparison
    resigned_vs_retained = {}
    if 'Employee_Resignation_Status' in filtered.columns:
        for status in ['Yes', 'No']:
            group = filtered[filtered['Employee_Resignation_Status'] == status]
            resigned_vs_retained[status] = {
                "avg_work_life_balance": round(group['Employee_Work_Life_Balance_Rating'].mean(), 2) if 'Employee_Work_Life_Balance_Rating' in group.columns else 0,
                "avg_overtime": round(group['Overtime_Hours_Per_Week'].mean(), 2) if 'Overtime_Hours_Per_Week' in group.columns else 0,
                "avg_engagement": round(group['Employee_Engagement_Score'].mean(), 2) if 'Employee_Engagement_Score' in group.columns else 0,
                "avg_satisfaction": round(group['Employee_Job_Satisfaction_Score'].mean(), 2) if 'Employee_Job_Satisfaction_Score' in group.columns else 0,
                "count": len(group)
            }
    
    # Performance by role
    role_performance = {}
    if 'Project_Role' in filtered.columns and 'Performance_Rating' in filtered.columns:
        role_performance = filtered.groupby('Project_Role')['Performance_Rating'].mean().round(2).to_dict()
    elif 'Job_Title' in filtered.columns and 'Performance_Rating' in filtered.columns:
        role_performance = filtered.groupby('Job_Title')['Performance_Rating'].mean().round(2).to_dict()
    
    # Hiring source effectiveness
    hiring_data = {}
    if 'Hiring_Source' in filtered.columns:
        for source in filtered['Hiring_Source'].dropna().unique():
            source_data = filtered[filtered['Hiring_Source'] == source]
            hiring_data[source] = {
                "count": len(source_data),
                "avg_performance": round(source_data['Performance_Rating'].mean(), 2) if 'Performance_Rating' in source_data.columns else 0,
                "avg_satisfaction": round(source_data['Employee_Job_Satisfaction_Score'].mean(), 2) if 'Employee_Job_Satisfaction_Score' in source_data.columns else 0,
                "retention_rate": round(len(source_data[source_data['Employee_Resignation_Status'] == 'No']) / len(source_data) * 100, 1) if 'Employee_Resignation_Status' in source_data.columns and len(source_data) > 0 else 0
            }
    
    # Performance distribution (histogram buckets)
    perf_dist = {}
    if 'Performance_Rating' in filtered.columns:
        perf_dist = filtered['Performance_Rating'].value_counts().sort_index().to_dict()
    
    # Compensation vs performance scatter (sample 300)
    comp_scatter = []
    if 'Performance_Rating' in filtered.columns and 'Employee_Compensation_Benefits' in filtered.columns:
        sample = filtered[['Performance_Rating', 'Employee_Compensation_Benefits', 'Compensation_Residual', 'Employee_ID']].dropna().head(300)
        comp_scatter = sample.to_dict(orient='records')
    
    # Cluster distribution
    cluster_dist = {}
    if 'Soft_Skills_Cluster' in filtered.columns:
        cluster_dist = filtered['Soft_Skills_Cluster'].value_counts().to_dict()
    
    return {
        "dept_headcount": dept_headcount,
        "dept_performance": dept_performance,
        "attrition_by_dept": attrition_by_dept,
        "training_dist": training_dist,
        "project_outcomes": project_outcomes,
        "skill_avgs": skill_avgs,
        "resigned_vs_retained": resigned_vs_retained,
        "role_performance": role_performance,
        "hiring_data": hiring_data,
        "perf_dist": perf_dist,
        "comp_scatter": comp_scatter,
        "cluster_dist": cluster_dist
    }

@app.get("/api/insights")
def get_insights():
    """Returns the pre-generated LLM narratives and ML insights."""
    try:
        with open(LLM_NARRATIVES_PATH, "r") as f:
            llm_narratives = json.load(f)
        with open(ML_INSIGHTS_PATH, "r") as f:
            ml_insights = json.load(f)
            
        return {
            "narratives": llm_narratives,
            "ml": ml_insights
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
def chat(request: ChatRequest):
    """Processes a natural language question and returns an LLM response."""
    if df.empty:
        raise HTTPException(status_code=400, detail="Data not available for chat context")
    
    response = generate_chat_response(request.question, df, request.history)
    return response

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
