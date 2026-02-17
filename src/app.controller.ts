import { Controller, Get, Header } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  getRoot(): string {
    return `
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <title>Weather API</title>
        </head>
        <body>
          <h1>Weather Backend API is running!</h1>
          <p>Use /weather/current?city=CityName to get current weather.</p>
        </body>
      </html>
    `;
  }
}
