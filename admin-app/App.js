import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { supabase } from './lib/supabase'
import LoginScreen from './screens/LoginScreen'
import InvetoryScreen from './screens/InventoryScreen'
import AddCardScreen from './screens/AddCardScreen'

export default function App() {
  const [session, setSession] = useState(null)
  const [screen, setScreen] = useState('inventory')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  return (
    <>
      <StatusBar barStyle ="light-content" backgroundColor="#020617" />
      {!session ? (
        <LoginScreen />
      ) : screen === 'add' ? (
        <AddCardScreen
          onBack={() => setScreen('inventory')}
          onSaved={() => setScreen('inentory')}
        />
      ) : (
        <InvetoryScreen onAddPress={() => setScreen('add')} />
      )}
    </>
  )
}