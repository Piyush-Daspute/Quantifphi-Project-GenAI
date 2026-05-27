import pandas as pd
import numpy as np

def generate_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Derives new columns for the employee dataset.
    """
    df = df.copy()
    
    # 1. tenure_days
    if 'Hire_Date' in df.columns:
        reference_date = pd.to_datetime('2024-12-31') # Assuming end of 2024 for reference
        df['tenure_days'] = (reference_date - df['Hire_Date']).dt.days
        
    # 2. onboarding_lag
    if 'Onboarding_Date' in df.columns and 'Hire_Date' in df.columns:
        df['onboarding_lag'] = (df['Onboarding_Date'] - df['Hire_Date']).dt.days
        
    # 3. skill_composite_score
    rating_cols = [
        'Leadership_Qualities_Rating', 'Technical_Skills_Rating',
        'Communication_Skills_Rating', 'Problem_Solving_Skills_Rating',
        'Teamwork_Skills_Rating', 'Initiative_Rating',
        'Adaptability_Rating', 'Creativity_Rating',
        'Strategic_Thinking_Rating'
    ]
    available_rating_cols = [col for col in rating_cols if col in df.columns]
    if available_rating_cols:
        df['skill_composite_score'] = df[available_rating_cols].mean(axis=1)
        
    # 4. compensation_fairness_index
    # proxy: (Annual_Salary_Increase_Percentage) / max(Performance_Rating, 1)
    if 'Annual_Salary_Increase_Percentage' in df.columns and 'Performance_Rating' in df.columns:
        df['compensation_fairness_index'] = df['Annual_Salary_Increase_Percentage'] / df['Performance_Rating'].clip(lower=1)
        
    # 5. engagement_risk_flag
    if 'Employee_Engagement_Score' in df.columns:
        # Flag if engagement is in the bottom 25th percentile
        threshold = df['Employee_Engagement_Score'].quantile(0.25)
        df['engagement_risk_flag'] = (df['Employee_Engagement_Score'] < threshold).astype(int)
        
    # 6. manager_span_of_control
    if 'Manager_ID' in df.columns:
        span_of_control = df.groupby('Manager_ID').size().reset_index(name='manager_span_of_control')
        df = pd.merge(df, span_of_control, on='Manager_ID', how='left')
        df['manager_span_of_control'] = df['manager_span_of_control'].fillna(0)
        
    return df

if __name__ == "__main__":
    # Test feature engineering
    from cleaner import clean_data
    csv_path = r"c:\Users\Piyush Daspute\OneDrive\Desktop\Projects\Quantiphi\Employee Data.xlsx - Employee Data (1).csv"
    try:
        raw_df = pd.read_csv(csv_path)
        cleaned_df = clean_data(raw_df)
        featured_df = generate_features(cleaned_df)
        print("Successfully engineered features. Shape:", featured_df.shape)
        print("New columns:", [c for c in featured_df.columns if c not in raw_df.columns])
    except Exception as e:
        print("Error generating features:", e)
