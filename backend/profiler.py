import pandas as pd
from ydata_profiling import ProfileReport

def generate_profile(df: pd.DataFrame, output_path: str = "data_profile.html"):
    """
    Generates an automated HTML report for the dataset.
    """
    print("Generating data profile... (this might take a minute or two depending on data size)")
    profile = ProfileReport(df, title="Employee Data Profiling Report", explorative=True)
    profile.to_file(output_path)
    print(f"Profile saved to {output_path}")

if __name__ == "__main__":
    csv_path = r"c:\Users\Piyush Daspute\OneDrive\Desktop\Projects\Quantiphi\Employee Data.xlsx - Employee Data (1).csv"
    try:
        df = pd.read_csv(csv_path)
        generate_profile(df)
    except Exception as e:
        print("Error generating profile:", e)
