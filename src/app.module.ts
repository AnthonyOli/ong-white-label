import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AdoptionsModule } from './adoptions/adoptions.module.js';
import { AnimalsModule } from './animals/animals.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CampaignsModule } from './campaigns/campaigns.module.js';
import { FosterHomesModule } from './foster-homes/foster-homes.module.js';
import { PublicModule } from './public/public.module.js';
import { TenantMiddleware } from './middlewares/tenant.middleware.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SponsorsModule } from './sponsors/sponsors.module.js';
import { TenantModule } from './tenant/tenant.module.js';
import { UsersModule } from './users/users.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'ong-white-label',
    }),
    PrismaModule,
    AuthModule,
    AnimalsModule,
    FosterHomesModule,
    UsersModule,
    AdoptionsModule,
    CampaignsModule,
    PublicModule,
    TenantModule,
    SponsorsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}
