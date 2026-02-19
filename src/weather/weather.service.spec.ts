import { Test, TestingModule } from '@nestjs/testing';
import { WeatherService } from './weather.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { NotFoundException } from '@nestjs/common';

// Mock ky
const mockKy = {
  get: jest.fn(),
};

jest.mock('ky', () => ({
  __esModule: true,
  default: mockKy,
}));

describe('WeatherService', () => {
  let service: WeatherService;
  let cacheManager: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WeatherService,
        {
          provide: CACHE_MANAGER,
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<WeatherService>(WeatherService);
    cacheManager = module.get(CACHE_MANAGER);

    jest.clearAllMocks();
  });

  it('should return data from cache if available', async () => {
    const mockData = { city: 'Pune', temperature: 30 };
    cacheManager.get.mockResolvedValue(mockData);

    const result = await service.getCurrentWeather('Pune');

    expect(result).toEqual(mockData);
    expect(cacheManager.get).toHaveBeenCalledWith('weather:pune');
  });

  it('should fetch from API if not in cache', async () => {
    cacheManager.get.mockResolvedValue(null);
    mockKy.get.mockReturnValue({
      json: jest.fn().mockResolvedValue({
        name: 'Pune',
        main: { temp: 30, humidity: 40 },
        weather: [{ description: 'clear sky' }],
        wind: { speed: 5 },
      }),
    });

    process.env.WEATHER_API_KEY = 'test_key';

    const result = await service.getCurrentWeather('Pune');

    expect(result.city).toBe('Pune');
    expect(cacheManager.set).toHaveBeenCalled();
  });
});
