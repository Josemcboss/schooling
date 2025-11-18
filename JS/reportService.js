/**
 * Report Service
 * Maneja operaciones relacionadas con reportes y estadísticas (Admin)
 */
class ReportService {
  /**
   * Obtener reporte general del sistema
   */
  async getSystemReport() {
    try {
      const response = await apiService.get('/reports/system');
      return response.data;
    } catch (error) {
      console.error('Error fetching system report:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de usuarios
   */
  async getUserStats() {
    try {
      const response = await apiService.get('/reports/users');
      return response.data;
    } catch (error) {
      console.error('Error fetching user stats:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de pagos
   */
  async getPaymentStats(filters = {}) {
    try {
      const params = new URLSearchParams(filters).toString();
      const response = await apiService.get(`/payments/stats?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching payment stats:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de sesiones
   */
  async getSessionStats(filters = {}) {
    try {
      const params = new URLSearchParams(filters).toString();
      const response = await apiService.get(`/sessions/stats?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching session stats:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de asignaciones
   */
  async getAssignmentStats() {
    try {
      const response = await apiService.get('/assignments/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching assignment stats:', error);
      throw error;
    }
  }

  /**
   * Obtener top tutores
   */
  async getTopTutors(limit = 10) {
    try {
      const response = await apiService.get(`/reports/top-tutors?limit=${limit}`);
      return response.data || [];
    } catch (error) {
      console.error('Error fetching top tutors:', error);
      throw error;
    }
  }

  /**
   * Obtener usuarios activos
   */
  async getActiveUsers(period = '7d') {
    try {
      const response = await apiService.get(`/reports/active-users?period=${period}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching active users:', error);
      throw error;
    }
  }

  /**
   * Obtener ingresos por período
   */
  async getRevenue(startDate, endDate) {
    try {
      const response = await apiService.get(
        `/reports/revenue?start=${startDate}&end=${endDate}`
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching revenue:', error);
      throw error;
    }
  }

  /**
   * Generar gráfico de barras
   */
  renderBarChart(canvasId, data, labels, title) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;

    new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: title,
          data: data,
          backgroundColor: 'rgba(54, 162, 235, 0.5)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  /**
   * Generar gráfico de línea
   */
  renderLineChart(canvasId, data, labels, title) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;

    new Chart(canvas, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: title,
          data: data,
          borderColor: 'rgba(75, 192, 192, 1)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  /**
   * Generar gráfico circular
   */
  renderPieChart(canvasId, data, labels, title) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;

    new Chart(canvas, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          label: title,
          data: data,
          backgroundColor: [
            'rgba(255, 99, 132, 0.5)',
            'rgba(54, 162, 235, 0.5)',
            'rgba(255, 206, 86, 0.5)',
            'rgba(75, 192, 192, 0.5)',
            'rgba(153, 102, 255, 0.5)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  /**
   * Formatear número como moneda
   */
  formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  /**
   * Formatear número con separadores
   */
  formatNumber(number) {
    return new Intl.NumberFormat('en-US').format(number);
  }

  /**
   * Calcular porcentaje de cambio
   */
  calculatePercentageChange(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }

  /**
   * Renderizar tarjeta de estadística
   */
  renderStatCard(title, value, icon, change = null) {
    let changeHtml = '';
    if (change !== null) {
      const isPositive = change >= 0;
      const changeClass = isPositive ? 'text-success' : 'text-danger';
      const changeIcon = isPositive ? 'trending_up' : 'trending_down';
      changeHtml = `
        <span class="${changeClass}">
          <i class="material-icons">${changeIcon}</i>
          ${Math.abs(change).toFixed(1)}%
        </span>
      `;
    }

    return `
      <div class="stat-card">
        <div class="stat-icon">
          <i class="material-icons">${icon}</i>
        </div>
        <div class="stat-content">
          <h3>${value}</h3>
          <p>${title}</p>
          ${changeHtml}
        </div>
      </div>
    `;
  }

  /**
   * Exportar reporte a CSV
   */
  exportToCSV(data, filename) {
    if (!data || data.length === 0) {
      showError('No hay datos para exportar');
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          // Escapar comillas y agregar comillas si hay comas
          return typeof value === 'string' && value.includes(',') 
            ? `"${value.replace(/"/g, '""')}"` 
            : value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    link.click();
  }

  /**
   * Exportar reporte a PDF (requiere jsPDF library)
   */
  exportToPDF(reportData, filename) {
    if (!window.jsPDF) {
      showError('Librería jsPDF no cargada');
      return;
    }

    const doc = new jsPDF();
    
    // Título
    doc.setFontSize(20);
    doc.text(reportData.title || 'Reporte', 20, 20);
    
    // Fecha
    doc.setFontSize(10);
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, 20, 30);
    
    // Contenido
    let yPos = 40;
    doc.setFontSize(12);
    
    if (reportData.content) {
      doc.text(reportData.content, 20, yPos);
    }
    
    // Guardar
    doc.save(`${filename}.pdf`);
  }

  /**
   * Obtener rango de fechas predefinido
   */
  getDateRange(period) {
    const now = new Date();
    let startDate = new Date();

    switch (period) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    return {
      start: startDate.toISOString().split('T')[0],
      end: now.toISOString().split('T')[0]
    };
  }
}

// Crear instancia global
const reportService = new ReportService();
