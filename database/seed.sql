-- HealthTrack Sample Data (30-Day Patient Symptom History)
-- Uses unique relative timestamps from NOW() so the 30-day trend dashboard always displays a full 30-day window.

INSERT INTO symptoms (patient_id, description, severity, recorded_at)
SELECT v.patient_id, v.description, v.severity, NOW() - v.age::interval
FROM (
    VALUES
        ('patient-001', 'Mild tension headache behind the eyes after afternoon screen work', 3, '29 days 4 hours'),
        ('patient-001', 'Slight morning stiffness in lower back, eased after light stretching', 3, '28 days 10 hours'),
        ('patient-001', 'Dry cough and mild throat irritation upon waking', 4, '27 days 8 hours'),
        ('patient-001', 'Low-grade fatigue and sluggishness in the late afternoon', 4, '26 days 3 hours'),
        ('patient-001', 'Mild seasonal nasal congestion and sneezing', 2, '25 days 11 hours'),
        ('patient-001', 'Dull ache in right knee after climbing stairs', 4, '24 days 6 hours'),
        ('patient-001', 'Mild stomach bloating and nausea after lunch', 3, '23 days 5 hours'),
        ('patient-001', 'Occasional throbbing temple headache lasting about two hours', 5, '22 days 7 hours'),
        ('patient-001', 'Neck tightness and soreness radiating toward left shoulder', 4, '21 days 9 hours'),
        ('patient-001', 'Mild shortness of breath during brisk uphill walk', 5, '20 days 4 hours'),
        ('patient-001', 'Dry itchy skin patch on left forearm', 2, '19 days 12 hours'),
        ('patient-001', 'Persistent dry cough interrupting sleep briefly', 5, '18 days 2 hours'),
        ('patient-001', 'Sudden severe migraine with light sensitivity and visual aura', 9, '16 days 6 hours'),
        ('patient-001', 'Residual mild head pressure and tiredness following migraine', 4, '15 days 11 hours'),
        ('patient-001', 'Acid reflux and burning sensation in upper abdomen after dinner', 4, '14 days 3 hours'),
        ('patient-001', 'Lower back muscle spasm when bending forward', 6, '13 days 8 hours'),
        ('patient-001', 'Mild dizziness when standing up quickly in the morning', 4, '12 days 14 hours'),
        ('patient-001', 'Wheezing and chest tightness after exposure to cold air', 6, '11 days 5 hours'),
        ('patient-001', 'Restless sleep with mild generalized body aches', 3, '10 days 10 hours'),
        ('patient-001', 'Sharp wrist soreness after prolonged typing session', 4, '9 days 4 hours'),
        ('patient-001', 'Moderate sinus pressure and clogged ears', 5, '8 days 9 hours'),
        ('patient-001', 'Abdominal cramping and loss of appetite through the evening', 5, '7 days 3 hours'),
        ('patient-001', 'Rapid heartbeat and brief palpitations while resting at desk', 8, '5 days 7 hours'),
        ('patient-001', 'Mild fatigue and headache, resolved with hydration and rest', 3, '4 days 11 hours'),
        ('patient-001', 'Minor ankle stiffness during morning walk', 2, '3 days 13 hours'),
        ('patient-001', 'Scratchy throat and mild unproductive cough', 3, '2 days 9 hours'),
        ('patient-001', 'Moderate tension headache and eye strain before bedtime', 5, '1 day 4 hours'),
        ('patient-001', 'Mild morning joint stiffness in fingers, improved within 20 minutes', 3, '10 hours'),
        ('patient-002', 'Mild seasonal allergies and itchy eyes', 2, '12 days 6 hours'),
        ('patient-002', 'Moderate lower back ache after long drive', 5, '6 days 9 hours'),
        ('patient-002', 'Mild indigestion after late evening meal', 3, '2 days 15 hours'),
        ('patient-002', 'Tension headache during afternoon work', 4, '1 day 8 hours'),
        ('patient-002', 'Light fatigue in the morning', 3, '6 hours')
) AS v(patient_id, description, severity, age)
WHERE NOT EXISTS (SELECT 1 FROM symptoms LIMIT 1);
