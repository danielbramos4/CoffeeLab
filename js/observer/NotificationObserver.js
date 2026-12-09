
export class NotificationObserver {

    #timeout = null;
    #audioContext = null;

    constructor(document) {

        this.document = document;

        this.notification = document.getElementById(
            "notification"
        );
    }

    // ========================================
    // RECEBER NOTIFICAÇÕES
    // ========================================

    update(data, event) {

        if (!event) {
            return;
        }

        this.show(
            event.message,
            event.type || "info"
        );

        if (data.soundEnabled && event.sound) {
            this.playSound(event.sound);
        }
    }

    // ========================================
    // NOTIFICAÇÃO VISUAL
    // ========================================

    show(message, type = "info") {

        clearTimeout(this.#timeout);

        this.notification.textContent = message;

        this.notification.className =
            `notification show ${type}`;

        this.#timeout = setTimeout(() => {

            this.notification.classList.remove("show");

        }, 3500);
    }

    // ========================================
    // NOTIFICAÇÃO SONORA
    // ========================================

    async playSound(type) {

        try {

            const AudioContext =
                this.document.defaultView.AudioContext ||
                this.document.defaultView.webkitAudioContext;

            if (!AudioContext) {
                return;
            }

            if (!this.#audioContext) {
                this.#audioContext = new AudioContext();
            }

            const context = this.#audioContext;

            if (context.state === "suspended") {
                await context.resume();
            }

            const sounds = {

                prepare: [440, 550],

                ready: [523, 659, 784],

                success: [523, 659, 784, 1047],

                cancel: [440, 330],

                undo: [550, 440]
            };

            const frequencies = sounds[type] || [440];

            const startTime = context.currentTime;

            frequencies.forEach((frequency, index) => {

                const oscillator = context.createOscillator();

                const gain = context.createGain();

                const start = startTime + index * 0.13;

                oscillator.type = "sine";

                oscillator.frequency.value = frequency;

                gain.gain.setValueAtTime(
                    0.08,
                    start
                );

                gain.gain.exponentialRampToValueAtTime(
                    0.001,
                    start + 0.18
                );

                oscillator.connect(gain);

                gain.connect(context.destination);

                oscillator.start(start);

                oscillator.stop(start + 0.18);
            });

        } catch (error) {

            console.warn(
                "Não foi possível reproduzir o som:",
                error.message
            );
        }
    }
}
