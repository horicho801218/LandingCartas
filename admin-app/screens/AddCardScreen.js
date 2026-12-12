import { useState } from 'react'
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { supabase } from '../lib/supabase'

const CATEGORIES = ['Pokemon', 'NBA', 'NFL', 'Futbol', 'Yu-Gi-Oh', 'Otros']
const CONDITIONS = ['Mint', 'Near Mint', 'Lightly Played', 'Played', 'Graded']

export default function AddCardScreen({ onBack, onSaved }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Pokemon')
  const [setName, setSetName] = useState('')
  const [year, setYear] = useState('')
  const [condition, setCondition] = useState('Near Mint')
  const [grade, setGrade] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [frontPhoto, setFrontPhoto] = useState(null)
  const [backPhoto, setBackPhoto] = useState(null)
  const [saving, setSaving] = useState(false)

  const pickImage = async (side, useCamera) => {
    if (useCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permiso requerido', 'Necesitamos permiso para usar la cámara.')
        return
      }
    }

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 })

    if (!result.canceled && result.assets?.[0]) {
      if (side === 'front') setFrontPhoto(result.assets[0])
      else setBackPhoto(result.assets[0])
    }
  }

  const uploadPhoto = async (asset, prefix) => {
    const ext = asset.uri.split('.').pop()?.toLowerCase() || 'jpg'
    const filePath = `${prefix}-${Date.now()}.${ext}`
    const response = await fetch(asset.uri)
    const arrayBuffer = await response.arrayBuffer()

    const { error } = await supabase.storage
      .from('card-images')
      .upload(filePath, arrayBuffer, {
        contentType: asset.mimeType || 'image/jpeg',
        upsert: false,
      })

    if (error) throw error

    const { data } = supabase.storage.from('card-images').getPublicUrl(filePath)
    return data.publicUrl
  }

  const handleSave = async () => {
    if (!title.trim() || !price.trim()) {
      Alert.alert('Faltan datos', 'El nombre de la carta y el precio son obligatorios.')
      return
    }

    const parsedPrice = Number(price.replace(',', '.'))
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      Alert.alert('Precio inválido', 'Escribe un precio numérico válido.')
      return
    }

    try {
      setSaving(true)
      const frontUrl = frontPhoto ? await uploadPhoto(frontPhoto, 'front') : null
      const backUrl = backPhoto ? await uploadPhoto(backPhoto, 'back') : null

      const { error } = await supabase.from('cards').insert({
        title: title.trim(),
        category,
        set_name: setName.trim() || null,
        year: year.trim() ? Number(year.trim()) : null,
        condition,
        grade: grade.trim() || null,
        price: parsedPrice,
        stock: 1,
        status: 'available',
        description: description.trim() || null,
        front_image_url: frontUrl,
        back_image_url: backUrl,
      })

      if (error) throw error

      Alert.alert('¡Carta publicada!', 'Ya está visible en tu tienda web.')
      onSaved()
    } catch (err) {
      Alert.alert('Error al guardar', err.message || 'Intenta de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 48 }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nueva Carta</Text>
      </View>

      {/* Fotos Frente y Reverso */}
      <Text style={styles.label}>Fotos de la carta</Text>
      <View style={styles.photoRow}>
        {[
          { side: 'front', title: 'Frente', photo: frontPhoto },
          { side: 'back', title: 'Reverso', photo: backPhoto },
        ].map((item) => (
          <View key={item.side} style={styles.photoBox}>
            {item.photo ? (
              <Image source={{ uri: item.photo.uri }} style={styles.preview} />
            ) : (
              <View style={styles.previewEmpty}>
                <Text style={styles.previewText}>{item.title}</Text>
              </View>
            )}
            <View style={styles.photoBtns}>
              <TouchableOpacity
                style={styles.smallBtn}
                onPress={() => pickImage(item.side, true)}
              >
                <Text style={styles.smallBtnText}>Cámara</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.smallBtn}
                onPress={() => pickImage(item.side, false)}
              >
                <Text style={styles.smallBtnText}>Galería</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.label}>Nombre de la carta *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: Charizard ex SIR #199"
        placeholderTextColor="#64748b"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Categoría</Text>
      <View style={styles.chipRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => setCategory(cat)}
            style={[styles.chip, category === cat && styles.chipActive]}
          >
            <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Condición</Text>
      <View style={styles.chipRow}>
        {CONDITIONS.map((cond) => (
          <TouchableOpacity
            key={cond}
            onPress={() => setCondition(cond)}
            style={[styles.chip, condition === cond && styles.chipActive]}
          >
            <Text style={[styles.chipText, condition === cond && styles.chipTextActive]}>
              {cond}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.twoCols}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Precio (MXN) *</Text>
          <TextInput
            style={styles.input}
            placeholder="850"
            placeholderTextColor="#64748b"
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Año</Text>
          <TextInput
            style={styles.input}
            placeholder="2023"
            placeholderTextColor="#64748b"
            keyboardType="numeric"
            value={year}
            onChangeText={setYear}
          />
        </View>
      </View>

      <Text style={styles.label}>Set / Edición (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: Scarlet & Violet 151 / Topps Chrome"
        placeholderTextColor="#64748b"
        value={setName}
        onChangeText={setSetName}
      />

      <Text style={styles.label}>Calificación Graded (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: PSA 10, BGS 9.5, CGC 9"
        placeholderTextColor="#64748b"
        value={grade}
        onChangeText={setGrade}
      />

      <Text style={styles.label}>Notas / Detalles (opcional)</Text>
      <TextInput
        style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
        placeholder="Esquinas limpias, holo sin rayones..."
        placeholderTextColor="#64748b"
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity
        style={styles.saveBtn}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#020617" />
        ) : (
          <Text style={styles.saveBtnText}>Publicar carta</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', paddingHorizontal: 16, paddingTop: 48 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  backBtn: { backgroundColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  backText: { color: '#e2e8f0', fontWeight: '600' },
  headerTitle: { color: '#ffffff', fontSize: 20, fontWeight: '800' },
  label: { color: '#cbd5e1', fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    color: '#ffffff',
    fontSize: 15,
  },
  photoRow: { flexDirection: 'row', gap: 12 },
  photoBox: { flex: 1, backgroundColor: '#0f172a', borderRadius: 12, padding: 8, borderWidth: 1, borderColor: '#1e293b' },
  preview: { width: '100%', aspectRatio: 3 / 4, borderRadius: 8 },
  previewEmpty: { width: '100%', aspectRatio: 3 / 4, borderRadius: 8, backgroundColor: '#020617', justifyContent: 'center', alignItems: 'center' },
  previewText: { color: '#64748b', fontWeight: '600' },
  photoBtns: { flexDirection: 'row', gap: 6, marginTop: 8 },
  smallBtn: { flex: 1, backgroundColor: '#1e293b', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  smallBtnText: { color: '#e2e8f0', fontSize: 12, fontWeight: '600' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  chipActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  chipText: { color: '#94a3b8', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#ffffff' },
  twoCols: { flexDirection: 'row', gap: 12 },
  saveBtn: { backgroundColor: '#10b981', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  saveBtnText: { color: '#020617', fontWeight: '800', fontSize: 16 },
})