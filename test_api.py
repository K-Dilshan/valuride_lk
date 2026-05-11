import requests
import json

base_url = "https://valuation-model.onrender.com"
endpoints = ["/openapi.json", "/docs"]

for ep in endpoints:
    try:
        r = requests.get(base_url + ep)
        if r.status_code == 200:
            print(f"--- SUCCESS {ep} ---")
            if ep.endswith(".json"):
                print(json.dumps(r.json(), indent=2)[:2000] + "...")
                # save to openapi.json
                with open("openapi.json", "w") as f:
                    json.dump(r.json(), f, indent=2)
            else:
                print("Docs HTML found.")
    except Exception as e:
        print(f"Failed {ep}: {e}")
