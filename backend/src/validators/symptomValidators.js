import { z } from 'zod';

const isoDateOrTimestamp = z
  .string()
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Timestamp must be a valid ISO-8601 date/time string.',
  })
  .transform((val) => new Date(val).toISOString());

const patientIdField = z
  .string({ required_error: 'Patient ID is required.' })
  .trim()
  .min(1, 'Patient ID cannot be empty.')
  .max(64, 'Patient ID must not exceed 64 characters.');

export const symptomIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Symptom ID must be a positive integer.'),
});

export const patientIdParamSchema = z.object({
  patientId: patientIdField,
});

export const createSymptomSchema = z.object({
  patient_id: patientIdField,
  description: z
    .string({ required_error: 'Symptom description is required.' })
    .trim()
    .min(1, 'Symptom description cannot be empty.')
    .max(1000, 'Description must not exceed 1000 characters.'),
  severity: z.coerce
    .number({ required_error: 'Severity score is required.' })
    .int('Severity must be a whole integer between 1 and 10.')
    .min(1, 'Severity must be between 1 and 10.')
    .max(10, 'Severity must be between 1 and 10.'),
  recorded_at: isoDateOrTimestamp.optional(),
});

export const updateSymptomSchema = z
  .object({
    patient_id: patientIdField.optional(),
    description: z
      .string()
      .trim()
      .min(1, 'Symptom description cannot be empty.')
      .max(1000, 'Description must not exceed 1000 characters.')
      .optional(),
    severity: z.coerce
      .number()
      .int('Severity must be a whole integer between 1 and 10.')
      .min(1, 'Severity must be between 1 and 10.')
      .max(10, 'Severity must be between 1 and 10.')
      .optional(),
    recorded_at: isoDateOrTimestamp.optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one field (patient_id, description, severity, or recorded_at) must be provided.',
  });

export const listSymptomsQuerySchema = z.object({
  patientId: z.string().trim().min(1).max(64).optional(),
  sortBy: z.enum(['recorded_at', 'severity', 'created_at']).default('recorded_at'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  minSeverity: z.coerce.number().int().min(1).max(10).optional(),
  maxSeverity: z.coerce.number().int().min(1).max(10).optional(),
  search: z.string().trim().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});

export const trendsQuerySchema = z.object({
  patientId: z.string().trim().min(1).max(64).optional(),
  days: z.coerce.number().int().min(7).max(90).default(30),
});
