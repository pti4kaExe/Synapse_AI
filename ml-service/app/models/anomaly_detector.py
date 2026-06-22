import pandas as pd
import numpy as np
from typing import Dict

def detect_anomalies(df: pd.DataFrame) -> Dict:
    anomalies = {"total": 0, "details": []}
    
    for column in df.select_dtypes(include=[np.number]).columns:
        if not df[column].empty and df[column].std() > 0:
            mean = df[column].mean()
            std = df[column].std()
            
            threshold = 2.5 * std
            anomaly_mask = abs(df[column] - mean) > threshold
            anomaly_values = df[column][anomaly_mask].tolist()
            
            if anomaly_values:
                anomalies["total"] += len(anomaly_values)
                anomalies["details"].append({
                    "column": column,
                    "count": len(anomaly_values),
                    "percent": round(len(anomaly_values) / len(df) * 100, 1),
                    "min": min(anomaly_values) if anomaly_values else 0,
                    "max": max(anomaly_values) if anomaly_values else 0
                })
    
    return anomalies