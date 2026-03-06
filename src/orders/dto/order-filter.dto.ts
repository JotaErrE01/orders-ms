import { IsEnum, IsOptional } from "class-validator";
import { OrderStatus } from "generated/prisma/enums";
import { PaginationDTO } from "src/shared/dtos/pagination.dto";

export class OrderFilterDTO extends PaginationDTO {

  @IsOptional()
  @IsEnum(OrderStatus, { message: `Status must be one of the following: ${Object.values(OrderStatus).join(", ")}` })
  status?: OrderStatus;

}


