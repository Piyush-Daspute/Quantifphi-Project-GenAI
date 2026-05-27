import pandas as pd
import json
import os
from cleaner import clean_data
from features import generate_features
from models import run_all_models
from profiler import generate_profile

def run_pipeline(csv_path: str, output_dir: str):
    """
    Runs the end-to-end data processing and ML modeling pipeline.
    """
    print(f"Loading raw data from {csv_path}...")
    raw_df = pd.read_csv(csv_path)
    
    # 1. Clean Data
    print("Cleaning data...")
    cleaned_df = clean_data(raw_df)
    
    # 2. Feature Engineering
    print("Generating features...")
    featured_df = generate_features(cleaned_df)
    
    # 3. ML Models
    print("Running ML Models (Regression, Clustering, Attrition, Anomaly, Compensation)...")
    ml_results = run_all_models(featured_df)
    final_df = ml_results["data"]
    
    # 4. Save Processed Data
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    final_csv_path = os.path.join(output_dir, "processed_employee_data.csv")
    final_df.to_csv(final_csv_path, index=False)
    print(f"Saved processed data to {final_csv_path}")
    
    # 5. Save ML Insights
    insights = {
        "regression_weights": ml_results["regression_weights"],
        "attrition_drivers": ml_results["attrition_drivers"],
        "project_drivers": ml_results.get("project_drivers", {})
    }
    insights_path = os.path.join(output_dir, "ml_insights.json")
    with open(insights_path, "w") as f:
        json.dump(insights, f, indent=4)
    print(f"Saved ML insights to {insights_path}")
    
    # 6. Profiling (Optional, comment out if it takes too long to run repeatedly)
    # print("Generating ydata-profiling report...")
    # profile_path = os.path.join(output_dir, "data_profile.html")
    # generate_profile(raw_df, output_path=profile_path)
    
    print("Pipeline execution completed successfully.")
    return final_df, insights

if __name__ == "__main__":
    CSV_PATH = r"c:\Users\Piyush Daspute\OneDrive\Desktop\Projects\Quantiphi\Employee Data.xlsx - Employee Data (1).csv"
    OUTPUT_DIR = r"c:\Users\Piyush Daspute\OneDrive\Desktop\Projects\Quantiphi\backend\data"
    
    run_pipeline(CSV_PATH, OUTPUT_DIR)
