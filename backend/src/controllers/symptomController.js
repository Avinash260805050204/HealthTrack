export const createSymptomController = ({ symptomService }) => ({
  async listPatients(_req, res) {
    const patients = await symptomService.listPatients();
    res.json({ patients });
  },

  async list(req, res) {
    const data = await symptomService.listSymptoms(req.validatedQuery);
    res.json(data);
  },

  async listByPatient(req, res) {
    const { patientId } = req.validatedParams;
    const data = await symptomService.listSymptoms({
      ...req.validatedQuery,
      patientId,
    });
    res.json({
      patientId,
      ...data,
    });
  },

  async getById(req, res) {
    const symptom = await symptomService.getSymptomById(req.validatedParams.id);
    res.json(symptom);
  },

  async create(req, res) {
    const created = await symptomService.createSymptom(req.validatedBody);
    res.status(201).json({
      message: 'Symptom entry logged successfully.',
      ...created,
    });
  },

  async update(req, res) {
    const updated = await symptomService.updateSymptom(
      req.validatedParams.id,
      req.validatedBody
    );
    res.json({
      message: 'Symptom entry updated successfully.',
      ...updated,
    });
  },

  async remove(req, res) {
    const result = await symptomService.deleteSymptom(req.validatedParams.id);
    res.json({
      message: 'Symptom entry deleted.',
      ...result,
    });
  },

  async trends(req, res) {
    const trends = await symptomService.getSeverityTrends(req.validatedQuery);
    res.json(trends);
  },
});
