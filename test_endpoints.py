import requests
import json

base_url = "https://valuation-model.onrender.com"
data = {
  "brand": "Toyota",
  "model": "Corolla",
  "year": 2018,
  "mileage_km": 50000,
  "transmission": "Automatic",
  "fuel_type": "Petrol",
  "engine_capacity": 1500,
  "condition_score": 8
}
r2 = requests.post(f"{base_url}/prediction", json=data)
with open("test.json", "w", encoding="utf-8") as f:
    json.dump(r2.json(), f, indent=2)
