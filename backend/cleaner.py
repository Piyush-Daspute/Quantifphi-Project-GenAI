import pandas as pd
import numpy as np

def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Cleans and normalizes the employee dataset.
    """
    df = df.copy()
    
    # Handle missing Mentor_IDs (N/A)
    if 'Mentor_ID' in df.columns:
        df['Mentor_ID'] = df['Mentor_ID'].fillna('N/A')
        
    # Fix date columns
    date_columns = ['Hire_Date', 'Onboarding_Date', 'First_Project_Start_Date', 'Offer_Acceptance_Date']
    for col in date_columns:
        if col in df.columns:
            df[col] = pd.to_datetime(df[col], errors='coerce')
            
    # Normalize rating columns (1-20 scale) to 0-1 range
    rating_cols = [
        'Leadership_Qualities_Rating', 'Technical_Skills_Rating',
        'Communication_Skills_Rating', 'Problem_Solving_Skills_Rating',
        'Teamwork_Skills_Rating', 'Initiative_Rating',
        'Adaptability_Rating', 'Creativity_Rating',
        'Strategic_Thinking_Rating'
    ]
    for col in rating_cols:
        if col in df.columns:
            # Assuming max is 20 based on requirements, min is 1 or 0. 
            # We'll min-max scale based on 1 to 20 bounds strictly to ensure consistency.
            # Normalization formula: (val - min) / (max - min)
            df[col] = (df[col] - 1) / 19.0
            # Clip between 0 and 1 just in case of outliers
            df[col] = df[col].clip(0, 1)

    # Encode categorical fields (Filling NaNs for categorical)
    cat_cols = df.select_dtypes(include=['object', 'category']).columns
    for col in cat_cols:
        df[col] = df[col].fillna('Unknown')
        
    # Fill numerical nans with median
    num_cols = df.select_dtypes(include=[np.number]).columns
    for col in num_cols:
        df[col] = df[col].fillna(df[col].median())

    return df

if __name__ == "__main__":
    # Test cleaning
    csv_path = r"c:\Users\Piyush Daspute\OneDrive\Desktop\Projects\Quantiphi\Employee Data.xlsx - Employee Data (1).csv"
    try:
        raw_df = pd.read_csv(csv_path)
        cleaned_df = clean_data(raw_df)
        print("Successfully cleaned data. Shape:", cleaned_df.shape)
    except Exception as e:
        print("Error cleaning data:", e)
