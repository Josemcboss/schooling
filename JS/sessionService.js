/**
 * SessionService - Maneja operaciones relacionadas con sesiones de tutoría
 */
class SessionService {
    /**
     * Obtener todas las sesiones del estudiante
     */
    async getStudentSessions() {
        try {
            const response = await apiService.get('/sessions/student');
            return response.data || [];
        } catch (error) {
            console.error('Error fetching student sessions:', error);
            throw error;
        }
    }

    /**
     * Obtener todas las sesiones del tutor
     */
    async getTutorSessions() {
        try {
            const response = await apiService.get('/sessions/tutor');
            console.log('getTutorSessions raw response:', response);
            console.log('getTutorSessions response.data:', response.data);
            
            // Asegurarse de que devolvemos un array
            let sessions = response.data || [];
            if (!Array.isArray(sessions)) {
                console.warn('Sessions is not an array:', typeof sessions, sessions);
                sessions = [];
            }
            
            console.log('getTutorSessions final sessions:', sessions);
            return sessions;
        } catch (error) {
            console.error('Error fetching tutor sessions:', error);
            throw error;
        }
    }

    /**
     * Obtener sesión por ID
     */
    async getSessionById(sessionId) {
        try {
            const response = await apiService.get(`/sessions/${sessionId}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching session:', error);
            throw error;
        }
    }

    /**
     * Crear nueva sesión
     */
    async createSession(sessionData) {
        try {
            const response = await apiService.post('/sessions', sessionData);
            return response.data;
        } catch (error) {
            console.error('Error creating session:', error);
            throw error;
        }
    }

    /**
     * Actualizar sesión
     */
    async updateSession(sessionId, sessionData) {
        try {
            const response = await apiService.put(`/sessions/${sessionId}`, sessionData);
            return response.data;
        } catch (error) {
            console.error('Error updating session:', error);
            throw error;
        }
    }

    /**
     * Agendar sesión (estudiante solicita a tutor)
     */
    async scheduleSession(tutorId, sessionData) {
        try {
            const response = await apiService.post(`/sessions/schedule/${tutorId}`, sessionData);
            return response.data;
        } catch (error) {
            console.error('Error scheduling session:', error);
            throw error;
        }
    }

    /**
     * Aceptar sesión (tutor)
     */
    async acceptSession(sessionId) {
        try {
            const response = await apiService.put(`/sessions/${sessionId}/confirm`);
            return response.data;
        } catch (error) {
            console.error('Error accepting session:', error);
            throw error;
        }
    }

    /**
     * Rechazar solicitud de sesión (tutor)
     */
    async rejectSession(sessionId, reason = '') {
        try {
            const response = await apiService.put(`/sessions/${sessionId}/cancel`, { reason });
            return response.data;
        } catch (error) {
            console.error('Error rejecting session:', error);
            throw error;
        }
    }

    /**
     * Iniciar sesión (cambiar a in-progress)
     */
    async startSession(sessionId) {
        try {
            const response = await apiService.put(`/sessions/${sessionId}/start`);
            return response.data;
        } catch (error) {
            console.error('Error starting session:', error);
            throw error;
        }
    }

    /**
     * Completar sesión
     */
    async completeSession(sessionId) {
        try {
            const response = await apiService.put(`/sessions/${sessionId}/complete`);
            return response.data;
        } catch (error) {
            console.error('Error completing session:', error);
            throw error;
        }
    }

    /**
     * Cancelar sesión
     */
    async cancelSession(sessionId, reason = '') {
        try {
            const response = await apiService.put(`/sessions/${sessionId}/cancel`, { reason });
            return response.data;
        } catch (error) {
            console.error('Error canceling session:', error);
            throw error;
        }
    }

    /**
     * Eliminar sesión
     */
    async deleteSession(sessionId) {
        try {
            const response = await apiService.delete(`/sessions/${sessionId}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting session:', error);
            throw error;
        }
    }

    /**
     * Obtener sesiones filtradas
     */
    async getFilteredSessions(filters = {}) {
        try {
            const params = new URLSearchParams(filters).toString();
            const url = `/sessions?${params}`;
            const response = await apiService.get(url);
            return response.data || [];
        } catch (error) {
            console.error('Error fetching filtered sessions:', error);
            throw error;
        }
    }

    /**
     * Formatear datos de sesión para mostrar en UI
     */
    formatSessionData(session) {
        return {
            id: session.id,
            title: session.subject || 'Sesión de Tutoría',
            subject: session.subject,
            studentName: session.student?.firstName + ' ' + session.student?.lastName,
            tutorName: session.tutor?.firstName + ' ' + session.tutor?.lastName,
            studentAvatar: session.student?.avatar || '/Imagenes/default-avatar.png',
            tutorAvatar: session.tutor?.avatar || '/Imagenes/default-avatar.png',
            date: new Date(session.sessionDate),
            startTime: session.startTime,
            endTime: session.endTime,
            duration: session.duration,
            type: session.sessionType, // 'presencial' o 'virtual'
            location: session.location,
            zoomLink: session.zoomLink,
            googleMeetLink: session.googleMeetLink,
            status: session.status, // 'pending', 'accepted', 'completed', 'cancelled'
            notes: session.notes,
            rating: session.rating,
            review: session.review
        };
    }

    /**
     * Agrupar sesiones por estado
     */
    groupSessionsByStatus(sessions) {
        return {
            pending: sessions.filter(s => s.status === 'scheduled'), // 'scheduled' = pending/solicitud
            accepted: sessions.filter(s => s.status === 'confirmed' || s.status === 'in-progress'), // 'confirmed' = accepted/programada
            completed: sessions.filter(s => s.status === 'completed'),
            cancelled: sessions.filter(s => s.status === 'cancelled')
        };
    }

    /**
     * Obtener sesiones próximas
     */
    getUpcomingSessions(sessions, days = 7) {
        const now = new Date();
        const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
        
        return sessions.filter(session => {
            const sessionDate = new Date(session.sessionDate);
            return sessionDate >= now && sessionDate <= futureDate;
        }).sort((a, b) => new Date(a.sessionDate) - new Date(b.sessionDate));
    }
}

// Crear instancia global
const sessionService = new SessionService();
