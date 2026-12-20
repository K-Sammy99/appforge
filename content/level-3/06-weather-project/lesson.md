---
id: weather-project
title: "Project: Your weather app"
level: 3
order: 6
summary: Finish the weather app with a search box, a list of saved cities on the home screen, and proper credit for the data.
minutes: 35
outcomes:
  - Move to a screen from code with router.push
  - Refresh a screen's data whenever it comes back into view
  - Credit the source of your data, as its licence requires
---

## Your Level 3 project

Your app can show any city's weather and save favourites. To make it useful:

1. People should **search** for any city, not just Accra.
2. The **home screen** should list saved cities, one tap away.
3. The weather data needs **credit**, because its licence requires it.

## Navigating from code

`<Link>` is for things people tap. To change screen from your own code, for example after a search, use `router.push`:

```tsx
import { router } from 'expo-router';

router.push({ pathname: '/city/[name]', params: { name: city } });
```

## Refreshing when a screen comes back

When you save a city and press back, the home screen is already open, so its `useEffect` doesn't run again. **`useFocusEffect`** runs every time a screen comes into view:

```tsx
useFocusEffect(
  useCallback(() => {
    loadFavorites().then(setFavorites);
  }, [])
);
```

(`useCallback` makes sure the same function is used each time, so it doesn't run more than it should.)

## Giving credit

Open-Meteo's data is free under the **CC BY 4.0** licence. You can use it, but you must **credit the source** wherever the data appears, with a link. Respecting licences is part of being a professional developer, and the same applies to images, fonts and code you use.
