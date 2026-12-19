from backend.services.geocoding import search_location

cities = [
    "New Delhi, India",
    "Amritsar, Punjab, India",
    "Chandigarh, India",
    "Lucknow, Uttar Pradesh, India",
    "Varanasi, Uttar Pradesh, India"
]

print("FROSTROUTE GEOCODING TEST")
print("=" * 60)

for city in cities:

    print(f"\nSearching: {city}")

    results = search_location(city)

    if not results:
        print("No results found")
        continue

    result = results[0]

    print("Location:", result["display_name"])
    print("Latitude:", result["latitude"])
    print("Longitude:", result["longitude"])
    print("Candidates:", len(results))

print("\nMap data: OpenStreetMap contributors")
print("GEOCODING TEST COMPLETED")
