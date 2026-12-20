---
id: screens-and-links
title: Screens and links
level: 3
order: 2
summary: Add an About screen and a city screen that works for any city, and link to them from home.
minutes: 25
outcomes:
  - Add a screen by adding a file
  - Link between screens with Link
  - Make one screen work for many cities with a [name] route
  - Read the city name with useLocalSearchParams
---

## Why this matters

Your weather app needs a screen for each city, but you can't make a file for every city in the world. Expo Router lets **one file** handle any city.

## Links

```tsx
import { Link } from 'expo-router';

<Link href="/about">About this app</Link>
```

Tapping it opens the About screen, and the header gets a back arrow automatically.

## One screen, any city: [name]

A file whose name is in **square brackets** matches anything in that part of the address:

```
src/app/city/[name].tsx   →   /city/Accra, /city/Tokyo, /city/Lima …
```

Inside the screen, read which city it was:

```tsx
const { name } = useLocalSearchParams<{ name: string }>();
```

To link to it, give the route and the value separately. Expo Router builds the address for you, safely, even for names with spaces:

```tsx
<Link href={{ pathname: '/city/[name]', params: { name: 'Accra' } }}>Try: Accra</Link>
```

## Setting the title from inside a screen

A screen can set its own header title, for example to the city's name:

```tsx
<Stack.Screen options={{ title: name }} />
```
