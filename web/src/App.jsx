import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingCart, Sparkles, PackageOpen } from 'lucide-react'
import { supabase } from './lib/supabase'
import { STORE_CONFIG } from './config/store'
import CardModal from './components/CardModal'
import CartDrawer from './components/CartDrawer'

const CATEGORIES = ['Todas', 'Pokemon', 'NBA', 'NFL', 'Futbol', 'Yu-Gi-Oh', 'Otros']

const formatPrice = (price) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: STORE_CONFIG.currency,
  }).format(Number(price || 0))

export default function App() {
  const [cards, setCards] = useState([])
  const [loadiing, setLoading] = useState(true)
  const [category, setCategory] = useState('Todas')
  const [search, setSearch] = useState('')
  const [hideSold, setHideSold] = useState(false)
  const [selectedCard, setSelectedCard] = useState(null)
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    async function fetchCards() {
      setLoading(true)
      const { data, error } = await supabase.from('cards').select('*').order('created_at', { ascending: false })

      if (!error && data) setCards(data)
        setLoading(false)
    }
    fetchCards()
  }, [])

  const filteredCards = useMemo(() => {
    return cards.filter((card) => {
      if (hideSold && card.status === 'sold') return false
      if (category !== 'Todas' && card.category !== category) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const match =
          card.title?.toLowerCase().includes(q) ||
          card.set_name?.toLowerCase().includes(q) ||
          card.category?.toLowerCase().includes(q)
        if (!match) return false
      }
      return true
    })
  }, [cards, category, search, hideSold])

  const addToCard = (card) => {
    if (cart.some((item) => item.id === card.id)) return
    setCart((prev) => [ ...prev, card])
  }

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-emerald-400 text-slate-950 shadow-lg">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white">
                {STORE_CONFIG.name}
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                {STORE_CONFIG.tagline}
              </p>
            </div>
          </div>

          <button onClick={() => setCartOpen(true)}
          className="relative flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-semibold hover:border-slate-700 hover:bg-slate-800">
            <ShoppingCart className="h-5 w-5 text-emerald-400" />
            <span>Carrito</span>
            {cart.length > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-xs font-bold text-slate-950">
                {cart.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Filtros y Buscador */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por jugador, Pokémon o set..."
                className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none" />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={hideSold} onChange={(e) => setHideSold(e.target.checked)} className="h-4 w-4 rounded accent-emerald-500" />
              Ocultar vendidas
            </label>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${category === cat ? 'bg-indigo-500 text-white shadow' : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'}`} >
                  {cat}
                </button>
            ))}
          </div>
        </div>

        {/* Catálogo */}
        {loadiing ? (
          <p className="py-20 text-center text-slate-400">Cargando cartas...</p>
        ) : filteredCards.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 py-20 text-center">
            <PackageOpen className="mb-3 h-10 w-10 text-slate-600" />
            <p className="font-semibold text-slate-300">No hay cartas para mostrar</p>
            <p className="mt-1 text-sm text-slate-500">
              Pronto subiremos nuevas piezas desde la app de administrador
            </p>
          </div>
        ): (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {filteredCards.map((card) => {
              const isSold = card.status === 'sold'
              const isReserved = card.status === 'reserved'
              return (
                <article key={card.id} onClick={() => setSelectedCard(card)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:-translate-y-1 hover:border-indigo-500/60 hover:shadw-xl hover:shadow-indigo-500/10" >
                    <div className="relative aspect-3/4 w-full overflow-hidden bg-slate-950">
                      {card.front_image_url ? (
                        <img src={card.front_image_url} alt={card.title}
                          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${ isSold ? 'opacity-45 grayscale' : ''}`} />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-600">
                          Sin Foto
                        </div>
                      )}

                      {card.grade && (
                        <span className="absolute left-2 top-2 rounded-md bg-amber-500 px-2 py-0.5 text-xs font-extrabold text-slate-950 shadow">
                          {card.grade}
                        </span>
                      )}

                      {(isSold || isReserved) && (
                        <span className={`absolute right-2 top-2 rounded-md px-2 py-0.5 text-xs font-bold uppercase ${ isSold ? 'bg-rose-600 text-white' : 'bg-amber-400 text-slate-950'}`} >
                          {isSold ? 'Vendida' : 'Apartada'}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5 p-3.5">
                      <p className="text-xs font-medium text-indigo-400">
                        {card.category} · {card.condition}
                      </p>
                      <h3 className="line-clamp-2 text-sm font-bold text-white">
                        {card.title}
                      </h3>
                      <p className="pt-1 text-lg font-extrabold text-emerald-400">
                        {formatPrice(card.price)}
                      </p>
                    </div>
                  </article>
              )
            })}
          </div>
        )}
      </main>

      <CardModal card={selectedCard} onClose={() => setSelectedCard(null)}
        onAddToCart={addToCard}
        inCart={selectedCard ? cart.some((i) => i.id === selectedCard.id) : false} />

        <CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)} onRemove={removeFromCart} />
    </div>
  )
}