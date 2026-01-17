from typing import Dict, Tuple, List
import logging

from app.services.model import predict_source_scores

logger = logging.getLogger(__name__)


def recommend_energy(data: Dict) -> Tuple[str, float, List[str], Dict[str, float]]:
    """
    Recommend the best renewable energy source based on environmental data.

    Returns:
        Tuple of (recommended_source, confidence, key_factors, all_scores)
    """
    solar_radiation = data.get("solar_radiation", 0)  # W/m²
    solar_kwh_per_day = data.get("solar_kwh_per_day", 0)
    wind_speed = data.get("wind_speed", 0)  # m/s
    precipitation = data.get("precipitation", 0)  # mm
    elevation = data.get("elevation", 0)  # meters
    temperature = data.get("temperature", 20.0)  # Celsius
    humidity = data.get("humidity", 60.0)  # %
    
    key_factors = []
    scores = {
        "solar": 0.0,
        "wind": 0.0,
        "hydro": 0.0,
        "biomass": 0.0
    }
    
    # Solar Energy Scoring (lowered thresholds)
    if solar_kwh_per_day > 3.5:  # High solar potential (lowered from 4.5)
        scores["solar"] = 0.85
        key_factors.append("High solar irradiance")
    elif solar_kwh_per_day > 2.5:  # Lowered from 3.0
        scores["solar"] = 0.7
        key_factors.append("Moderate solar irradiance")
    elif solar_kwh_per_day > 1.5:  # Lowered from 2.0
        scores["solar"] = 0.55
        key_factors.append("Moderate solar irradiance")
    elif solar_kwh_per_day > 0.8:  # New threshold for low-moderate
        scores["solar"] = 0.4
        key_factors.append("Low-moderate solar irradiance")
    
    # Additional solar factors (reduced bonuses to allow other sources to compete)
    if solar_radiation > 700:  # Very high solar radiation (increased threshold)
        scores["solar"] += 0.12
        key_factors.append("Very high solar radiation")
    elif solar_radiation > 500:  # High solar radiation (increased threshold)
        scores["solar"] += 0.08
        key_factors.append("High solar radiation")
    elif solar_radiation > 300:  # Moderate solar radiation
        scores["solar"] += 0.05
        key_factors.append("Moderate solar radiation")
    
    if precipitation < 100:  # Very low rainfall favors solar (lowered threshold)
        scores["solar"] += 0.08
        key_factors.append("Very low rainfall")
    elif precipitation < 200:  # Low rainfall
        scores["solar"] += 0.05
        key_factors.append("Low rainfall")
    
    if temperature > 18 and temperature < 32:  # Optimal temperature range (narrowed)
        scores["solar"] += 0.03
        key_factors.append("Optimal temperature")
    
    # Wind Energy Scoring (lowered thresholds)
    if wind_speed >= 5.0:  # Strong wind potential (lowered from 6.0)
        scores["wind"] = 0.9
        key_factors.append("Strong wind potential")
    elif wind_speed >= 4.0:  # Lowered from 4.5
        scores["wind"] = 0.8
        key_factors.append("Moderate-strong wind")
    elif wind_speed >= 3.0:  # Lowered from 3.0, but higher score
        scores["wind"] = 0.65
        key_factors.append("Moderate wind")
    elif wind_speed >= 2.0:  # New threshold
        scores["wind"] = 0.5
        key_factors.append("Light-moderate wind")
    
    # Additional wind factors (increased bonuses to compete with solar)
    if elevation > 200:  # Higher elevation can have better wind (lowered from 300)
        scores["wind"] += 0.2
        key_factors.append("Elevated terrain")
    elif elevation > 100:
        scores["wind"] += 0.15
        key_factors.append("Moderate elevation")
    elif elevation > 50:
        scores["wind"] += 0.1
        key_factors.append("Slight elevation")
    
    if temperature < 25:  # Cooler temperatures can have stronger winds
        scores["wind"] += 0.08
        key_factors.append("Cooler climate")
    
    # Wind gets bonus if wind speed is consistently high
    if wind_speed >= 4.0:
        scores["wind"] += 0.1
        key_factors.append("Consistent strong winds")
    
    # Hydro Energy Scoring (lowered thresholds)
    if precipitation > 1200 and elevation > 200:  # High rainfall + elevation (lowered thresholds)
        scores["hydro"] = 0.9
        key_factors.append("High rainfall")
        key_factors.append("Suitable elevation for hydro")
    elif precipitation > 800 and elevation > 150:  # Lowered from 1000/200
        scores["hydro"] = 0.75
        key_factors.append("Moderate-high rainfall")
        key_factors.append("Moderate elevation")
    elif precipitation > 600:  # Lowered from 800
        scores["hydro"] = 0.6
        key_factors.append("Moderate rainfall")
    elif precipitation > 400:  # New threshold
        scores["hydro"] = 0.45
        key_factors.append("Moderate-low rainfall")
    
    # Additional hydro factors
    if elevation > 500:  # Higher elevation is better for hydro
        scores["hydro"] += 0.15
        key_factors.append("High elevation suitable for dams")
    elif elevation > 300:
        scores["hydro"] += 0.1
        key_factors.append("Good elevation")
    
    if temperature > 5 and temperature < 25:  # Moderate temperature for hydro
        scores["hydro"] += 0.05
    
    # Biomass Energy Scoring (improved thresholds)
    if 300 < precipitation < 1800 and 15 < temperature < 35:  # Moderate climate (expanded range)
        scores["biomass"] = 0.75
        key_factors.append("Moderate climate suitable for biomass")
    elif 200 < precipitation < 2000 and 10 < temperature < 40:  # Wider acceptable range
        scores["biomass"] = 0.6
        key_factors.append("Acceptable climate for biomass")
    
    if 35 < humidity < 85:  # Suitable humidity (expanded range)
        scores["biomass"] += 0.15
        key_factors.append("Suitable humidity")
    elif 25 < humidity < 90:
        scores["biomass"] += 0.1
        key_factors.append("Moderate humidity")
    
    if elevation < 800:  # Lower elevation often better for agriculture (increased from 500)
        scores["biomass"] += 0.15
        key_factors.append("Flat/low terrain")
    elif elevation < 1200:
        scores["biomass"] += 0.1
        key_factors.append("Moderate terrain")
    
    # Additional biomass factors
    if 20 < temperature < 30:  # Optimal temperature
        scores["biomass"] += 0.1
        key_factors.append("Optimal temperature range")
    
    # If no strong candidate, default to biomass (most versatile)
    if max(scores.values()) < 0.5:
        scores["biomass"] = 0.65
        key_factors.append("Moderate climate conditions - biomass is versatile")
    
    # Normalize heuristic scores (still used for context)
    for source in scores:
        scores[source] = min(scores[source], 0.95)

    logger.debug("Heuristic Energy Source Scores: %s", scores)

    # Run CatBoost model to obtain final probabilities
    model_scores = predict_source_scores(data)

    heuristic_total = sum(scores.values()) or 1.0
    heuristic_norm = {k: v / heuristic_total for k, v in scores.items()}

    combined_sources = set(model_scores.keys()) | set(heuristic_norm.keys())
    combined_scores: Dict[str, float] = {}
    for source in combined_sources:
        ml_score = model_scores.get(source, 0.0)
        heuristic_score = heuristic_norm.get(source, 0.0)
        combined_scores[source] = 0.75 * ml_score + 0.25 * heuristic_score

    combined_total = sum(combined_scores.values()) or 1.0
    combined_scores = {k: v / combined_total for k, v in combined_scores.items()}

    best_source = max(combined_scores, key=combined_scores.get)
    confidence = min(combined_scores[best_source], 0.99)

    logger.debug("Model Energy Source Scores: %s", model_scores)
    logger.debug("Combined Energy Source Scores: %s", combined_scores)
    logger.debug("Recommended source: %s (confidence: %.2f)", best_source, confidence)
    
    # Clean up key_factors to remove duplicates
    unique_factors = list(dict.fromkeys(key_factors))
    
    return best_source, confidence, unique_factors[:5], combined_scores  # Return top 5 factors and blended scores

