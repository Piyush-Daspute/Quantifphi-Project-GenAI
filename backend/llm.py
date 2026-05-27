import requests
import json
import os
import re
import pandas as pd
from typing import Dict, Any

# Configure Ollama Endpoint
OLLAMA_URL = "http://localhost:11434/api/generate"
PRIMARY_MODEL = "gemma4:31b-cloud"
FALLBACK_MODELS = ["mistral:latest", "llama3:latest"]

def parse_json(text: str) -> Dict:
    """Safely parse JSON that might be wrapped in markdown blocks."""
    # Remove markdown code blocks if present
    text = re.sub(r'^```[a-zA-Z]*\n', '', text.strip())
    text = re.sub(r'\n```$', '', text.strip())
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return {"error": "Invalid JSON from LLM", "raw": text}

def query_llm(prompt: str, system: str = "You are an expert HR Data Scientist.", json_format: bool = True) -> str:
    """
    Sends a prompt to the local Ollama LLM and attempts fallbacks if the primary model fails.
    """
    models_to_try = [PRIMARY_MODEL] + FALLBACK_MODELS
    
    for model in models_to_try:
        payload = {
            "model": model,
            "prompt": prompt,
            "system": system,
            "stream": False
        }
        if json_format:
            payload["format"] = "json"
            
        try:
            response = requests.post(OLLAMA_URL, json=payload, timeout=120)
            if response.status_code == 200:
                return response.json().get("response", "{}")
            else:
                print(f"Model {model} failed with status {response.status_code}. Trying next...")
        except requests.exceptions.RequestException as e:
            print(f"Failed to connect to Ollama using model {model}: {e}")
            
    # If all fail, return a mock response for development purposes
    print("Warning: All Ollama models failed or Ollama is not running. Returning mock response.")
    if json_format:
        return '{"error": "Failed to connect to local LLM.", "insight": "Mock insight due to connection failure."}'
    return "Error: Failed to connect to local LLM."

def generate_section_1_insights(ml_insights: Dict, df: pd.DataFrame) -> Dict:
    """
    Section 1: Performance Intelligence
    Analyzes weights, anomalies, and top performers.
    """
    weights = ml_insights.get("regression_weights", {})
    # Get top 10% performer average profile
    if not df.empty and 'Performance_Rating' in df.columns:
        top_10_threshold = df['Performance_Rating'].quantile(0.9)
        top_performers = df[df['Performance_Rating'] >= top_10_threshold]
        top_profile = top_performers[['Leadership_Qualities_Rating', 'Technical_Skills_Rating', 'Communication_Skills_Rating']].mean().to_dict()
    else:
        top_profile = {}
        
    prompt = f"""
    Context:
    - Regression weights for skills predicting Performance: {json.dumps(weights)}
    - Top 10% Performers average ratings (0-1 scaled): {json.dumps(top_profile)}
    
    Task:
    Generate a JSON response with the following keys:
    1. "scoring_model_narrative": A paragraph explaining how skills collectively influence performance based on the weights.
    2. "ideal_employee_profile": A behavioral profile of the "ideal employee" from the top 10% data.
    3. "anomaly_explanation": Why might an employee have high skills but low project outcomes?
    """
    res = query_llm(prompt)
    return parse_json(res)

def generate_section_2_insights(df: pd.DataFrame) -> Dict:
    """
    Section 2: Training & Development
    """
    if 'Professional_Development_Hours' in df.columns and 'Performance_Rating' in df.columns:
        corr = df['Professional_Development_Hours'].corr(df['Performance_Rating'])
    else:
        corr = 0
        
    prompt = f"""
    Context:
    - Correlation between Professional Development Hours and Performance Rating: {corr:.2f}
    
    Task:
    Generate a JSON response with the following keys:
    1. "training_impact_summary": Explain what the correlation means in this context.
    2. "trained_but_not_improved_hypotheses": 3 bullet points explaining why some employees receive training but don't improve.
    3. "advanced_training_candidates": What behavioral markers predict who benefits most from advanced training?
    """
    res = query_llm(prompt)
    return parse_json(res)

def generate_section_3_insights(df: pd.DataFrame) -> Dict:
    """
    Section 3: Soft Skills Clustering
    """
    if 'Soft_Skills_Cluster' in df.columns:
        centroids = df.groupby('Soft_Skills_Cluster')[['Leadership_Qualities_Rating', 'Teamwork_Skills_Rating', 'Adaptability_Rating', 'Creativity_Rating']].mean().to_dict(orient='index')
    else:
        centroids = {}
        
    prompt = f"""
    Context:
    - K-Means Cluster Centroids for Soft Skills (0-1 scaled): {json.dumps(centroids)}
    
    Task:
    Generate a JSON response with the following keys:
    1. "cluster_profiles": An array of objects, each containing "cluster_id", "creative_name" (e.g., 'The Quiet Executor'), and "description".
    2. "contradiction_analysis": Explain the contradiction of cases where employees have high conflict resolution but low teamwork scores.
    """
    res = query_llm(prompt)
    return parse_json(res)

def generate_section_4_project_insights(ml_insights: Dict) -> Dict:
    """
    Section 4: Project & Work Performance Analysis
    """
    project_drivers = ml_insights.get("project_drivers", {})
    prompt = f"""
    Context:
    - Top predictive drivers for 'Successful' Project Outcomes (XGBoost Feature Importance): {json.dumps(project_drivers)}
    
    Task:
    Generate a JSON response with the following key:
    1. "project_success_predictive_model": A paragraph explaining "What combination of skills and ratings leads to successful project outcomes?" based strictly on the provided top features.
    """
    res = query_llm(prompt)
    return parse_json(res)

