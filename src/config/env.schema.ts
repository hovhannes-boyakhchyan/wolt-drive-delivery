import { baseEnvSchema, makeEnvValidator } from '@bringit/config';
import { z } from 'zod';

export const EnvSchema = baseEnvSchema.extend({
  PORT: baseEnvSchema.shape.PORT.default(3000),
  OTEL_SERVICE_NAME: z.string().min(1).default('wolt-delivery-service'),
  KAFKA_TOPIC_ENV: z.string().optional(),

  WOLT_API_BASE_URL: z.url(),
  WOLT_WEBHOOK_SECRET: z.string().min(1),
  WOLT_WEBHOOK_CALLBACK_URL: z.url(),
  WOLT_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
});

export type EnvVars = z.infer<typeof EnvSchema>;

export const validateEnv = makeEnvValidator(EnvSchema);
