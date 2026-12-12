import { useEffect, useState, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native'
import { supabase } from '../lib/supabase'

const STATUS_LABELS = {
  available: { text: 'Disponible', color: '#10b981' },
  reserved: { text: 'Apartada', color: '#f59e0b' },
  sold: { text: 'Vendida', color: '#f43f5e' },
}

export default function InventoryScreen({ onAddPress }) {
  const [cards, setCards] = useState([])
  const [refreshing, setRefreshing] = useState(false)

  const loadCards = useCallback(async () => {
    setRefreshing(true)
    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) setCards(data)
    setRefreshing(false)
  }, [])

  useEffect(() => {
    loadCards()
  }, [loadCards])

  const changeStatus = async (card, newStatus) => {
    const { error } = await supabase
      .from('cards')
      .update({ status: newStatus, stock: newStatus === 'sold' ? 0 : 1 })
      .eq('id', card.id)

    if (error) {
      Alert.alert('Error', error.message)
      return
    }
    setCards((prev) =>
      prev.map((c) => (c.id === card.id ? { ...c, status: newStatus } : c))
    )
  }

  const deleteCard = (card) => {
    Alert.alert('Eliminar carta', `¿Seguro que quieres borrar "${card.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('cards').delete().eq('id', card.id)
          if (!error) {
            setCards((prev) => prev.filter((c) => c.id !== card.id))
          }
        },
      },
    ])
  }

  const availableCards = cards.filter((c) => c.status === 'available')
  const totalValue = availableCards.reduce((sum, c) => sum + Number(c.price || 0), 0)

  return (
    <View style={styles.container}>
      {/* Barra superior */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Mi Inventario</Text>
          <Text style={styles.headerSub}>
            {availableCards.length} disponibles · ${totalValue.toFixed(2)} MXN
          </Text>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => supabase.auth.signOut()}
        >
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      {/* Botón Nueva Carta */}
      <TouchableOpacity style={styles.addBtn} onPress={onAddPress}>
        <Text style={styles.addBtnText}>+ Subir nueva carta</Text>
      </TouchableOpacity>

      {/* Lista de cartas */}
      <FlatList
        data={cards}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadCards} tintColor="#10b981" />
        }
        contentContainerStyle={{ paddingBottom: 32 }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No hay cartas todavía. Toca "+ Subir nueva carta".</Text>
        }
        renderItem={({ item }) => {
          const badge = STATUS_LABELS[item.status] || STATUS_LABELS.available
          return (
            <View style={styles.card}>
              <View style={styles.cardRow}>
                {item.front_image_url ? (
                  <Image source={{ uri: item.front_image_url }} style={styles.thumb} />
                ) : (
                  <View style={[styles.thumb, styles.thumbPlaceholder]}>
                    <Text style={{ color: '#475569', fontSize: 10 }}>Sin foto</Text>
                  </View>
                )}

                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.cardMeta}>
                    {item.category} · {item.condition}
                    {item.grade ? ` · ${item.grade}` : ''}
                  </Text>
                  <Text style={styles.cardPrice}>${Number(item.price).toFixed(2)}</Text>
                </View>

                <Text style={[styles.statusBadge, { color: badge.color }]}>
                  {badge.text}
                </Text>
              </View>

              {/* Acciones rápidas en 1 toque */}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => changeStatus(item, 'available')}
                >
                  <Text style={styles.actionText}>Disponible</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => changeStatus(item, 'reserved')}
                >
                  <Text style={styles.actionText}>Apartada</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => changeStatus(item, 'sold')}
                >
                  <Text style={[styles.actionText, { color: '#fb7185' }]}>Vendida</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => deleteCard(item)}
                >
                  <Text style={styles.deleteText}>Borrar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', paddingHorizontal: 16, paddingTop: 48 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: { color: '#ffffff', fontSize: 22, fontWeight: '800' },
  headerSub: { color: '#94a3b8', fontSize: 13, marginTop: 2 },
  logoutBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  logoutText: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  addBtn: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  addBtnText: { color: '#020617', fontWeight: '800', fontSize: 15 },
  emptyText: { color: '#64748b', textAlign: 'center', marginTop: 48 },
  card: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  cardRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: { width: 54, height: 72, borderRadius: 8, backgroundColor: '#020617' },
  thumbPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  cardInfo: { flex: 1 },
  cardTitle: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
  cardMeta: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  cardPrice: { color: '#34d399', fontWeight: '800', fontSize: 16, marginTop: 4 },
  statusBadge: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  actions: { flexDirection: 'row', gap: 6, marginTop: 10 },
  actionBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionText: { color: '#e2e8f0', fontSize: 11, fontWeight: '600' },
  deleteBtn: {
    backgroundColor: '#4c0519',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteText: { color: '#fda4af', fontSize: 11, fontWeight: '700' },
})