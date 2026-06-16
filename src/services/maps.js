export const fetchOptimizedRoute = async (origin, destination) => {
  const apiKey = import.meta.env.VITE_NEXTBILLION_API_KEY;
  
  if (!apiKey || apiKey === 'your_nextbillion_api_key') {
    console.warn("NextBillion API Key missing or default. Returning mock coordinates.");
    return [
      { lat: origin.lat, lng: origin.lng },
      { lat: origin.lat + (destination.lat - origin.lat) * 0.3, lng: origin.lng + (destination.lng - origin.lng) * 0.3 },
      { lat: origin.lat + (destination.lat - origin.lat) * 0.6, lng: origin.lng + (destination.lng - origin.lng) * 0.6 },
      { lat: destination.lat, lng: destination.lng }
    ];
  }

  try {
    // This is a placeholder structure for the actual NextBillion API call
    // Replace with exact endpoint when full API reference is available
    const url = `https://api.nextbillion.io/directions/json?origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&key=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.routes && data.routes.length > 0) {
      // Decode polyline or extract points here depending on API response format
      // Returning mock for safety if structure differs
      return [origin, destination];
    }
    return [origin, destination];
  } catch (error) {
    console.error("Error fetching optimized route from NextBillion:", error);
    return [origin, destination];
  }
};
