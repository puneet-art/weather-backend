import { Injectable, Logger, NotFoundException, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';

type WeatherData = {
  city: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
};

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
  private readonly TTL = 3 * 60 * 60 * 1000; // 3 hours
  private apiCallCount = 0;

  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private prisma: PrismaService,
  ) { }

  private async logAction(city: string, action: string, details?: string) {
    try {
      await this.prisma.weatherLog.create({
        data: {
          city,
          action,
          details,
        },
      });
      this.logger.debug(`[DB LOG] ${action} for ${city}`);
    } catch (error) {
      this.logger.error(`Failed to log action to DB: ${error.message}`);
    }
  }

  async getCurrentWeather(city: string): Promise<WeatherData> {
    const cacheKey = `weather:current:${city.toLowerCase()}`;

    const cachedData = await this.cacheManager.get<WeatherData>(cacheKey);
    if (cachedData) {
      this.logger.log(`[CACHE HIT] Current weather for: ${city}`);
      await this.logAction(city, 'CACHE_USE', 'Returned data from cache');
      return cachedData;
    }

    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) throw new Error('API Key not found');

    try {
      this.apiCallCount++;
      this.logger.log(`[API CALL] Fetching fresh current weather for: ${city} (Total API Calls: ${this.apiCallCount})`);
      await this.logAction(city, 'API_CALL', `Total calls so far: ${this.apiCallCount}`);
      const { default: ky } = await import('ky');
      const data = await ky
        .get('https://api.openweathermap.org/data/2.5/weather', {
          searchParams: { q: city, appid: apiKey, units: 'metric' },
        })
        .json<CurrentWeatherResponse>();

      const weatherData: WeatherData = {
        city: data.name,
        temperature: data.main.temp,
        description: data.weather[0]?.description ?? '',
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
      };

      // Check if previous data exists to log "deletion"
      const oldData = await this.cacheManager.get(cacheKey);
      if (oldData) {
        await this.logAction(city, 'CACHE_DELETE', 'Replacing expired or old cache data');
      }

      await this.cacheManager.set(cacheKey, weatherData, this.TTL);
      this.logger.log(`[CACHE SET] Current weather stored for: ${city}`);
      await this.logAction(city, 'CACHE_ADD', 'Fetched fresh data and added to cache (3h TTL)');

      return weatherData;
    } catch (error: any) {
      if (error.response?.status === 404) throw new NotFoundException(`City ${city} not found`);
      throw error;
    }
  }

  async getForecast(city: string) {
    const cacheKey = `weather:forecast:${city.toLowerCase()}`;

    const cachedData = await this.cacheManager.get(cacheKey);
    if (cachedData) {
      this.logger.log(`[CACHE HIT] Forecast for: ${city}`);
      await this.logAction(city, 'CACHE_USE_FORECAST', 'Returned forecast from cache');
      return cachedData;
    }

    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) throw new Error('API Key not found');

    try {
      this.apiCallCount++;
      this.logger.log(`[API CALL] Fetching fresh forecast for: ${city} (Total API Calls: ${this.apiCallCount})`);
      await this.logAction(city, 'API_CALL', `Total calls so far: ${this.apiCallCount}`);
      const { default: ky } = await import('ky');
      const data = await ky
        .get('https://api.openweathermap.org/data/2.5/forecast', {
          searchParams: { q: city, appid: apiKey, units: 'metric' },
        })
        .json<ForecastResponse>();

      const forecastList = data.list
        .filter((_, index) => index % 8 === 0)
        .map((item) => ({
          date: item.dt_txt,
          temperature: item.main.temp,
          description: item.weather[0]?.description ?? '',
        }));

      const forecastData = {
        city: data.city.name,
        forecast: forecastList,
      };

      const oldData = await this.cacheManager.get(cacheKey);
      if (oldData) {
        await this.logAction(city, 'CACHE_DELETE_FORECAST', 'Replacing old forecast data');
      }

      await this.cacheManager.set(cacheKey, forecastData, this.TTL);
      this.logger.log(`[CACHE SET] Forecast stored for: ${city}`);
      await this.logAction(city, 'CACHE_ADD_FORECAST', 'Fetched fresh forecast and added to cache (3h TTL)');

      return forecastData;
    } catch (error: any) {
      if (error.response?.status === 404) throw new NotFoundException(`Forecast for city ${city} not found`);
      throw error;
    }
  }

  async getLogs() {
    return this.prisma.weatherLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: 50,
    });
  }

  async deleteCache(city: string) {
    const currentKey = `weather:current:${city.toLowerCase()}`;
    const forecastKey = `weather:forecast:${city.toLowerCase()}`;

    await this.cacheManager.del(currentKey);
    await this.cacheManager.del(forecastKey);

    await this.logAction(city, 'MANUAL_DELETE', 'Cache manually cleared by user');
    return { message: `Cache cleared for ${city}` };
  }

  async getCache() {
    const keys = await (this.cacheManager as any).store.keys();
    const cacheMap = {};
    for (const key of keys) {
      cacheMap[key] = await this.cacheManager.get(key);
    }
    return cacheMap;
  }

  getApiCallCount() {
    return { totalApiCalls: this.apiCallCount };
  }
}
