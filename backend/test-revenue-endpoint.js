const axios = require('axios');

(async () => {
  try {
    // Necesitas el token de admin
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'; // Reemplazar con token real
    
    const response = await axios.get('http://localhost:5000/api/admin/reports/revenue?startDate=2025-11-08&endDate=2025-12-08', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('Respuesta del endpoint:');
    console.log(JSON.stringify(response.data, null, 2));
    
  } catch(e) {
    console.error('Error:', e.response?.data || e.message);
  }
  process.exit(0);
})();
