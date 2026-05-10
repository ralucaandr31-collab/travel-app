'use client'
import { useSession, signIn, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'

export default function Home() {
  const { data: session, status } = useSession()
  const [destination, setDestination] = useState('')
  const [result, setResult] = useState(null)
  const [saved, setSaved] = useState([])
  const [loading, setLoading] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (session) fetchSaved()
  }, [session])

  async function fetchSaved() {
    try {
      const res = await fetch('/api/moodboards')
      const text = await res.text()
      const data = JSON.parse(text)
      if (Array.isArray(data)) setSaved(data)
    } catch (e) {
      console.log('fetchSaved error:', e)
    }
  }

  async function generate() {
    if (!destination.trim()) return
    setLoading(true)
    setResult(null)
    setError('')
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination })
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Eroare la generare')
      } else {
        setResult(data)
      }
    } catch (e) {
      setError('Eroare la generare. Verifică conexiunea la internet.')
    }
    setLoading(false)
  }

  async function save() {
    await fetch('/api/moodboards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result)
    })
    setSaveMsg('Salvat cu succes!')
    setTimeout(() => setSaveMsg(''), 3000)
    fetchSaved()
  }

  if (status === 'loading') return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400">Se încarcă...</p>
    </div>
  )

  if (!session) return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-2">✈️ Travel Mood Board</h1>
        <p className="text-gray-500">Descoperă destinații și salvează-ți visele de călătorie</p>
      </div>
      <button
        onClick={() => signIn('google')}
        className="bg-black text-white px-8 py-3 rounded-2xl text-lg hover:bg-gray-800 transition"
      >
        Conectare cu Google
      </button>
    </main>
  )

  return (
    <main className="max-w-5xl mx-auto px-6 py-8">

      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-2xl font-bold">✈️ Travel Mood Board</h1>
        <div className="flex items-center gap-3">
          <img src={session.user.image} alt="" className="w-8 h-8 rounded-full" />
          <span className="text-sm text-gray-500 hidden sm:block">{session.user.email}</span>
          <button
            onClick={() => signOut()}
            className="text-sm border border-gray-200 px-3 py-1 rounded-lg hover:bg-gray-100 transition"
          >
            Ieșire
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-10">
        <input
          value={destination}
          onChange={e => setDestination(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && generate()}
          placeholder="Unde vrei să mergi? Ex: Tokyo, Paris, Bali..."
          className="flex-1 border border-gray-200 rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-black text-base"
        />
        <button
          onClick={generate}
          disabled={loading}
          className="bg-black text-white px-6 py-3 rounded-2xl hover:bg-gray-800 disabled:opacity-40 transition whitespace-nowrap"
        >
          {loading ? 'Generez...' : 'Generează ✨'}
        </button>
      </div>

      {/* Eroare */}
      {error && (
        <div className="border border-red-300 bg-red-50 rounded-2xl p-4 mb-10 text-red-700">
          ⚠️ {error}
        </div>
      )}

      {/* Rezultat generat */}
      {result && (
        <div className="border rounded-3xl p-6 mb-8 bg-white">
          <h2 className="text-2xl font-bold mb-2">{result.destination}</h2>
          <p className="text-gray-600 italic mb-6">{result.description}</p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-blue-50 rounded-2xl p-4">
              <p className="text-sm text-gray-500 mb-1">Temperatură</p>
              <p className="text-3xl font-bold">{result.weather.temperature}°C</p>
              <p className="text-gray-600 mt-1">{result.weather.description}</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-4">
              <p className="text-sm text-gray-500 mb-1">Detalii vreme</p>
              <p className="text-gray-700">💨 Vânt: {result.weather.windspeed} km/h</p>
              <p className="text-gray-700">💧 Umiditate: {result.weather.humidity}%</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
            {result.photos.map((url, i) => (
              <img key={i} src={url} className="rounded-2xl w-full h-36 object-cover" />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button onClick={save} className="bg-black text-white px-5 py-2 rounded-xl hover:bg-gray-800">
              Salvează ★
            </button>
            {saveMsg && <span className="text-green-600 text-sm">{saveMsg}</span>}
          </div>
        </div>
      )}

      {/* Salvate */}
      {saved.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Salvate</h2>
          <div className="grid grid-cols-2 gap-4">
            {saved.map(mb => (
              <div key={mb._id} className="border rounded-2xl p-4 relative">
                <button
                  onClick={async () => {
                    await fetch(`/api/moodboards/${mb._id}`, { method: 'DELETE' })
                    fetchSaved()
                  }}
                  className="absolute top-3 right-3 text-gray-400 hover:text-red-500 text-lg"
                  title="Șterge"
                >
                  ✕
                </button>
                <h3 className="font-bold pr-6">{mb.destination}</h3>
                <p className="text-sm text-gray-400 italic mb-2">{mb.description}</p>
                <p className="text-sm text-gray-500">{mb.weather?.temperature}°C — {mb.weather?.description}</p>
                {mb.photos?.[0] && (
                  <img src={mb.photos[0]} className="rounded-xl w-full h-28 object-cover mt-2" />
                )}
                <button
                  onClick={() => setSelected(mb)}
                  className="mt-3 text-sm bg-black text-white px-4 py-1.5 rounded-xl hover:bg-gray-800"
                >
                  Vezi detalii →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal detalii */}
      {selected && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold">{selected.destination}</h2>
              <button
                onClick={() => setSelected(null)}
                className="text-gray-400 hover:text-black text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            <p className="text-gray-600 italic mb-6">{selected.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 rounded-2xl p-4">
                <p className="text-sm text-gray-500 mb-1">Temperatură</p>
                <p className="text-3xl font-bold">{selected.weather?.temperature}°C</p>
                <p className="text-gray-600 mt-1">{selected.weather?.description}</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-sm text-gray-500 mb-1">Detalii vreme</p>
                <p className="text-gray-700">💨 Vânt: {selected.weather?.windspeed} km/h</p>
                <p className="text-gray-700">💧 Umiditate: {selected.weather?.humidity}%</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {selected.photos?.map((url, i) => (
                <img key={i} src={url} className="rounded-2xl w-full h-36 object-cover" />
              ))}
            </div>
          </div>
        </div>
      )}

    </main>
  )
}