import { Injectable } from '@nestjs/common';
type CurrentWeatherResponse = {
  name: string;
  main: { temp: number; humidity: number };
  weather: { description: string }[];
  wind: { speed: number };
};
type ForecastResponse = {
  city: { name: string };
  list: Array<{
    dt_txt: string;
    main: { temp: number };
    weather: { description: string }[];
  }>;
};

@Injectable()
export class WeatherService {
  private mockCurrent(city: string) {
    return {
      city,
      temperature: 25,
      description: 'clear sky',
      humidity: 40,
      windSpeed: 2,
    };
  }

  private mockForecast(city: string) {
    const forecast = Array.from({ length: 5 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return {
        date: d.toISOString(),
        temperature: 24 + i,
        description: i % 2 === 0 ? 'clear sky' : 'clouds',
      };
    });
    return { city, forecast };
  }

  async getCurrentWeather(city: string) {
    try {
      const apiKey = process.env.WEATHER_API_KEY;
      if (!apiKey) {
        return this.mockCurrent(city);
      }

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`,
      );

      if (!response.ok) {
        return this.mockCurrent(city);
      }

      const data = (await response.json()) as CurrentWeatherResponse;

      return {
        city: data.name,
        temperature: data.main.temp,
        description: data.weather[0]?.description ?? '',
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
      };
    } catch {
      return this.mockCurrent(city);
    }
  }

  async getForecast(city: string) {
    try {
      const apiKey = process.env.WEATHER_API_KEY;
      if (!apiKey) {
        return this.mockForecast(city);
      }

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`,
      );

      if (!response.ok) {
        return this.mockForecast(city);
      }

      const data = (await response.json()) as ForecastResponse;

      const forecast = data.list
        .filter((_, index) => index % 8 === 0)
        .map((item) => ({
          date: item.dt_txt,
          temperature: item.main.temp,
          description: item.weather[0]?.description ?? '',
        }));

      return {
        city: data.city.name,
        forecast,
      };
    } catch {
      return this.mockForecast(city);
    }
  }
}
