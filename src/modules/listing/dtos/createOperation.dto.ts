import {
  IsInt,
  IsString,
  IsOptional,
  IsNotEmpty,
  Min,
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

function RequiresTransportType(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'requiresTransportType',
      target: object.constructor,
      propertyName,
      options: {
        message: `${propertyName} cannot be set without transportType`,
        ...validationOptions,
      },
      validator: {
        validate(_value: unknown, args: ValidationArguments) {
          const obj = args.object as Record<string, unknown>;
          return !(args.value !== undefined && !obj.transportType);
        },
      },
    });
  };
}

export class CreateOperationPricingDto {
  @ApiPropertyOptional({ example: 25 })
  @IsOptional()
  @IsInt()
  @Min(0)
  inboundHandlingFee?: number;

  @ApiPropertyOptional({ example: 25 })
  @IsOptional()
  @IsInt()
  @Min(0)
  outboundHandlingFee?: number;

  @ApiPropertyOptional({ example: 'Truck' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  transportType?: string;

  @ApiPropertyOptional({ example: 'Riyadh Region' })
  @IsOptional()
  @RequiresTransportType()
  @IsString()
  transportCoverageArea?: string;

  @ApiPropertyOptional({ example: 50 })
  @IsOptional()
  @RequiresTransportType()
  @IsInt()
  @Min(0)
  transportPricing?: number;

  @ApiPropertyOptional({ example: 200 })
  @IsOptional()
  @RequiresTransportType()
  @IsInt()
  @Min(0)
  transportFee?: number;
}
