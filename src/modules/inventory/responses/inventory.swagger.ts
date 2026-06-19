import { applyDecorators } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiBody,
} from '@nestjs/swagger';
import { BusinessInventoryOverviewResponseDto, InventoryListResponseDto } from './dtos/inventory.response.dto';
import { InventoryDetailResponseDto, InventoryMovementsResponseDto } from './dtos/inventory-detail.response.dto';
import { UpdateInventoryMovementDto } from '../dto/inventory.dto';

export function ApiGetBusinessInventoryOverview() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get business buyer inventory overview',
      description:
        'Returns all bookings for the authenticated business buyer with warehouse, location, storage type, pallets, dates and status. Also returns aggregated pallets grouped by location and storage type for chart rendering.',
    }),
    ApiOkResponse({ type: BusinessInventoryOverviewResponseDto }),
  );
}

export function ApiGetInventory() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get buyer inventory list',
      description:
        'Retrieves paginated inventory records for the authenticated buyer from inventory metadata linked to active bookings.',
    }),
    ApiOkResponse({ type: InventoryListResponseDto }),
  );
}

export function ApiGetInventoryById() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get inventory detail by ID',
      description:
        'Retrieves full inventory details including storage info, batch & compliance, summary, and quick stats for a specific inventory record.',
    }),
    ApiParam({ name: 'id', description: 'Inventory UUID' }),
    ApiOkResponse({ type: InventoryDetailResponseDto }),
    ApiNotFoundResponse({ description: 'Inventory not found' }),
  );
}

export function ApiDownloadInventoryReport() {
  return applyDecorators(
    ApiOperation({
      summary: 'Download inventory history report',
      description:
        'Downloads a CSV file of all inventory movements (inbound/outbound) for a specific booking, including reference, date, type, quantity, status, batch, expiry, and warehouse.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiProduces('text/csv'),
    ApiOkResponse({ schema: { type: 'string', format: 'binary' } }),
    ApiNotFoundResponse({ description: 'Inventory not found' }),
  );
}

export function ApiDownloadSellerInventoryReport() {
  return applyDecorators(
    ApiOperation({
      summary: 'Download seller inventory report',
      description:
        'Downloads a CSV file of all inventory movements for a specific booking belonging to the authenticated seller. Includes movement reference, date, type, quantity, status, batch, expiry, special handling, and warehouse.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiProduces('text/csv'),
    ApiOkResponse({ schema: { type: 'string', format: 'binary' } }),
    ApiNotFoundResponse({ description: 'Inventory not found' }),
  );
}

export function ApiGetInventoryMovements() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get inventory movements by booking ID',
      description:
        'Retrieves all inbound and outbound inventory movements for a specific booking, including reference number, date, type, quantity, and status.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiOkResponse({ type: InventoryMovementsResponseDto }),
    ApiNotFoundResponse({ description: 'Inventory not found' }),
  );
}

export function ApiGetSellerInventory() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller inventory list (paginated)',
      description:
        'Returns paginated inventory items for the authenticated seller along with aggregate stats. Use `page` and `limit` query parameters to navigate.',
    }),
    ApiOkResponse({
      schema: {
        type: 'object',
        properties: {
          stats: { type: 'object', additionalProperties: true },
          items: { type: 'array', items: { type: 'object' } },
          pagination: {
            type: 'object',
            properties: {
              page: { type: 'integer', example: 1 },
              limit: { type: 'integer', example: 10 },
              total: { type: 'integer', example: 150 },
            },
          },
        },
      },
    }),
  );
}

export function ApiGetSellerInventoryMovements() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller inventory movements by booking ID',
      description:
        'Retrieves paginated inbound and outbound inventory movements for a specific booking belonging to the authenticated seller, including reference number, date, type, quantity, and status.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiOkResponse({ type: InventoryMovementsResponseDto }),
    ApiNotFoundResponse({ description: 'Inventory not found' }),
  );
}

export function ApiUpdateInventoryMovement() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update seller inventory movement status',
      description:
        'Allows an authenticated seller to update the handling status of an inventory movement that belongs to a booking on one of their listings.',
    }),
    ApiBody({ type: UpdateInventoryMovementDto }),
    ApiOkResponse({
      schema: {
        type: 'object',
        properties: {
          inventoryId: {
            type: 'string',
            format: 'uuid',
            example: '9e9274c5-46f3-4788-96df-d9fd20d78193',
          },
          updated: { type: 'boolean', example: true },
        },
      },
    }),
    ApiNotFoundResponse({ description: 'Inventory not found' }),
  );
}

export function ApiGetSellerInventoryDetails() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller inventory detail by ID',
      description:
        'Retrieves full inventory details for a specific inventory record belonging to the authenticated seller, including storage info, batch compliance, summary, and quick stats.',
    }),
    ApiParam({ name: 'id', description: 'Inventory UUID' }),
    ApiOkResponse({ type: InventoryDetailResponseDto }),
    ApiNotFoundResponse({ description: 'Inventory not found' }),
  );
}
