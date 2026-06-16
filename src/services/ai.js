const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export const generateTripSummary = async (tripDetails) => {
  try {
    const prompt = `You are an AI logistics assistant. Generate a professional 1-sentence customer update for the following trip details:
    Status: ${tripDetails.status}
    Origin: ${tripDetails.origin}
    Destination: ${tripDetails.destination}
    Please be concise.`;
    
    return await callOpenRouter(prompt);
  } catch (error) {
    console.error("Error generating trip summary:", error);
    return "Status update unavailable at this time.";
  }
};

export const computeDelayText = async (currentEta, trafficConditions) => {
  try {
    const prompt = `Based on a current ETA of ${currentEta} and traffic conditions: ${trafficConditions}, write a short text message notifying the customer of a potential predictive delay. Limit to 1 sentence.`;
    
    return await callOpenRouter(prompt);
  } catch (error) {
    console.error("Error computing delay text:", error);
    return "Your delivery may experience a slight delay due to current conditions.";
  }
};

const callOpenRouter = async (prompt) => {
   const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }]
      })
   });
   const data = await response.json();
   if (data.choices && data.choices[0] && data.choices[0].message) {
      return data.choices[0].message.content;
   }
   throw new Error("Invalid response from OpenRouter");
};
