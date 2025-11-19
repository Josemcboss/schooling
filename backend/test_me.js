
const axios = require('axios');

async function test() {
  try {
    const email = `test${Date.now()}@example.com`;
    const password = 'Password123!';

    // 1. Register
    console.log(`Registering ${email}...`);
    const registerRes = await axios.post('http://localhost:5000/api/v1/auth/register', {
      email,
      password,
      firstName: 'Test',
      lastName: 'User',
      role: 'student'
    });
    
    const token = registerRes.data.data.token; // Register returns a token
    console.log('Register successful. Token obtained.');

    // 2. Get Me
    console.log('Fetching /students/me...');
    const meRes = await axios.get('http://localhost:5000/api/v1/students/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('Success:', meRes.data);
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

test();
