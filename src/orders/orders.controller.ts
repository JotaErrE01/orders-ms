import { Controller, Inject, OnApplicationBootstrap } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ClientProxy, MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { OrderFilterDTO } from './dto/order-filter.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Services } from 'src/config/services';
import { firstValueFrom } from 'rxjs';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
  ) { }

  @MessagePattern('create_order')
  create(@Payload() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @MessagePattern('find_all_orders')
  findAll(@Payload() orderFilterDTO: OrderFilterDTO) {
    return this.ordersService.findAll(orderFilterDTO);
  }

  @MessagePattern('find_order')
  findOne(@Payload() id: string) {
    return this.ordersService.findOne(id);
  }

  @MessagePattern('change_order_status')
  changeOrderStatus(@Payload() { id, status }: UpdateOrderDto) {
    return this.ordersService.changeOrderStatus(id, status);
  }
}
