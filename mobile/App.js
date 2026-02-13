/* eslint-disable react-native/no-inline-styles */
import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, SafeAreaView } from 'react-native';
import axios from 'axios';

// Change this based on your device/emulator
// 10.0.2.2 for Android Emulator, localhost for iOS simulator
const API_URL = 'http://10.0.2.2:3000';

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchWeather = async () => {
    if (!city.trim()) {
      Alert.alert('Error', 'Please enter a city name');
      return;
    }

    setLoading(true);
    setWeather(null);
    setForecast(null);

    try {
      // Parallel requests
      const [weatherRes, forecastRes] = await Promise.all([
        axios.get(`${API_URL}/weather/current?city=${city}`),
        axios.get(`${API_URL}/weather/forecast?city=${city}`)
      ]);

      setWeather(weatherRes.data);
      setForecast(forecastRes.data);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch weather data. Please check the city name or server connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.content}>
        <Text style={styles.title}>Weather App</Text>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter city name"
            value={city}
            onChangeText={setCity}
            returnKeyType="search"
            onSubmitEditing={fetchWeather}
          />
          <TouchableOpacity style={styles.button} onPress={fetchWeather}>
            <Text style={styles.buttonText}>Search</Text>
          </TouchableOpacity>
        </View>

        {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

        <ScrollView style={styles.resultsContainer} showsVerticalScrollIndicator={false}>
          {weather && (
            <View style={styles.weatherCard}>
              <Text style={styles.cityName}>{weather.city}</Text>
              <Text style={styles.temperature}>{Math.round(weather.temperature)}°C</Text>
              <Text style={styles.description}>{weather.description}</Text>
              <View style={styles.detailsRow}>
                <Text style={styles.detailText}>Humidity: {weather.humidity}%</Text>
                <Text style={styles.detailText}>Wind: {weather.windSpeed} m/s</Text>
              </View>
            </View>
          )}

          {forecast && (
            <View style={styles.forecastSection}>
              <Text style={styles.sectionTitle}>5-Day Forecast</Text>
              {forecast.forecast.map((item, index) => (
                <View key={index} style={styles.forecastItem}>
                  <Text style={styles.forecastDate}>{new Date(item.date).toLocaleDateString()}</Text>
                  <Text style={styles.forecastTemp}>{Math.round(item.temperature)}°C</Text>
                  <Text style={styles.forecastDesc}>{item.description}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 50, // For safer area on android potentially
  },
  content: {
    padding: 20,
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
  },
  button: {
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderRadius: 8,
    height: 50,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loader: {
    marginTop: 20,
  },
  resultsContainer: {
    flex: 1,
  },
  weatherCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cityName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 5,
  },
  description: {
    fontSize: 18,
    color: '#666',
    textTransform: 'capitalize',
    marginBottom: 15,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 15,
  },
  detailText: {
    fontSize: 14,
    color: '#555',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  forecastSection: {
    marginBottom: 20,
  },
  forecastItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  forecastDate: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  forecastTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    width: 60,
    textAlign: 'center',
  },
  forecastDesc: {
    fontSize: 14,
    color: '#666',
    flex: 1,
    textAlign: 'right',
    textTransform: 'capitalize',
  },
});
