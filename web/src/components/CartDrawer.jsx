import { X, Trash2, MessageCircle } from 'lucide-react'
import { STORE_CONFIG } from '../config/store'

const formatPrice = (price) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: STORE_CONFIG.currency,
  }).format(Number(price || 0))

export default function CartDrawer({ open, items, onClose, onRemove }) {
  if (!open) return null

  const total = items.reduce((sum, item) => sum + Number(item.price || 0), 0)

  const handleWhatsAppOrder = () => {
    const lines = items.map(
      (c, idx) =>
        `${idx + 1}. ${c.title} (${c.condition}${c.grade ? ` · ${c.grade}` : ''}) - ${formatPrice(c.price)}`
    )
    const message = [
      `Hola! Me interesan estas cartas de ${STORE_CONFIG.name}:`,
      '',
      ...lines,
      '',
      `Total: ${formatPrice(total)}`,
    ].join('\n')

    const url = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="text-xl font-bold">Tu carrito ({items.length})</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto py-4">
          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              Aún no agregas cartas a tu carrito.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3"
              >
                <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                  {item.front_image_url && (
                    <img
                      src={item.front_image_url}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-slate-400">
                    {item.category} · {item.condition}
                  </p>
                  <p className="text-sm font-bold text-emerald-400">
                    {formatPrice(item.price)}
                  </p>
                </div>
                <button
                  onClick={() => onRemove(item.id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-4 border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-emerald-400">{formatPrice(total)}</span>
            </div>
            <button
              onClick={handleWhatsAppOrder}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <MessageCircle className="h-5 w-5" />
              Pedir por WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  )
}