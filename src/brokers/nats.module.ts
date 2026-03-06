import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import envs from 'src/config/envs';
import { Services } from 'src/config/services';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: Services.NATS_SERVICE,
        transport: Transport.NATS,
        options: {
          servers: envs().NATS_SERVERS,
        }
      }
    ])
  ],
  exports: [ClientsModule],
})
export class NatsModule { }
