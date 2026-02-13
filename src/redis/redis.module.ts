import { Module, Global } from '@nestjs/common';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: () => {
        return {
          get: () => null,
          set: () => 'OK',
          on: () => undefined,
          quit: () => 'OK',
          status: 'ready',
        };
      },
    },
  ],
  exports: ['REDIS_CLIENT'],
})
export class RedisModule {}
