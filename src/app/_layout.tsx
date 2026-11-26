// src/app/_layout.tsx - navegação por abas
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useCriancasStore } from '../../store/useCriancasStore';

export default function TabLayout() {
  const carregar = useCriancasStore((s) => s.carregar);

  // Carrega as crianças salvas no AsyncStorage assim que o app abre
  useEffect(() => {
    carregar();
  }, [carregar]);

  return (
    <>
      <StatusBar style="light" />
      <Tabs
        backBehavior="history"
        screenOptions={{
          tabBarActiveTintColor: '#0891b2',
          tabBarInactiveTintColor: '#94a3b8',
          tabBarStyle: {
            backgroundColor: '#1a1a2e', borderTopColor: '#334155',
          },
          headerStyle: { backgroundColor: '#1a1a2e' },
          headerTintColor: '#e2e8f0',
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Crianças',
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'people' : 'people-outline'}
                size={size} color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="calendario"
          options={{
            title: 'Calendário',
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'calendar' : 'calendar-outline'}
                size={size} color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="agenda"
          options={{
            title: 'Agenda',
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'today' : 'today-outline'}
                size={size} color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="sobre"
          options={{
            title: 'Sobre',
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'information-circle' : 'information-circle-outline'}
                size={size} color={color}
              />
            ),
          }}
        />
        {/* Tela de detalhe: fica fora da barra de abas e sem cabeçalho */}
        <Tabs.Screen
          name="vacina/[id]"
          options={{ tabBarItemStyle: { display: 'none' }, headerShown: false }}
        />
      </Tabs>
    </>
  );
}
