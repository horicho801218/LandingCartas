import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { supabase } from '../lib/supabase'

export default function LoginScreen() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            Alert.alert('Faltan datos', 'Escribe tu correo y contraseña de admin.')
            return
        }
        setLoading(true)
        const { error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
        })
        setLoading(false)
        if (error) {
            Alert.alert('Error al entrar', error.message)
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Admin Cartas</Text>
            <Text style={styles.subtitle}>Inicia sesión para gestionar tu inventario</Text>

            <TextInput style={styles.input} placeholder="Correo de administrador"
                plaeholderTextColor="#64748b"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
            />

            <TextInput style={styles.input} placeholder="Contraseña"
                plaeholderTextColor="#64748b"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />

            <TouchableOpacity
                style={styles.button}
                onPress={handleLogin}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#020617" />
                ) : (
                    <Text style={styles.buttonText}>Entraar</Text>
                )}
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#020617',
        justifyContent: 'center',
        padding: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#ffffff',
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 14,
        color: '#94a3b8',
        marginBottom: 28,
    },
    input: {
        backgroundColor: '#0f172a',
        borderWidth: 1,
        borderColor: '#1e293b',
        borderRadius: 12,
        padding: 14,
        color: '#ffffff',
        fontSize: 15,
        marginBottom: 14,
    },
    button: {
        backgroundColor: '#10b981',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 6,
    },
    buttonText: {
        color: '#020617',
        fontWeight: '800',
        fontSize: 16,
    },
})