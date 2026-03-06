import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { PrismaService } from 'src/config/prisma.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Services } from 'src/config/services';
import envs from 'src/config/envs';
import { NatsModule } from 'src/brokers/nats.module';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, PrismaService],

  imports: [
    NatsModule
  ],

})
export class OrdersModule { }
