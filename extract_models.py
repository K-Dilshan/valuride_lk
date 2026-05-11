import pandas as pd
import json
import os

try:
    df = pd.read_excel('frontend/assests/final_dataset.xlsx')
    # Use lowercase columns just in case, or adapt dynamically
    cols = {c.lower(): c for c in df.columns}
    
    brand_col = cols.get('brand')
    model_col = cols.get('model')
    
    if not brand_col or not model_col:
        print("Could not find 'brand' or 'model' columns. Available cols:", list(df.columns))
        exit(1)

    # Group by brand, get unique models per brand
    brand_models = df.groupby(brand_col)[model_col].unique()

    # Create mapping: [{ "brand": "Toyota", "models": ["Corolla", "Camry"] }, ...]
    result_list = []
    
    # Sort brands alphabetically
    for brand in sorted([b for b in brand_models.index if pd.notna(b)]):
        models = [str(m).strip() for m in brand_models[brand] if pd.notna(m)]
        models = sorted(list(set(models)))
        if models:
            result_list.append({
                "brand": str(brand).strip(),
                "models": models
            })
    
    os.makedirs('frontend/src/data', exist_ok=True)
    with open('frontend/src/data/brandsModels.json', 'w', encoding='utf-8') as f:
        json.dump(result_list, f, indent=2)
    print("Successfully created brandsModels.json with", len(result_list), "brands.")

except Exception as e:
    print(f"Error processing dataset: {e}")