def generate_section_5_7_insights(ml_insights: Dict) -> Dict:
    """
    Sections 5-7: Attrition, Comp, Hiring
    """
    attrition = ml_insights.get("attrition_drivers", {})
    prompt = f"""
    Context:
    - Top drivers for Attrition (XGBoost Feature Importance): {json.dumps(attrition)}
    
    Task:
    Generate a JSON response with the following keys:
    1. "attrition_risk_profile": A summary of what traits or factors lead to high resignation risk.
    2. "compensation_equity_insight": Explain how negative residuals in salary prediction indicate underpaid flight risks.
    3. "hiring_effectiveness": Brief hypotheses on why recruitment cost and time-to-hire impact long-term satisfaction.
    """
    res = query_llm(prompt)
    return parse_json(res)

def run_all_llm_insights():
    data_dir = r"c:\Users\Piyush Daspute\OneDrive\Desktop\Projects\Quantiphi\backend\data"
    df_path = os.path.join(data_dir, "processed_employee_data.csv")
    ml_path = os.path.join(data_dir, "ml_insights.json")
    
    print("Loading data for LLM analysis...")
    df = pd.read_csv(df_path) if os.path.exists(df_path) else pd.DataFrame()
    with open(ml_path, "r") as f:
        ml_insights = json.load(f)
        
    print("Generating Section 1 Insights...")
    sec1 = generate_section_1_insights(ml_insights, df)
    print("Generating Section 2 Insights...")
    sec2 = generate_section_2_insights(df)
    print("Generating Section 3 Insights...")
    sec3 = generate_section_3_insights(df)
    print("Generating Section 4 Insights...")
    sec4 = generate_section_4_project_insights(ml_insights)
    print("Generating Section 5-7 Insights...")
    sec5_7 = generate_section_5_7_insights(ml_insights)
    
    final_insights = {
        "section_1": sec1,
        "section_2": sec2,
        "section_3": sec3,
        "section_4": sec4,
        "sections_5_7": sec5_7
    }
    
    out_path = os.path.join(data_dir, "llm_narratives.json")
    with open(out_path, "w") as f:
        json.dump(final_insights, f, indent=4)
    print(f"Saved all LLM narratives to {out_path}")

def generate_chat_response(question: str, df: pd.DataFrame, history: list = None) -> Dict:
    """
    Takes a natural language question, generates Pandas code to extract exact data,
    executes it locally, and generates a conversational answer.
    Maintains conversation history.
    """
    cols = list(df.columns)
    
    # Build history string
    history_str = ""
    if history:
        history_str = "Chat History (last 5 messages):\n"
        for msg in history:
            history_str += f"{msg['role'].capitalize()}: {msg['content']}\n"
        history_str += "\n"
    
    # Step 1: Generate Pandas Code
    code_prompt = f"""
    You are a Python data scientist. We have a Pandas DataFrame named `df` with the following columns:
    {cols}
    
    {history_str}User Question: {question}
    
    Task:
    Write EXACTLY ONE line of Python code using Pandas that extracts the answer from `df`.
    The code should be an expression that evaluates to the answer.
    Consider the chat history if the user is asking a follow-up question (e.g. "what is their name").
    Do NOT assign variables. Do NOT import libraries. Do NOT include markdown blocks.
    
    Examples:
    Question: Which is the best performing employee?
    Code: df.sort_values(by='Performance_Rating', ascending=False).iloc[0]['Employee_Name'] if 'Employee_Name' in df.columns else df.sort_values(by='Performance_Rating', ascending=False).iloc[0].name
    Question: How many employees left?
    Code: len(df[df['Employee_Resignation_Status'] == 'Yes'])
    Question: What is the average performance rating?
    Code: df['Performance_Rating'].mean()
    
    Output ONLY the raw Python expression.
    """
    code_res = query_llm(code_prompt, system="You write only valid Pandas code. Output no explanations.", json_format=False)
    
    # Clean code response
    code_res = code_res.strip()
    code_res = re.sub(r'^```[a-zA-Z]*\n', '', code_res)
    code_res = re.sub(r'\n```$', '', code_res)
    code_res = code_res.strip('\n` \t')
    
    # Step 2: Execute Code
    execution_result = ""
    try:
        # Evaluate the pandas expression locally
        # Note: In production, executing LLM generated code should be sandboxed.
        result = eval(code_res, {"df": df, "pd": pd})
        execution_result = str(result)
    except Exception as e:
        execution_result = f"Failed to calculate exact data. Error: {str(e)}. Attempted Code: {code_res}"
        
    # Step 3: Formulate Answer
    answer_prompt = f"""
    You are an AI HR assistant. Answer the user's question conversationally.
    
    {history_str}User Question: {question}
    Pandas Code Used: {code_res}
    Data Result: {execution_result}
    
    Task:
    Provide a direct, helpful answer to the user based on the Data Result. 
    If the user asks about how the data was filtered or calculated, look at the 'Pandas Code Used' to explain exactly what logic was applied (e.g., if you filtered by a specific column or counted unique IDs). Do not invent reasons.
    If the Data Result contains an error, politely inform the user that the exact data could not be extracted at this time.
    Output as JSON with key "answer".
    """
    final_res = query_llm(answer_prompt)
    parsed = parse_json(final_res)
    
    if "error" in parsed:
        parsed = {"answer": execution_result}
        
    # Include metadata for transparency in the frontend
    parsed["pandas_code_used"] = code_res
    parsed["raw_result"] = execution_result
    
    return parsed

if __name__ == "__main__":
    run_all_llm_insights()
