/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable, InternalServerErrorException, Inject, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { Weather } from './weather.entity';

@Injectable()
export class WeatherService {
  private readonly CACHE_TTL = 900; // 15 minutes

  constructor(
    @InjectRepository(Weather)
    private weatherRepository: Repository<Weather>,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
    private configService: ConfigService,
  ) { }

  async getCurrentWeather(city: string) {
    const cacheKey = `weather:${city.toLowerCase()}:current`;

    // 1. Check Redis
    const cachedData = await this.redis.get(cacheKey);
    if (cachedData) {
      return JSON.parse(cachedData);
    }

    // 2. Check Database
    const dbData = await this.weatherRepository.findOne({
      where: { city: city.toLowerCase(), type: 'current' },
    });

    if (dbData) {
      // Check if data is fresh enough (e.g., within 15 mins)
      const now = new Date();
      const diff = (now.getTime() - dbData.updatedAt.getTime()) / 1000;
      if (diff < this.CACHE_TTL) {
        // Re-populate Redis
        await this.redis.set(cacheKey, JSON.stringify(dbData.data), 'EX', this.CACHE_TTL - Math.floor(diff));
        return dbData.data;
      }
    }

    // 3. Fetch from API
    try {
      const apiKey = this.configService.get<string>('WEATHER_API_KEY');
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`,
      );

      if (!response.ok) {
        throw new BadRequestException('City not found or API error');
      }

      const rawData = await response.json();
      const result = {
        city: rawData.name,
        temperature: rawData.main.temp,
        description: rawData.weather[0]?.description,
        humidity: rawData.main.humidity,
        windSpeed: rawData.wind.speed,
      };

      // 4. Store in DB and Redis
      // Update or Insert DB
      if (dbData) {
        dbData.data = result;
        dbData.updatedAt = new Date();
        await this.weatherRepository.save(dbData);
      } else {
        const newEntry = this.weatherRepository.create({
          city: city.toLowerCase(),
          type: 'current',
          data: result,
        });
        await this.weatherRepository.save(newEntry);
      }

      await this.redis.set(cacheKey, JSON.stringify(result), 'EX', this.CACHE_TTL);

      return result;
    } catch (error) {
      // Fallback: If API fails, maybe return stale DB data?
      // Assessment says "if data not found... fetch". It doesn't specify failure behavior.
      if (dbData) {
        return dbData.data; // Return stale data if API fails
      }
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to fetch current weather');
    }
  }

  async getForecast(city: string) {
    const cacheKey = `weather:${city.toLowerCase()}:forecast`;

    // 1. Check Redis
    const cachedData = await this.redis.get(cacheKey);
    if (cachedData) {
      return JSON.parse(cachedData);
    }

    // 2. Check Database
    const dbData = await this.weatherRepository.findOne({
      where: { city: city.toLowerCase(), type: 'forecast' },
    });

    if (dbData) {
      const now = new Date();
      const diff = (now.getTime() - dbData.updatedAt.getTime()) / 1000;
      if (diff < this.CACHE_TTL) {
        await this.redis.set(cacheKey, JSON.stringify(dbData.data), 'EX', this.CACHE_TTL - Math.floor(diff));
        return dbData.data;
      }
    }

    // 3. Fetch from API
    try {
      const apiKey = this.configService.get<string>('WEATHER_API_KEY');
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`,
      );

      if (!response.ok) {
        throw new BadRequestException('City not found or API error');
      }

      const rawData = await response.json();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const forecast = rawData.list.filter((_: any, index: number) => index % 8 === 0).map((item: any) => ({
        date: item.dt_txt,
        temperature: item.main.temp,
        description: item.weather[0]?.description,
      }));

      const result = {
        city: rawData.city.name,
        forecast,
      };

      // 4. Store in DB and Redis
      if (dbData) {
        dbData.data = result;
        dbData.updatedAt = new Date();
        await this.weatherRepository.save(dbData);
      } else {
        const newEntry = this.weatherRepository.create({
          city: city.toLowerCase(),
          type: 'forecast',
          data: result,
        });
        await this.weatherRepository.save(newEntry);
      }

      await this.redis.set(cacheKey, JSON.stringify(result), 'EX', this.CACHE_TTL);

      return result;
    } catch (error) {
      if (dbData) {
        return dbData.data;
      }
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to fetch forecast');
    }
  }
}
