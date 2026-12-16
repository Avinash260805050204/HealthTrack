import { Router } from 'express';
import { asyncHandler, validate } from '../middleware/validate.js';
import {
  createSymptomSchema,
  listSymptomsQuerySchema,
  patientIdParamSchema,
  symptomIdParamSchema,
  trendsQuerySchema,
  updateSymptomSchema,
} from '../validators/symptomValidators.js';

export const createSymptomRouter = (controller) => {
  const router = Router();

  router.get(
    '/trends',
    validate(trendsQuerySchema, 'query'),
    asyncHandler(controller.trends)
  );
  router.get(
    '/',
    validate(listSymptomsQuerySchema, 'query'),
    asyncHandler(controller.list)
  );
  router.get(
    '/:id',
    validate(symptomIdParamSchema, 'params'),
    asyncHandler(controller.getById)
  );
  router.post(
    '/',
    validate(createSymptomSchema, 'body'),
    asyncHandler(controller.create)
  );
  router.patch(
    '/:id',
    validate(symptomIdParamSchema, 'params'),
    validate(updateSymptomSchema, 'body'),
    asyncHandler(controller.update)
  );
  router.delete(
    '/:id',
    validate(symptomIdParamSchema, 'params'),
    asyncHandler(controller.remove)
  );

  return router;
};

export const createPatientRouter = (controller) => {
  const router = Router();

  router.get('/', asyncHandler(controller.listPatients));
  router.get(
    '/:patientId/symptoms',
    validate(patientIdParamSchema, 'params'),
    validate(listSymptomsQuerySchema, 'query'),
    asyncHandler(controller.listByPatient)
  );

  return router;
};
