import { DISPATCH_ERRORS } from '@bringit/contracts';
import {
  ConflictException,
  type HttpException,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { WOLT_ERRORS } from '../../shared/constants';

export interface WoltErrorBody {
  error_code?: string;
  reason?: string;
  details?: string;
  detail?: unknown;
}

interface ErrorDefinition {
  key: string;
  message: string;
}

const OUTSIDE_AREA_CODES = new Set([
  'DROPOFF_OUTSIDE_OF_DELIVERY_AREA',
  'PICKUP_OUTSIDE_DELIVERY_AREA',
]);
const INVALID_ADDRESS_CODES = new Set(['INVALID_DROPOFF_ADDRESS', 'INVALID_PICKUP_ADDRESS']);
const CLOSED_NOW_CODES = new Set([
  'DELIVERY_AREA_CLOSED',
  'DELIVERY_AREA_CLOSED_TEMPORARILY',
  'VENUE_CLOSED',
  'DELIVERY_NOT_ENABLED_FOR_DELIVERY_AREA',
]);

export const parseWoltErrorBody = (err: HttpException): WoltErrorBody => {
  const response = err.getResponse();
  return typeof response === 'object' ? response : {};
};

export const describeWoltError = ({
  error_code,
  reason,
  details,
  detail,
}: WoltErrorBody): string => {
  if (error_code)
    return [error_code, details?.length ? details : reason].filter(Boolean).join(': ');
  if (Array.isArray(detail)) {
    return detail
      .map((item: { loc?: unknown[]; msg?: string }) =>
        [item.loc?.join('.'), item.msg].filter(Boolean).join(': '),
      )
      .join('; ');
  }
  return typeof detail === 'string' ? detail : '';
};

const withDetails = (error: ErrorDefinition, details?: string): ErrorDefinition =>
  details ? { ...error, message: `${error.message}: ${details}` } : error;

const isSlotRejection = (details?: string): boolean =>
  /requested delivery time/i.test(details ?? '');

export const toWoltException = (status: number, body: WoltErrorBody): HttpException => {
  const code = body.error_code ?? '';

  if (status === 401 || status === 403) return new UnauthorizedException(WOLT_ERRORS.AUTH_FAILED);
  if (status === 429) return new ServiceUnavailableException(WOLT_ERRORS.RATE_LIMITED);
  if (status >= 500) return new ServiceUnavailableException(WOLT_ERRORS.UNAVAILABLE);

  if (code === 'SHIPMENT_PROMISE_NOT_FOUND') {
    return new ConflictException(DISPATCH_ERRORS.PROVIDER_QUOTE_EXPIRED);
  }
  if (code === 'ORDER_NOT_FOUND') return new NotFoundException(WOLT_ERRORS.DELIVERY_NOT_FOUND);
  if (code === 'DUPLICATE_ORDER') {
    return new ConflictException(DISPATCH_ERRORS.PROVIDER_DUPLICATE_DELIVERY);
  }
  if (OUTSIDE_AREA_CODES.has(code)) {
    return new UnprocessableEntityException(DISPATCH_ERRORS.PROVIDER_OUTSIDE_DELIVERY_AREA);
  }
  if (INVALID_ADDRESS_CODES.has(code)) {
    return new UnprocessableEntityException(
      withDetails(DISPATCH_ERRORS.PROVIDER_INVALID_ADDRESS, body.details),
    );
  }
  if (code === 'INVALID_SCHEDULED_DROPOFF_TIME') {
    return new UnprocessableEntityException(
      withDetails(DISPATCH_ERRORS.PROVIDER_SLOT_UNAVAILABLE, body.details),
    );
  }
  if (code === 'REQUEST_OUTSIDE_DELIVERY_HOURS') {
    return new UnprocessableEntityException(
      isSlotRejection(body.details)
        ? DISPATCH_ERRORS.PROVIDER_SLOT_OUTSIDE_HOURS
        : DISPATCH_ERRORS.PROVIDER_CLOSED_NOW,
    );
  }
  if (CLOSED_NOW_CODES.has(code)) {
    return new UnprocessableEntityException(DISPATCH_ERRORS.PROVIDER_CLOSED_NOW);
  }

  if (status === 404) return new NotFoundException(WOLT_ERRORS.RESOURCE_NOT_FOUND);
  if (status === 409) return new ConflictException(WOLT_ERRORS.REQUEST_REJECTED);
  return new UnprocessableEntityException(
    withDetails(WOLT_ERRORS.REQUEST_REJECTED, describeWoltError(body)),
  );
};
