/**
 * ShuffleText - Matrix-style text scrambler/decoder
 */

class TextScrambler {
    constructor() {
        this.chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
        this.matrixChars = '日ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍｦｲｸｺｿﾁﾄﾉﾌﾔﾖﾙﾚﾛﾝ0123456789';
        this.isScrambling = false;
        
        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.inputText = document.getElementById('input-text');
        this.outputText = document.getElementById('output');
        this.scrambleBtn = document.getElementById('scramble-btn');
        this.copyBtn = document.getElementById('copy-btn');
        this.speedInput = document.getElementById('speed');
        this.speedValue = document.getElementById('speed-value');
        this.presetBtns = document.querySelectorAll('.preset-btn');
    }

    bindEvents() {
        // Scramble button
        this.scrambleBtn.addEventListener('click', () => this.scramble());

        // Copy button
        this.copyBtn.addEventListener('click', () => this.copyResult());

        // Speed slider
        this.speedInput.addEventListener('input', (e) => {
            this.speedValue.textContent = `${e.target.value}ms`;
        });

        // Preset buttons
        this.presetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const text = btn.dataset.text;
                this.inputText.value = text;
                this.scramble();
            });
        });

        // Enter key in textarea (Ctrl+Enter to scramble)
        this.inputText.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.scramble();
            }
        });
    }

    getRandomChar() {
        return this.matrixChars[Math.floor(Math.random() * this.matrixChars.length)];
    }

    async scramble() {
        if (this.isScrambling) return;

        const text = this.inputText.value.trim();
        if (!text) {
            this.outputText.textContent = 'Please enter some text first...';
            return;
        }

        this.isScrambling = true;
        this.scrambleBtn.classList.add('scrambling');
        this.outputText.classList.add('scrambling');
        this.scrambleBtn.disabled = true;

        const speed = parseInt(this.speedInput.value);
        const iterations = Math.ceil(2000 / speed); // Total scramble time ~2 seconds
        
        // Create scramble frames
        const frames = this.generateScrambleFrames(text, iterations);
        
        // Play animation
        for (let i = 0; i < frames.length; i++) {
            this.outputText.textContent = frames[i];
            await this.delay(speed);
        }

        // Final reveal
        this.outputText.textContent = text;
        
        this.isScrambling = false;
        this.scrambleBtn.classList.remove('scrambling');
        this.outputText.classList.remove('scrambling');
        this.scrambleBtn.disabled = false;
    }

    generateScrambleFrames(text, totalFrames) {
        const frames = [];
        const length = text.length;
        
        for (let frame = 0; frame < totalFrames; frame++) {
            let frameText = '';
            const progress = frame / totalFrames;
            
            for (let i = 0; i < length; i++) {
                const charProgress = i / length;
                
                // Character reveals based on progress
                if (text[i] === ' ') {
                    frameText += ' ';
                } else if (progress > charProgress + 0.1) {
                    // Character is revealed
                    frameText += text[i];
                } else if (progress > charProgress) {
                    // Character is transitioning - mix of random and actual
                    frameText += Math.random() > 0.5 ? text[i] : this.getRandomChar();
                } else {
                    // Character is still scrambled
                    frameText += this.getRandomChar();
                }
            }
            
            frames.push(frameText);
        }
        
        return frames;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async copyResult() {
        const text = this.outputText.textContent.replace(/^> /, '').trim();
        
        if (!text || text === 'Waiting for input...' || text === 'Please enter some text first...') {
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            this.copyBtn.textContent = '✓ Copied!';
            this.copyBtn.classList.add('copied');
            
            setTimeout(() => {
                this.copyBtn.textContent = '📋 Copy Result';
                this.copyBtn.classList.remove('copied');
            }, 2000);
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            this.copyBtn.textContent = '✓ Copied!';
            setTimeout(() => {
                this.copyBtn.textContent = '📋 Copy Result';
            }, 2000);
        }
    }
}

// Matrix rain effect in background
class MatrixRain {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.chars = '日ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍｦｲｸｺｿﾁﾄﾉﾌﾔﾖﾙﾚﾛﾝ0123456789';
        this.fontSize = 14;
        this.columns = 0;
        this.drops = [];
        
        this.init();
    }

    init() {
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.zIndex = '-1';
        this.canvas.style.opacity = '0.15';
        document.body.appendChild(this.canvas);

        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.columns = Math.floor(this.canvas.width / this.fontSize);
        this.drops = Array(this.columns).fill(1);
    }

    animate() {
        this.ctx.fillStyle = 'rgba(13, 2, 8, 0.05)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = '#00ff41';
        this.ctx.font = `${this.fontSize}px monospace`;

        for (let i = 0; i < this.drops.length; i++) {
            const char = this.chars[Math.floor(Math.random() * this.chars.length)];
            this.ctx.fillText(char, i * this.fontSize, this.drops[i] * this.fontSize);

            if (this.drops[i] * this.fontSize > this.canvas.height && Math.random() > 0.975) {
                this.drops[i] = 0;
            }
            this.drops[i]++;
        }

        requestAnimationFrame(() => this.animate());
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TextScrambler();
    new MatrixRain();
});
