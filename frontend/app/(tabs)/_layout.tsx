import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { BlurView } from 'expo-blur';

export default function TabsLayout() {
    const { theme } = useTheme();

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: theme.primary2,
                tabBarInactiveTintColor: theme.text.secondary,

                tabBarStyle: {
                    backgroundColor: theme.cardFull,
                    borderWidth: 1,
                    borderColor: theme.glassBorder,
                    borderRadius: 99,
                    height: 80,
                    paddingTop: 8,
                    marginLeft: 16,
                    marginRight: 16,
                    marginBottom: 20,
                    paddingHorizontal: 10,
                    position: 'absolute',
                    bottom: 0,
                    elevation: 0,
                    shadowOpacity: 0,
                    borderTopWidth: 0,
                    overflow: 'hidden',
                },

                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                    marginBottom: Platform.OS === 'ios' ? 15 : 5,
                },

                tabBarIconStyle: {
                    marginTop: 5,
                },

                tabBarBackground: () => (
                    <BlurView
                        intensity={20}
                        tint="systemUltraThinMaterial"
                        style={{
                            flex: 1,
                            backgroundColor: theme.cardFull + '20',
                        }}
                    />
                ),

                headerShown: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Здоровье',
                    tabBarIcon: ({ color }) => (
                        <MaterialIcons
                            name="favorite-border"
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="training"
                options={{
                    title: 'Тренировки',
                    tabBarIcon: ({ color }) => (
                        <MaterialIcons
                            name="fitness-center"
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="synapseAi"
                options={{
                    title: 'Synapse AI',
                    tabBarIcon: ({ color }) => (
                        <MaterialIcons
                            name="insights"
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="devices"
                options={{
                    title: 'Питание',
                    tabBarIcon: ({ color }) => (
                        <MaterialIcons
                            name="restaurant"
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Профиль',
                    tabBarIcon: ({ color }) => (
                        <MaterialIcons
                            name="person"
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}
