import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GlassView } from '@/src/components/common/GlassView';
import Background from '@/src/components/feature/Background';

import { useTheme } from '@/src/themes/Context';
import { BluetoothStatusCard } from '@/src/components/devices/BluetoothStatusCard';
import { ConnectedDeviceCard } from '@/src/components/devices/ConnectedDeviceCard';
import { AvailableDeviceCard } from '@/src/components/devices/AvailableDeviceCard';
import { createTextStyles } from '@/src/constants/TextStyles';

export default function DevicesScreen() {

  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);
  const [isBluetoothEnabled, setIsBluetoothEnabled] = useState(true);

  const [connectedDevices, setConnectedDevices] = useState([
    {
      id: '1',
      name: 'Synapse Watch Pro',
      type: 'Смарт-часы',
      battery: 85,
      lastSeen: '5 мин назад',
      isActive: true,
    },
    {
      id: '2',
      name: 'iPhone 13',
      type: 'Смартфон',
      battery: 67,
      lastSeen: '2 мин назад',
      isActive: true,
    },
  ]);

  const [availableDevices, setAvailableDevices] = useState([
    {
      id: '3',
      name: 'Synapse Band',
      type: 'Фитнес-браслет',
    },
    {
      id: '4',
      name: 'Smart Scale Pro',
      type: 'Умные весы',
    },
  ]);

  // Обработчик отключения устройства
  const handleDisconnect = (deviceId: string) => {
    console.log('Отключаем устройство:', deviceId);

    // Находим устройство для отключения
    const deviceToDisconnect = connectedDevices.find(device => device.id === deviceId);

    if (deviceToDisconnect) {
      // Удаляем из подключенных
      setConnectedDevices(prev => prev.filter(device => device.id !== deviceId));

      // Добавляем в доступные
      setAvailableDevices(prev => [
        ...prev,
        {
          id: deviceToDisconnect.id,
          name: deviceToDisconnect.name,
          type: deviceToDisconnect.type,
        }
      ]);
    }
  };

  // Обработчик подключения устройства
  const handleConnect = (deviceId: string) => {

    const deviceToConnect = availableDevices.find(device => device.id === deviceId);

    if (deviceToConnect) {
      // Удаляем из доступных
      setAvailableDevices(prev => prev.filter(device => device.id !== deviceId));

      // Добавляем в подключенные
      setConnectedDevices(prev => [
        ...prev,
        {
          id: deviceToConnect.id,
          name: deviceToConnect.name,
          type: deviceToConnect.type,
          battery: Math.floor(Math.random() * 100) + 1, // Рандомная батарея
          lastSeen: 'только что',
          isActive: true,
        }
      ]);
    }
  };

  // Переключение Bluetooth
  const toggleBluetooth = () => {
    setIsBluetoothEnabled(!isBluetoothEnabled);
  };

  return (
    <Background withTabs={true}>
      {/* Заголовок */}
      <View style={styles.header}>
        <Text style={FONTS.title}>Устройства</Text>
        <Text style={FONTS.text}>Управляйте подключениями</Text>
      </View>

      {/* Карточка Bluetooth */}
      <BluetoothStatusCard
        isEnabled={isBluetoothEnabled}
        connectedCount={connectedDevices.length}
        onToggle={toggleBluetooth}
      />

      {/* Если Bluetooth выключен */}
      {!isBluetoothEnabled && (
        <GlassView variant='card' style={styles.disabledMessage}>
          <Text style={styles.disabledTitle}>Bluetooth выключен</Text>
          <Text style={styles.disabledText}>
            Включите Bluetooth для управления устройствами
          </Text>
        </GlassView>
      )}

      {/* Если Bluetooth включен */}
      {isBluetoothEnabled && (
        <>
          {/* Блок подключенных устройств */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Подключенные устройства</Text>

            {connectedDevices.length === 0 ? (
              <GlassView variant='card' style={styles.emptyCard}>
                <Text style={styles.emptyText}>Нет подключенных устройств</Text>
              </GlassView>
            ) : (
              <View style={styles.devicesList}>
                {connectedDevices.map(device => (
                  <ConnectedDeviceCard
                    key={device.id}
                    onDisconnect={handleDisconnect}
                    {...device}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Блок доступных устройств */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Доступные устройства</Text>
            </View>

            {availableDevices.length === 0 ? (
              <GlassView variant='card' style={styles.emptyCard}>
                <Text style={styles.emptyText}>Нет доступных устройств</Text>
              </GlassView>
            ) : (
              <View style={styles.devicesList}>
                {availableDevices.map(device => (
                  <AvailableDeviceCard
                    key={device.id}
                    id={device.id}
                    name={device.name}
                    type={device.type}
                    onConnect={handleConnect}
                  />
                ))}
              </View>
            )}
          </View>
        </>
      )}
    </Background>
  );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: theme.text.primary,
    fontSize: 18,
    fontFamily: 'Raleway-SemiBold',
    marginBottom: 12,
  },
  devicesList: {
    // Стили для списка устройств
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.inputBackground,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchText: {
    color: theme.text.muted,
    fontSize: 14,
    fontFamily: 'Raleway',
    marginLeft: 8,
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: theme.text.muted,
    fontSize: 16,
    fontFamily: 'Raleway',
  },
  disabledMessage: {
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  disabledTitle: {
    color: theme.text.primary,
    fontSize: 18,
    fontFamily: 'Raleway-SemiBold',
    marginBottom: 8,
  },
  disabledText: {
    color: theme.text.muted,
    fontSize: 14,
    fontFamily: 'Raleway',
    textAlign: 'center',
  },
});