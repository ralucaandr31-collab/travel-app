import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

export async function POST(req) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
    }

    const { destination } = await req.json()

    // 1. Geocoding
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=ro`
    )
    const geoData = await geoRes.json()

    if (!geoData.results || geoData.results.length === 0) {
      return NextResponse.json({ error: 'Destinație negăsită. Încearcă în engleză.' }, { status: 404 })
    }

    const { latitude, longitude, name, country } = geoData.results[0]

    // 2. Vremea
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weathercode,windspeed_10m,relative_humidity_2m&timezone=auto`
    )
    const weatherData = await weatherRes.json()
    const current = weatherData.current

    const weatherDescriptions = {
      0: 'Cer senin ☀️', 1: 'Predominant senin 🌤️', 2: 'Parțial noros ⛅',
      3: 'Noros ☁️', 45: 'Ceață 🌫️', 48: 'Ceață cu chiciură 🌫️',
      51: 'Burniță ușoară 🌦️', 61: 'Ploaie ușoară 🌧️', 63: 'Ploaie moderată 🌧️',
      65: 'Ploaie abundentă 🌧️', 71: 'Ninsoare ușoară ❄️', 80: 'Averse 🌦️',
      95: 'Furtună ⛈️'
    }

    const weather = {
      temperature: Math.round(current.temperature_2m),
      description: weatherDescriptions[current.weathercode] || 'Variabil 🌤️',
      windspeed: Math.round(current.windspeed_10m),
      humidity: current.relative_humidity_2m
    }

   // 3. Wikipedia - in romana
let description = ''
try {
  // Incercam direct pagina in romana
  const summaryRes = await fetch(
    `https://ro.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`
  )
  if (summaryRes.ok) {
    const summaryData = await summaryRes.json()
    if (summaryData.type === 'standard' && summaryData.extract) {
      description = summaryData.extract.split('. ').slice(0, 3).join('. ') + '.'
    }
  }

  // Daca nu a mers, incercam cu ce a scris userul
  if (!description) {
    const summaryRes2 = await fetch(
      `https://ro.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(destination)}`
    )
    if (summaryRes2.ok) {
      const summaryData2 = await summaryRes2.json()
      if (summaryData2.extract) {
        description = summaryData2.extract.split('. ').slice(0, 3).join('. ') + '.'
      }
    }
  }
} catch (e) {
  console.log('Wikipedia error:', e.message)
}

if (!description || description === '.') {
  description = `${name} este o destinație turistică populară din ${country}.`
}

    // 4. Unsplash
    const unsplashRes = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(destination)}&per_page=6&orientation=landscape`,
      { headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` } }
    )
    const unsplashData = await unsplashRes.json()
    const photos = unsplashData.results?.map(p => p.urls.regular) || []

    return NextResponse.json({
      destination: `${name}, ${country}`,
      description,
      weather,
      photos
    })

  } catch (error) {
    console.error('Eroare:', error.message)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}