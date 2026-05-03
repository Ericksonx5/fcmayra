const canvas = document.getElementById('starCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const numStars = 200;
const shootingStarSpeed = 5;
const shootingStarLength = 100;
const shootingStarChance = 0.005;

class Star {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2;
        this.opacity = Math.random();
        this.color = `rgba(255, 255, 255, ${this.opacity})`;
    }

    update() {
        this.opacity += (Math.random() - 0.5) * 0.05;
        if (this.opacity < 0.1) this.opacity = 0.1;
        if (this.opacity > 1) this.opacity = 1;
        this.color = `rgba(255, 255, 255, ${this.opacity})`;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class ShootingStar {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = 0;
        this.speed = shootingStarSpeed + Math.random() * 3;
        this.length = shootingStarLength + Math.random() * 50;
        this.angle = Math.atan2(canvas.height, canvas.width) + (Math.random() - 0.5) * Math.PI / 3; 
        this.color = `rgba(255, 255, 255, ${0.5 + Math.random() * 0.5})`;
        this.opacity = 1;
    }

    update() {
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;
        this.opacity -= 0.01; 
        if (this.y > canvas.height + this.length || this.opacity <= 0) {
            this.reset();
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.globalAlpha = this.opacity;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-this.length, 0);
        ctx.lineTo(this.length, 0);
        ctx.stroke();
        ctx.restore();
    }
}

let stars = [];
let shootingStars = [];

function init() {
    for (let i = 0; i < numStars; i++) {
        stars.push(new Star());
    }
    for (let i = 0; i < 3; i++) {
        shootingStars.push(new ShootingStar());
    }
    animate();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(star => {
        star.update();
        star.draw();
    });
    shootingStars.forEach(ss => {
        ss.update();
        ss.draw();
    });
    if (Math.random() < shootingStarChance) {
        shootingStars.push(new ShootingStar());
    }
    if (shootingStars.length > 20) {
        shootingStars = shootingStars.filter(ss => ss.opacity > 0);
    }
    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    stars = [];
    for (let i = 0; i < numStars; i++) {
        stars.push(new Star());
    }
});

const wishButton = document.getElementById('wishButton');
const wishInputArea = document.getElementById('wishInputArea');
const wishInput = document.getElementById('wishInput');
const submitWishButton = document.getElementById('submitWishButton');
const viewHome = document.getElementById('view-home');
const viewSuccess = document.getElementById('view-success');
const resetButton = document.getElementById('resetButton');

const music = document.getElementById('birthdaySong');
let isWishing = false;

// Función robusta para iniciar la música tras la interacción obligatoria del usuario
function iniciarMusica() {
    if (music && music.paused) {
        music.play()
            .then(() => console.log("Música iniciada con éxito"))
            .catch(e => console.log("El navegador aún bloquea el sonido. Esperando clic..."));
    }
}

// Escuchamos cualquier tipo de interacción en el documento
document.addEventListener('click', iniciarMusica, { once: true });
document.addEventListener('touchstart', iniciarMusica, { once: true });
document.addEventListener('keydown', iniciarMusica, { once: true });

if (wishButton && wishInputArea) {
    wishButton.addEventListener('click', () => {
        iniciarMusica(); // Refuerzo: intentar reproducir al hacer clic en el botón
        if (!isWishing) {
            wishInputArea.style.display = 'flex';
            setTimeout(() => wishInputArea.classList.add('visible'), 10);
            wishButton.style.display = 'none';
            wishInput.focus();
        }
    });
}

if (submitWishButton) {
    submitWishButton.addEventListener('click', () => {
        const wishText = wishInput.value.trim();
        if (wishText && !isWishing) {
            isWishing = true;

            // --- ENVÍO AL CORREO ---
            // Reemplaza "TU_ID_DE_FORMSPREE" con el ID que te proporcione Formspree.
            fetch("https://formspree.io/f/TU_ID_DE_FORMSPREE", {
                method: "POST",
                body: JSON.stringify({
                    mensaje: `Mayra ha pedido un deseo: ${wishText}`,
                    _subject: "¡Nuevo deseo de Mayra! 💫"
                }),
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            }).catch(error => console.error("Error al enviar el correo:", error));
            
            // En lugar de cambiar de página, intercambiamos las vistas
            viewHome.style.display = 'none';
            viewSuccess.style.display = 'flex';
            
            // Lanzamos la ráfaga de estrellas aquí mismo
            for (let i = 0; i < 25; i++) {
                shootingStars.push(new ShootingStar());
            }
        } else if (!wishText) {
            alert("Por favor, escribe tu deseo antes de enviarlo.");
        }
    });
}

// Lógica para volver a empezar sin recargar la página
if (resetButton) {
    resetButton.addEventListener('click', () => {
        isWishing = false;
        if (viewHome && viewSuccess) {
            viewSuccess.style.display = 'none';
            viewHome.style.display = 'flex';
        }
        
        wishInputArea.classList.remove('visible');
        wishInputArea.style.display = 'none';
        wishButton.style.display = 'inline-block';
        wishInput.value = '';
    });
}

// Función para actualizar el reloj y la fecha en tiempo real
function updateClock() {
    const clockElement = document.getElementById('clock');
    const dateElement = document.getElementById('date');
    
    if (clockElement && dateElement) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const dateStr = now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
        
        clockElement.textContent = timeStr;
        dateElement.textContent = dateStr;
    }
}

setInterval(updateClock, 1000);
updateClock();

init();