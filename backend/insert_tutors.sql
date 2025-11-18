-- Insertar tutores para los usuarios tutores existentes
INSERT INTO tutors (id, user_id, bio, specialties, hourly_rate, is_available_now, is_active, is_verified, created_at, updated_at)
VALUES 
  (gen_random_uuid(), '9142ff91-bce8-4c1e-ba96-adb431a115e9', 'Tutor especializado en Matematicas y Fisica', ARRAY['Matematicas', 'Fisica', 'Algebra'], 25.00, true, true, true, NOW(), NOW()),
  (gen_random_uuid(), '49b1d28d-0d62-4594-8ac6-059a03ab5002', 'Profesor de Ingles y Literatura', ARRAY['Ingles', 'Literatura', 'Gramatica'], 20.00, true, true, true, NOW(), NOW());
