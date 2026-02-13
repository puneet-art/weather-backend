import { Injectable, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WeatherService {
  constructor(private configService: ConfigService) { }

  async getCurrentWeather(city: string) {
    try {
      const apiKey = this.configService.get<string>('WEATHER_API_KEY');
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`,
      );

      if (!response.ok) {
        throw new BadRequestException('City not found or API error');
      }

      const data = await response.json();

      return {
        city: data.name,
        temperature: data.main.temp,
        description: data.weather[0]?.description,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
      };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to fetch current weather');
    }
  }

  async getForecast(city: string) {
    try {
      const apiKey = this.configService.get<string>('WEATHER_API_KEY');
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`,
      );

      if (!response.ok) {
        throw new BadRequestException('City not found or API error');
      }

      const data = await response.json();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const forecast = data.list.filter((_: any, index: number) => index % 8 === 0).map((item: any) => ({
        date: item.dt_txt,
        temperature: item.main.temp,
        description: item.weather[0]?.description,
      }));

      return {
        city: data.city.name,
        forecast,
      };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to fetch forecast');
    }
  }
}
