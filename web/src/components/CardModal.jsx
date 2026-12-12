import { useState } from 'react'
import { X, RotateCw, ShoppingCart, ShieldCheck } from 'lucide-react'
import { STORE_CONFIG } from '../config/store'

const formatPrice = (price) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: STORE_CONFIG.currency,
  }).format(Number(price || 0))

export default function CardModal({ card, onClose, onAddToCart, inCart }) {
  const [showBack, setShowBack] = useState(false)

  if (!card) return null

  const currentImage =
    showBack && card.back_image_url ? card.back_image_url : card.front_image_url
  const isAvailable = card.status === 'available' && card.stock > 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-3xl gap-6 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Imagen frente / reverso */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex aspect-[3/4] max-h-[55vh] w-full items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            {currentImage ? (
              <img
                src={currentImage}
                alt={card.title}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-sm text-slate-500">Sin imagen</span>
            )}
          </div>

          {card.back_image_url && (
            <button
              onClick={() => setShowBack(!showBack)}
              className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
            >
              <RotateCw className="h-4 w-4" />
              {showBack ? 'Ver frente' : 'Ver reverso'}
            </button>
          )}
        </div>

        {/* Detalles de la carta */}
        <div className="flex flex-col justify-between gap-4 pt-2">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300">
                {card.category}
              </span>
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                {card.condition}
              </span>
              {card.grade && (
                <span className="flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {card.grade}
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold text-white">{card.title}</h2>

            {(card.set_name || card.year) && (
              <p className="text-sm text-slate-400">
                {[card.set_name, card.year].filter(Boolean).join(' · ')}
              </p>
            )}

            <p className="text-3xl font-extrabold text-emerald-400">
              {formatPrice(card.price)}
            </p>

            {card.description && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-300">
                {card.description}
              </div>
            )}
          </div>

          <button
            disabled={!isAvailable || inCart}
            onClick={() => onAddToCart(card)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            <ShoppingCart className="h-5 w-5" />
            {!isAvailable
              ? card.status === 'reserved'
                ? 'Carta apartada'
                : 'Vendida'
              : inCart
                ? 'Ya está en tu carrito'
                : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </div>
  )
}