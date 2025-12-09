/**
 * PaymentService - Maneja operaciones de pagos con Stripe
 * Utiliza Stripe Payment Links para pagos seguros
 */
class PaymentService {
    /**
     * Crear un link de pago para una sesión
     */
    async createPaymentLink(sessionId, amount, description = '') {
        try {
            const response = await apiService.post('/payments/create-link', {
                sessionId,
                amount,
                description
            });
            return response.data;
        } catch (error) {
            console.error('Error creating payment link:', error);
            throw error;
        }
    }

    /**
     * Crear un Payment Intent para procesar pago con Stripe Elements
     */
    async createPaymentIntent(sessionId, amount, description = '') {
        try {
            const response = await apiService.post('/payments/create-intent', {
                sessionId,
                amount,
                description
            });
            
            // En desarrollo, simular el éxito del pago automáticamente
            if (response.data && response.data.paymentId) {
                try {
                    await this.simulatePaymentSuccess(response.data.paymentId);
                    console.log('Payment simulated as successful');
                } catch (simError) {
                    console.warn('Could not simulate payment success:', simError);
                }
            }
            
            return response;
        } catch (error) {
            console.error('Error creating payment intent:', error);
            throw error;
        }
    }

    /**
     * Simular éxito del pago (solo desarrollo)
     */
    async simulatePaymentSuccess(paymentId) {
        try {
            const response = await apiService.post(`/payments/${paymentId}/simulate-success`);
            return response;
        } catch (error) {
            console.error('Error simulating payment success:', error);
            throw error;
        }
    }

    /**
     * Actualizar el pago de una sesión
     */
    async updateSessionPayment(sessionId, paymentData) {
        try {
            const response = await apiService.put(`/payments/session/${sessionId}`, paymentData);
            return response;
        } catch (error) {
            console.error('Error updating session payment:', error);
            throw error;
        }
    }

    /**
     * Obtener historial de pagos del estudiante
     */
    async getPaymentHistory(page = 1, limit = 20) {
        try {
            const response = await apiService.get(`/payments?page=${page}&limit=${limit}`);
            return response.data || [];
        } catch (error) {
            console.error('Error fetching payment history:', error);
            throw error;
        }
    }

    /**
     * Obtener ganancias totales del tutor
     */
    async getTutorEarnings() {
        try {
            const response = await apiService.get('/payments/tutor-earnings');
            return response.data || {
                totalEarnings: 0,
                thisMonth: 0,
                pending: 0,
                available: 0,
                completed: 0,
                sessions: 0
            };
        } catch (error) {
            console.error('Error fetching tutor earnings:', error);
            throw error;
        }
    }

    /**
     * Obtener lista de pagos del tutor (lo que ha recibido)
     */
    async getTutorPayments(page = 1, limit = 20) {
        try {
            const response = await apiService.get(`/payments?page=${page}&limit=${limit}`);
            return response.data || [];
        } catch (error) {
            console.error('Error fetching tutor payments:', error);
            throw error;
        }
    }

    /**
     * Obtener estado de un pago específico
     */
    async getPaymentStatus(paymentId) {
        try {
            const response = await apiService.get(`/payments/${paymentId}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching payment status:', error);
            throw error;
        }
    }

    /**
     * Obtener métodos de pago guardados del usuario
     */
    async getSavedPaymentMethods() {
        try {
            const response = await apiService.get('/payments/methods');
            return response.data || [];
        } catch (error) {
            console.error('Error fetching saved payment methods:', error);
            return [];
        }
    }

    /**
     * Descargar/obtener URL del recibo
     */
    async getReceiptUrl(paymentId) {
        try {
            const payment = await this.getPaymentStatus(paymentId);
            return payment.receiptUrl;
        } catch (error) {
            console.error('Error getting receipt:', error);
            throw error;
        }
    }

    /**
     * Obtener sesiones pendientes de pago
     */
    async getPendingPaymentSessions() {
        try {
            const response = await apiService.get('/payments/pending-sessions');
            return response.data || [];
        } catch (error) {
            console.error('Error fetching pending payment sessions:', error);
            throw error;
        }
    }

    /**
     * Redirigir a Stripe Payment Link
     * Esta función redirige al usuario a la página de pago segura de Stripe
     */
    redirectToPaymentLink(paymentLinkUrl) {
        if (!paymentLinkUrl) {
            throw new Error('Invalid payment link URL');
        }
        window.location.href = paymentLinkUrl;
    }

    /**
     * Solicitar retiro de fondos (para tutor)
     */
    async requestWithdrawal(amount, bankAccountId) {
        try {
            const response = await apiService.post('/payments/withdrawal-request', {
                amount,
                bankAccountId
            });
            return response.data;
        } catch (error) {
            console.error('Error requesting withdrawal:', error);
            throw error;
        }
    }

    /**
     * Obtener historial de retiros
     */
    async getWithdrawalHistory(limit = 20, offset = 0) {
        try {
            const response = await apiService.get(`/payments/withdrawals?limit=${limit}&offset=${offset}`);
            return response.data || [];
        } catch (error) {
            console.error('Error fetching withdrawal history:', error);
            throw error;
        }
    }

    /**
     * Guardar información bancaria
     */
    async saveBankAccount(bankData) {
        try {
            const response = await apiService.post('/payments/bank-account', bankData);
            return response.data;
        } catch (error) {
            console.error('Error saving bank account:', error);
            throw error;
        }
    }

    /**
     * Obtener información bancaria guardada
     */
    async getBankAccount() {
        try {
            const response = await apiService.get('/payments/bank-account');
            return response.data || null;
        } catch (error) {
            console.error('Error fetching bank account:', error);
            throw error;
        }
    }

    /**
     * Formatear monto para mostrar
     */
    formatAmount(amount, currency = 'USD') {
        const formatter = new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: currency,
        });
        return formatter.format(amount / 100); // Stripe usa centavos
    }

    /**
     * Obtener icono de estado
     */
    getStatusIcon(status) {
        const icons = {
            'pending': '⏳',
            'processing': '⚙️',
            'completed': '✅',
            'failed': '❌',
            'refunded': '🔄'
        };
        return icons[status] || '❓';
    }

    /**
     * Obtener texto de estado en español
     */
    getStatusText(status) {
        const texts = {
            'pending': 'Pendiente de Pago',
            'processing': 'Procesando',
            'completed': 'Pagado',
            'failed': 'Falló el Pago',
            'refunded': 'Reembolsado'
        };
        return texts[status] || status;
    }

    /**
     * Calcular comisión de Stripe
     */
    calculateStripeFee(amount) {
        // 2.9% + $0.30
        const percentage = amount * 0.029;
        const fixed = 0.30;
        return percentage + fixed;
    }

    /**
     * Calcular monto neto para tutor
     */
    calculateNetAmount(amount) {
        return amount - this.calculateStripeFee(amount);
    }

    /**
     * Eliminar registro de pago
     */
    async deletePayment(paymentId) {
        try {
            const response = await apiService.delete(`/payments/${paymentId}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting payment:', error);
            throw error;
        }
    }
}

// Crear instancia global
const paymentService = new PaymentService();

