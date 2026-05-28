import json
import random
from datetime import datetime, timedelta

def generate_sap_idoc_mock():
    # SAP IDs and codes often have rigid structure (e.g., 10 character plants)
    plants = ["1000", "2000", "3000", "NA_01_EAST", "EU_FF_GER"]
    fuels = ["DIESEL", "NAT_GAS", "COAL_BIT", "GASOLINE"]
    uoms = ["L", "GAL", "M3", "KG", "TON"]
    
    data = []
    for _ in range(50):
        data.append({
            "DOCNUM": f"{random.randint(1000000000, 9999999999)}",
            "MANDT": "100",
            "BUKRS": "1000", # Company Code
            "WERKS": random.choice(plants), # Plant
            "MATNR": random.choice(fuels),
            "MENGE": f"{round(random.uniform(50.0, 5000.0), 3)}",
            "MEINS": random.choice(uoms),
            "BUDAT": (datetime.now() - timedelta(days=random.randint(1, 365))).strftime("%Y%m%d") # Format: YYYYMMDD
        })
    return data

def generate_utility_csv_mock():
    # Utility data often comes in unstructured or semi-structured CSVs with overlapping/non-standard billing periods
    meters = ["ELEC-778-990", "GAS-112-X", "WATER-555"]
    tariffs = ["Commercial Time-of-Use", "Flat Rate Industrial", "Peak Demand Plan"]
    
    data = []
    for _ in range(50):
        start_date = datetime.now() - timedelta(days=random.randint(30, 365))
        end_date = start_date + timedelta(days=random.randint(28, 33)) # Not exactly 1 month
        data.append({
            "Account Number": f"ACCT-{random.randint(1000, 9999)}",
            "Meter ID": random.choice(meters),
            "Service Start": start_date.strftime("%m/%d/%y"), # Format: MM/DD/YY
            "Service End": end_date.strftime("%m/%d/%y"),
            "Tariff Code": random.choice(tariffs),
            "Energy Consumed": f"{round(random.uniform(1000, 15000), 1)}",
            "Units": "kWh",
            "Total Charges": f"${round(random.uniform(100, 2000), 2)}"
        })
    return data

def generate_concur_api_mock():
    # Concur API typically returns complex nested JSON, and distances might not be calculable right away.
    airports = ["JFK", "SFO", "LHR", "CDG", "NRT", "SYD"]
    classes = ["Economy", "Premium Economy", "Business", "First"]
    
    data = []
    for _ in range(50):
        origin = random.choice(airports)
        destination = random.choice([a for a in airports if a != origin])
        data.append({
            "ReportID": f"RPT_{random.randint(10000, 99999)}",
            "EmployeeID": f"EMP{random.randint(100, 999)}",
            "TransactionDate": (datetime.now() - timedelta(days=random.randint(1, 200))).strftime("%Y-%m-%dT%H:%M:%SZ"), # ISO8601
            "ExpenseCategory": "Airfare",
            "FlightDetails": {
                "Origin": origin,
                "Destination": destination,
                "CabinClass": random.choice(classes),
                "Distance": round(random.uniform(300, 8000), 2) if random.random() > 0.3 else None # Sometimes missing
            },
            "Amount": round(random.uniform(200, 5000), 2),
            "Currency": "USD"
        })
    return data

if __name__ == "__main__":
    mock_data = {
        "sap_idoc": generate_sap_idoc_mock(),
        "utility_csv": generate_utility_csv_mock(),
        "concur_api": generate_concur_api_mock()
    }
    
    with open("mock_esg_data.json", "w") as f:
        json.dump(mock_data, f, indent=2)
    print("Generated mock_esg_data.json successfully with realistic SAP, Utility, and Concur structures.")
