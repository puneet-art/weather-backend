/* eslint-disable @typescript-eslint/require-await */
import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('current')
  async getCurrent(@Query('city') city: string) {
    if (!city) {
      throw new BadRequestException('City is required');
    }
    return this.weatherService.getCurrentWeather(city);
  }

  @Get('forecast')
  async getForecast(@Query('city') city: string) {
    if (!city) {
      throw new BadRequestException('City is required');
    }
    return this.weatherService.getForecast(city);
  }
}
