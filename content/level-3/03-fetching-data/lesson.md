---
id: fetching-data
title: Data from the internet
level: 3
order: 3
summary: Ask a free weather service for live data with fetch, async and await, and show it on the city screen.
minutes: 30
outcomes:
  - Explain what an API is
  - Get data with fetch, async and await
  - Read JSON responses
  - Load data when a screen opens, with useEffect
---

## Why this matters

Most apps show information that lives somewhere else: messages, prices, maps, weather. They get it from an **API**, a web address that answers with data instead of a web page.

Your app will use **Open-Meteo**, a free weather API that needs no account or key for non-commercial use like this course.

## Two questions, two API calls

1. **Where is the city?** The geocoding API turns a name into a location:
   `https://geocoding-api.open-meteo.com/v1/search?name=Accra&count=1`
2. **What's the weather there?** The forecast API takes a latitude and longitude:
   `https://api.open-meteo.com/v1/forecast?latitude=5.56&longitude=-0.20&current=temperature_2m,wind_speed_10m`

Paste either address into your browser and you'll see the raw answer: **JSON**, text that looks just like TypeScript objects.

## fetch, async and await

Asking the internet takes time, so the code has to **wait** for the answer:

```ts
export async function getWeather(latitude: number, longitude: number): Promise<Weather> {
  const response = await fetch(url);   // wait for the answer to arrive
  const data = await response.json();  // wait for it to be read as JSON
  return { temperature: data.current.temperature_2m, windSpeed: data.current.wind_speed_10m };
}
```

- **`async`** marks a function that waits for things.
- **`await`** means "wait here until this is ready". It only works inside `async` functions.
- An async function returns a **`Promise`**: a value that will arrive later.

## Loading when the screen opens: useEffect

```tsx
useEffect(() => {
  // runs after the screen appears, and again whenever `name` changes
}, [name]);
```

The list at the end, `[name]`, says *when* to run it again.
