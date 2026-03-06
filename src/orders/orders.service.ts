import { HttpStatus, Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { PrismaService } from 'src/config/prisma.service';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { OrderFilterDTO } from './dto/order-filter.dto';
import { OrderStatus } from 'generated/prisma/enums';
import { Services } from 'src/config/services';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class OrdersService implements OnModuleInit {

  constructor(
    @Inject(Services.NATS_SERVICE) private readonly natsClient: ClientProxy,
    private readonly prisma: PrismaService
  ) { }

  async onModuleInit() {
    try {
      await this.prisma.$connect();
      Logger.debug('Database connected 💽💽💽');

      await this.natsClient.connect();
      Logger.debug('Products service connected 📦📦📦');
    } catch (error) {
      // if is error on db 
      if (error instanceof Error && error.message.includes('P1001')) {
        console.error('Error connecting to the database: Please make sure the database server is running and the connection details are correct.');
      } else {
        Logger.error('Error connecting Products Microsevice')
      }
    }
  }

  async create(createOrderDto: CreateOrderDto) {
    try {
      const productIds = createOrderDto.items.map(item => item.productId);
      const products: any[] = await firstValueFrom(this.natsClient.send({ cmd: 'validate_products' }, productIds))

      const totalAmount = createOrderDto.items.reduce((total, item) => {
        const product = products.find((p) => p.id === item.productId);
        return total + (product.price * item.quantity);
      }, 0);

      const totalItems = createOrderDto.items.reduce((total, item) => total + item.quantity, 0);

      const order = await this.prisma.order.create({
        data: {
          totalAmount,
          totalItems,

          orderItems: {
            createMany: {
              data: createOrderDto.items.map(item => ({
                productId: item.productId,
                quantity: item.quantity,
                price: products.find((p) => p.id === item.productId).price
              }))
            }
          }
        },

        include: { orderItems: { select: { price: true, quantity: true, productId: true } } }
      });

      return order;
    } catch (error) {
      throw new RpcException(error.message);
    }
  }

  async findAll(orderFilterDTO: OrderFilterDTO) {
    const { limit, page, status } = orderFilterDTO;

    const data = await this.prisma.order.findMany({
      take: limit,
      skip: (page - 1) * limit,
      where: { status }
    });

    const totalPages = Math.ceil(await this.prisma.order.count({ where: { status } }) / limit);

    return {
      data,
      meta: {
        page,
        limit,
        count: data.length,
        maxPage: totalPages
      },
    }
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: { orderItems: { select: { price: true, quantity: true, productId: true } } } });
    if (!order) throw new RpcException({ status: HttpStatus.NOT_FOUND, message: `Order with id ${id} not found` });
    return order;
  }

  async changeOrderStatus(id: string, status: OrderStatus) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new RpcException({ status: HttpStatus.NOT_FOUND, message: `Order with id ${id} not found` });
    return this.prisma.order.update({ where: { id }, data: { status } });
  }
}
