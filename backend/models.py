import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from xgboost import XGBClassifier
from sklearn.preprocessing import StandardScaler
from typing import Dict, Any

def run_ols_regression(df: pd.DataFrame) -> Dict[str, float]:
    """
    Computes regression to find the contribution of each skill to Performance_Rating.
    """
    skill_cols = [
        'Leadership_Qualities_Rating', 'Technical_Skills_Rating',
        'Communication_Skills_Rating', 'Problem_Solving_Skills_Rating',
        'Teamwork_Skills_Rating', 'Initiative_Rating',
        'Adaptability_Rating', 'Creativity_Rating',
        'Strategic_Thinking_Rating'
    ]
    available_cols = [c for c in skill_cols if c in df.columns]
    
    if 'Performance_Rating' not in df.columns or not available_cols:
        return {}
        
    X = df[available_cols].fillna(0)
    y = df['Performance_Rating'].fillna(0)
    
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    model = LinearRegression()
    model.fit(X_scaled, y)
    
    weights = dict(zip(available_cols, model.coef_))
    return weights

def run_kmeans_clustering(df: pd.DataFrame) -> pd.DataFrame:
    """
    Clusters employees on soft skills (Leadership, Teamwork, Adaptability, Creativity).
    """
    soft_skills = ['Leadership_Qualities_Rating', 'Teamwork_Skills_Rating', 'Adaptability_Rating', 'Creativity_Rating']
    available = [c for c in soft_skills if c in df.columns]
    
    if len(available) == len(soft_skills):
        X = df[available].fillna(0)
        kmeans = KMeans(n_clusters=4, random_state=42)
        df['Soft_Skills_Cluster'] = kmeans.fit_predict(X)
    return df

def run_attrition_prediction(df: pd.DataFrame) -> Dict[str, float]:
    """
    Trains XGBoost on Employee_Resignation_Status and extracts feature importances.
    """
    if 'Employee_Resignation_Status' not in df.columns:
        return {}
        
    df_model = df.copy()
    y = (df_model['Employee_Resignation_Status'] == 'Yes').astype(int)
    
    # Select numerical columns for features
    X = df_model.select_dtypes(include=[np.number]).drop(columns=['Soft_Skills_Cluster'], errors='ignore')
    X = X.fillna(0)
    
    if X.empty:
        return {}
        
    model = XGBClassifier(random_state=42, use_label_encoder=False, eval_metric='logloss')
    model.fit(X, y)
    
    importances = dict(zip(X.columns, model.feature_importances_))
    # Return top 15 features
    top_features = {k: float(v) for k, v in sorted(importances.items(), key=lambda item: item[1], reverse=True)[:15]}
    return top_features

def run_anomaly_detection(df: pd.DataFrame) -> pd.DataFrame:
    """
    Uses Isolation Forest to find inconsistencies (e.g. high skills but low outcome).
    """
    features = [
        'skill_composite_score', 'Performance_Rating', 
        'Employee_Engagement_Score', 'Number_Of_Promotions'
    ]
    available = [c for c in features if c in df.columns]
    
    if available:
        X = df[available].fillna(0)
        iso = IsolationForest(contamination=0.05, random_state=42)
        df['Anomaly_Flag'] = iso.fit_predict(X)
        # -1 for anomaly, 1 for normal
    return df

def run_compensation_equity(df: pd.DataFrame) -> pd.DataFrame:
    """
    Predicts salary/benefits using Ridge regression.
    Negative residuals indicate underpaid employees.
    """
    if 'Employee_Compensation_Benefits' not in df.columns or 'Performance_Rating' not in df.columns:
        return df
        
    features = ['skill_composite_score', 'Performance_Rating', 'tenure_days']
    available = [c for c in features if c in df.columns]
    
    if available:
        X = df[available].fillna(0)
        y = df['Employee_Compensation_Benefits'].fillna(0)
        
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        
        model = Ridge(alpha=1.0)
        model.fit(X_scaled, y)
        
        preds = model.predict(X_scaled)
        df['Predicted_Compensation'] = preds
        df['Compensation_Residual'] = y - preds 
        # Large negative residual -> Actual < Predicted (Underpaid)
        
    return df

def run_project_outcome_prediction(df: pd.DataFrame) -> Dict[str, float]:
    """
    Trains XGBoost on Project_Outcome to identify features that predict 'Successful' outcomes.
    """
    if 'Project_Outcome' not in df.columns:
        return {}
        
    df_model = df.copy()
    # Filter to only Completed/Failed for clean signal
    df_model = df_model[df_model['Project_Outcome'].isin(['Successful', 'Failed'])]
    
    if df_model.empty:
        return {}
        
    y = (df_model['Project_Outcome'] == 'Successful').astype(int)
    
    # Select numerical columns
    X = df_model.select_dtypes(include=[np.number]).drop(columns=['Soft_Skills_Cluster', 'Anomaly_Flag'], errors='ignore')
    X = X.fillna(0)
    
    if X.empty:
        return {}
        
    model = XGBClassifier(random_state=42, use_label_encoder=False, eval_metric='logloss')
    model.fit(X, y)
    
    importances = dict(zip(X.columns, model.feature_importances_))
    # Return top 15 features
    top_features = {k: float(v) for k, v in sorted(importances.items(), key=lambda item: item[1], reverse=True)[:15]}
    return top_features

def run_all_models(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Run all ML tasks and return the modified DataFrame and insights.
    """
    df = df.copy()
    
    # 1. Regression
    regression_weights = run_ols_regression(df)
    
    # 2. Clustering
    df = run_kmeans_clustering(df)
    
    # 3. Attrition
    attrition_features = run_attrition_prediction(df)
    
    # 4. Project Outcomes
    project_features = run_project_outcome_prediction(df)
    
    # 5. Anomaly
    df = run_anomaly_detection(df)
    
    # 6. Compensation Equity
    df = run_compensation_equity(df)
    
    return {
        "data": df,
        "regression_weights": regression_weights,
        "attrition_drivers": attrition_features,
        "project_drivers": project_features
    }

if __name__ == "__main__":
    from cleaner import clean_data
    from features import generate_features
    
    csv_path = r"c:\Users\Piyush Daspute\OneDrive\Desktop\Projects\Quantiphi\Employee Data.xlsx - Employee Data (1).csv"
    try:
        raw_df = pd.read_csv(csv_path)
        cleaned_df = clean_data(raw_df)
        featured_df = generate_features(cleaned_df)
        
        result = run_all_models(featured_df)
        print("Successfully ran models.")
        print("OLS Weights:", result['regression_weights'])
        print("Top Attrition Drivers:", list(result['attrition_drivers'].keys())[:5])
        print("Top Project Drivers:", list(result['project_drivers'].keys())[:5])
        print("Data shape:", result['data'].shape)
    except Exception as e:
        print("Error running models:", e)
