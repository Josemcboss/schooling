SELECT s.id, s.user_id, u.email FROM students s JOIN users u ON s.user_id = u.id WHERE u.role = 'student' LIMIT 5;
