import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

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
  private readonly logger = new Logger(WeatherService.name);

  constructor(private prisma: PrismaService) { }

  async getCurrentWeather(city: string) {
    // Check database first
    const existingWeather = await this.prisma.weather.findFirst({
      where: {
        city: {
          equals: city,
          mode: 'insensitive',
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (existingWeather) {
      this.logger.log(`Found cached weather data for ${city}`);
      return {
        city: existingWeather.city,
        temperature: existingWeather.temperature,
        description: existingWeather.description,
        humidity: existingWeather.humidity,
        windSpeed: existingWeather.windSpeed,
      };
    }

    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) {
      throw new Error('API Key not found');
    }

    try {
      const { default: ky } = await import('ky');
      const data = await ky
        .get('https://api.openweathermap.org/data/2.5/weather', {
          searchParams: {
            q: city,
            appid: apiKey,
            units: 'metric',
          },
        })
        .json<CurrentWeatherResponse>();

      const weatherData = {
        city: data.name,
        temperature: data.main.temp,
        description: data.weather[0]?.description ?? '',
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
      };

      // Save to database
      await this.prisma.weather.create({
        data: weatherData,
      });
      this.logger.log(`Weather data saved for ${city}`);

      return weatherData;
    } catch (error: any) {
      if (error.response?.status === 404) {
        this.logger.warn(`City ${city} not found`);
        throw new NotFoundException(`City ${city} not found`);
      }
      this.logger.error(`Failed to retrieve weather data for ${city}: ${error.message}`);
      throw error;
    }
  }

  async getForecast(city: string) {
    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) {
      throw new Error('API Key not found');
    }

    try {
      const { default: ky } = await import('ky');
      const data = await ky
        .get('https://api.openweathermap.org/data/2.5/forecast', {
          searchParams: {
            q: city,
            appid: apiKey,
            units: 'metric',
          },
        })
        .json<ForecastResponse>();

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
    } catch (error: any) {
      if (error.response?.status === 404) {
        this.logger.warn(`Forecast for city ${city} not found`);
        throw new NotFoundException(`Forecast for city ${city} not found`);
      }
      this.logger.error(`Failed to retrieve forecast for ${city}: ${error.message}`);
      throw error;
    }
  }
}
