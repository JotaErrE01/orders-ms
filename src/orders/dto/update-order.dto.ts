import { PickType } from '@nestjs/mapped-types';
import { CreateOrderDto } from './create-order.dto';
import { IsEnum, IsString, IsUUID } from 'class-validator';
import { OrderStatus } from 'generated/prisma/enums';

export class UpdateOrderDto {
  @IsString()
  id: string;

  @IsEnum(OrderStatus)
  status: OrderStatus;
}
