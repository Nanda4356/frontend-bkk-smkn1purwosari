<script setup>
import { useToast } from '@/composables/useToast'
const { toasts, remove } = useToast()
</script>

<template>
    <div class="toast-wrap" aria-live="polite">
        <TransitionGroup name="toast">
            <div v-for="t in toasts" :key="t.id" class="toast" :class="`toast--${t.type}`" role="status">
                <span class="toast__icon">
                    <i class="bi" :class="t.type === 'success' ? 'bi-check-lg' : 'bi-exclamation-lg'"></i>
                </span>
                <div class="toast__text">
                    <strong>{{ t.title }}</strong>
                    <p v-if="t.message">{{ t.message }}</p>
                </div>
                <button class="toast__close" aria-label="Tutup" @click="remove(t.id)">
                    <i class="bi bi-x-lg"></i>
                </button>
                <span class="toast__bar" :style="{ animationDuration: t.duration + 'ms' }"></span>
            </div>
        </TransitionGroup>
    </div>
</template>

<style scoped>
.toast-wrap {
    position: fixed;
    top: 16px;
    right: 16px;
    z-index: 200;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: min(360px, calc(100vw - 32px));
}

.toast {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 14px 14px 16px;
    background: #fff;
    border: 1px solid #e5eaf3;
    border-radius: 12px;
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
    overflow: hidden;
    font-size: 12px;
}

.toast__icon {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 15px;
    flex-shrink: 0;
}

.toast--success .toast__icon {
    background: #dcfce7;
    color: #16a34a;
}

.toast--error .toast__icon {
    background: #fee2e2;
    color: #ef4444;
}

.toast__text {
    flex: 1;
    min-width: 0;
}

.toast__text strong {
    font-size: 12.5px;
    color: #0f172a;
}

.toast__text p {
    margin: 2px 0 0;
    font-size: 11px;
    color: #64748b;
    line-height: 1.4;
}

.toast__close {
    border: 0;
    background: transparent;
    color: #94a3b8;
    font-size: 11px;
    cursor: pointer;
    padding: 2px;
}

.toast__close:hover {
    color: #475569;
}

/* progress bar */
.toast__bar {
    position: absolute;
    left: 0;
    bottom: 0;
    height: 3px;
    width: 100%;
    transform-origin: left;
    animation: shrink linear forwards;
}

.toast--success .toast__bar {
    background: #22c55e;
}

.toast--error .toast__bar {
    background: #ef4444;
}

@keyframes shrink {
    from {
        transform: scaleX(1);
    }

    to {
        transform: scaleX(0);
    }
}

/* animasi masuk/keluar */
.toast-enter-active,
.toast-leave-active {
    transition: all 0.3s ease;
}

.toast-enter-from {
    opacity: 0;
    transform: translateX(40px);
}

.toast-leave-to {
    opacity: 0;
    transform: translateX(40px) scale(0.95);
}

.toast-move {
    transition: transform 0.3s ease;
}
</style>