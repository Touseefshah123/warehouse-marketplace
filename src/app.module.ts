import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import environmentValidations from './config/environment-validations';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BuyerModule } from './modules/buyerOnboarding/buyer.module';
import { AuthModule } from './modules/auth/auth.module';

import { SellerModule } from './modules/sellerOnboarding/seller.module';
import { ClerkAuthGuard } from './guard/auth';
import { TeamRoleGuard } from './guard';
import { ListingModule } from './modules/listing/listing.module';
import { BookingModule } from './modules/booking/booking.module';
import { RequestIdMiddleware } from './shared/middleware/request-id.middleware';
import { InventoryModule } from './modules/inventory/inventory.module';
import { PaymentModule } from './modules/payment/payment.module';
import { UserModule } from './modules/users/user.module';
import { ShipmentModule } from './modules/shipments/shipment.module';
import { SocketModule } from './modules/sockets/sockets.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig],
      validationSchema: environmentValidations,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const dbUrl = configService.get<string>('database.DATABASE_URL');
        const ssl =
          process.env.DB_SSL === 'false'
            ? false
            : dbUrl?.includes('sslmode=disable')
              ? false
              : true;
        return {
          autoLoadEntities: true,
          type: 'postgres',
          url: dbUrl,
          ssl,
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          // Connection pooling for better performance
          poolSize: 40,
          // Log slow queries for debugging
          maxQueryExecutionTime: 5000,
          logging:
            process.env.NODE_ENV === 'development'
              ? ['error', 'warn', 'schema']
              : ['error'],
          synchronize: false,
          migrations: [__dirname + '/migrations/*.{ts,js}'],
          migrationsRun: false,
        };
      },
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    ScheduleModule.forRoot(),
    BuyerModule,
    AuthModule,
    SellerModule,
    ListingModule,
    BookingModule,
    InventoryModule,
    PaymentModule,
    UserModule,
    ShipmentModule,
    SocketModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ClerkAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: TeamRoleGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
