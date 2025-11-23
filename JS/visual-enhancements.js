/**
 * Visual Enhancements JavaScript
 * Mejoras interactivas y animaciones dinámicas para la plataforma Schooling
 */

(function() {
    'use strict';

    // ============================================
    // RIPPLE EFFECT PARA BOTONES
    // ============================================
    
    function createRipple(event) {
        const button = event.currentTarget;
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;

        const rect = button.getBoundingClientRect();
        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - rect.left - radius}px`;
        circle.style.top = `${event.clientY - rect.top - radius}px`;
        circle.classList.add('ripple-effect');

        // Remove all existing ripple effects to prevent overlap
        const existingRipples = button.getElementsByClassName('ripple-effect');
        while (existingRipples.length > 0) {
            existingRipples[0].remove();
        }

        button.appendChild(circle);
    }

    // Agregar estilo para el efecto ripple
    const rippleStyle = document.createElement('style');
    rippleStyle.textContent = `
        .ripple-effect {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.6);
            transform: scale(0);
            animation: ripple-animation 0.6s ease-out;
            pointer-events: none;
        }
        
        @keyframes ripple-animation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        button, .btn, .category-btn {
            position: relative;
            overflow: hidden;
        }
    `;
    document.head.appendChild(rippleStyle);

    // ============================================
    // INTERSECTION OBSERVER PARA ANIMACIONES
    // ============================================
    
    function setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in-up');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Observar cards de tutores
        const cards = document.querySelectorAll('#profesor-list .card');
        cards.forEach(card => {
            card.style.opacity = '0';
            observer.observe(card);
        });
    }

    // ============================================
    // SKELETON LOADER
    // ============================================
    
    function showSkeletonLoader(containerId, count = 3) {
        const container = document.getElementById(containerId);
        if (!container) return;

        let skeletonHTML = '';
        for (let i = 0; i < count; i++) {
            skeletonHTML += `
                <div class="card card-enhanced mb-3 animate-fade-in" style="animation-delay: ${i * 0.1}s">
                    <div class="card-body d-flex align-items-center">
                        <div class="skeleton skeleton-avatar me-3"></div>
                        <div class="flex-grow-1">
                            <div class="skeleton skeleton-title mb-2"></div>
                            <div class="skeleton skeleton-text" style="width: 60%;"></div>
                            <div class="skeleton skeleton-text" style="width: 40%;"></div>
                        </div>
                        <div class="skeleton" style="width: 80px; height: 36px; border-radius: 8px;"></div>
                    </div>
                </div>
            `;
        }
        container.innerHTML = skeletonHTML;
    }

    // ============================================
    // SMOOTH SCROLL
    // ============================================
    
    function setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href === '#') return;
                
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // ============================================
    // LAZY LOAD IMAGES
    // ============================================
    
    function setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        const src = img.getAttribute('data-src');
                        if (src) {
                            img.src = src;
                            img.removeAttribute('data-src');
                            img.classList.add('animate-fade-in');
                        }
                        imageObserver.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }

    // ============================================
    // ENHANCED FORM VALIDATION
    // ============================================
    
    function setupFormValidation() {
        const forms = document.querySelectorAll('form');
        
        forms.forEach(form => {
            const inputs = form.querySelectorAll('input, textarea, select');
            
            inputs.forEach(input => {
                // Validación en tiempo real
                input.addEventListener('blur', function() {
                    validateInput(this);
                });

                input.addEventListener('input', function() {
                    if (this.classList.contains('is-invalid')) {
                        validateInput(this);
                    }
                });
            });
        });
    }

    function validateInput(input) {
        const parent = input.parentElement;
        let isValid = true;
        let errorMessage = '';

        // Remover mensajes de error previos
        const existingError = parent.querySelector('.invalid-feedback');
        if (existingError) {
            existingError.remove();
        }

        // Validación requerida
        if (input.hasAttribute('required') && !input.value.trim()) {
            isValid = false;
            errorMessage = 'Este campo es obligatorio';
        }

        // Validación de email
        if (input.type === 'email' && input.value.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(input.value)) {
                isValid = false;
                errorMessage = 'Por favor ingrese un email válido';
            }
        }

        // Validación de contraseña
        if (input.type === 'password' && input.value.trim() && input.value.length < 6) {
            isValid = false;
            errorMessage = 'La contraseña debe tener al menos 6 caracteres';
        }

        // Aplicar clases de validación
        if (isValid) {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
        } else {
            input.classList.remove('is-valid');
            input.classList.add('is-invalid');
            
            const errorDiv = document.createElement('div');
            errorDiv.className = 'invalid-feedback d-block';
            errorDiv.textContent = errorMessage;
            parent.appendChild(errorDiv);
        }

        return isValid;
    }

    // ============================================
    // FLOATING LABELS
    // ============================================
    
    function setupFloatingLabels() {
        const inputs = document.querySelectorAll('.input-enhanced input, .input-enhanced textarea');
        
        inputs.forEach(input => {
            // Agregar clase si tiene valor
            if (input.value) {
                input.classList.add('has-value');
            }

            input.addEventListener('focus', function() {
                this.parentElement.classList.add('is-focused');
            });

            input.addEventListener('blur', function() {
                this.parentElement.classList.remove('is-focused');
                if (this.value) {
                    this.classList.add('has-value');
                } else {
                    this.classList.remove('has-value');
                }
            });
        });
    }

    // ============================================
    // CARD TILT EFFECT (EFECTO 3D)
    // ============================================
    
    function setupCardTilt() {
        // Only enable on desktop using matchMedia for better performance
        const mediaQuery = window.matchMedia('(min-width: 48em)');
        
        if (!mediaQuery.matches) return;
        
        const cards = document.querySelectorAll('.card-enhanced');
        
        cards.forEach(card => {
            card.addEventListener('mousemove', function(e) {
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;
                
                this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
            });

            card.addEventListener('mouseleave', function() {
                this.style.transform = '';
            });
        });
    }

    // ============================================
    // TOAST NOTIFICATIONS
    // ============================================
    
    function showToast(message, type = 'info', duration = 3000) {
        const toastContainer = document.getElementById('toast-container') || createToastContainer();
        
        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type} animate-slide-in-right`;
        
        const iconMap = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        
        toast.innerHTML = `
            <div class="toast-icon">${iconMap[type]}</div>
            <div class="toast-message">${message}</div>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('toast-fade-out');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    function createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(container);
        return container;
    }

    // Agregar estilos para toasts
    const toastStyle = document.createElement('style');
    toastStyle.textContent = `
        .toast-notification {
            display: flex;
            align-items: center;
            gap: 12px;
            background: white;
            padding: 16px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            min-width: 300px;
            max-width: 400px;
            animation: slideInRight 0.3s ease-out;
        }
        
        [data-theme="dark"] .toast-notification {
            background: #22252d;
            color: #e4e6eb;
        }
        
        .toast-icon {
            flex-shrink: 0;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }
        
        .toast-success .toast-icon {
            background: #28a745;
            color: white;
        }
        
        .toast-error .toast-icon {
            background: #dc3545;
            color: white;
        }
        
        .toast-warning .toast-icon {
            background: #ffc107;
            color: #333;
        }
        
        .toast-info .toast-icon {
            background: #17a2b8;
            color: white;
        }
        
        .toast-message {
            flex: 1;
            font-size: 14px;
        }
        
        .toast-close {
            background: none;
            border: none;
            font-size: 20px;
            cursor: pointer;
            color: #999;
            padding: 0;
            width: 24px;
            height: 24px;
            line-height: 1;
        }
        
        .toast-close:hover {
            color: #333;
        }
        
        [data-theme="dark"] .toast-close:hover {
            color: #e4e6eb;
        }
        
        .toast-fade-out {
            animation: slideOutRight 0.3s ease-out;
        }
        
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(toastStyle);

    // ============================================
    // INITIALIZE ALL ENHANCEMENTS
    // ============================================
    
    function init() {
        // Esperar a que el DOM esté completamente cargado
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', init);
            return;
        }

        // Aplicar ripple effect a todos los botones
        const buttons = document.querySelectorAll('button, .btn, .category-btn');
        buttons.forEach(button => {
            button.addEventListener('click', createRipple);
        });

        // Inicializar otros componentes
        setupScrollAnimations();
        setupSmoothScroll();
        setupLazyLoading();
        setupFormValidation();
        setupFloatingLabels();
        setupCardTilt();

        // Agregar clase para animaciones iniciales
        document.body.classList.add('loaded');

        console.log('✨ Visual enhancements initialized');
    }

    // Exponer funciones globalmente
    window.visualEnhancements = {
        showSkeletonLoader,
        showToast,
        createRipple,
        validateInput
    };

    // Inicializar
    init();

})();
