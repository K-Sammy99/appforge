export type City = {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
};

export type Weather = {
  temperature: number;
  windSpeed: number;
};

export async function findCity(name: string): Promise<City | null> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not search for that city.');
  }
  const data = await response.json();
  const first = data.results?.[0];
  if (!first) {
    return null;
  }
  return {
    name: first.name,
    country: first.country ?? '',
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

export async function getWeather(latitude: number, longitude: number): Promise<Weather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not load the weather.');
  }
  const data = await response.json();
  return {
    temperature: data.current.temperature_2m,
    windSpeed: data.current.wind_speed_10m,
  };
}
