import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateStatusRequestSchema = z.object({ isActive: z.boolean() }).strict();

export class UpdateStatusRequestDto extends createZodDto(UpdateStatusRequestSchema) {}
