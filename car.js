const canvas = document.getElementById("carCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

class Car {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.speed = 0;
        this.acceleration = 0.2;
        this.maxSpeed = 8;
        this.friction = 0.06;
        this.angle = 0;

        this.controls = { forward: false, left: false, right: false, reverse: false };
        this.#addEventListeners();
    }

    #addEventListeners() {
        window.addEventListener("keydown", (e) => {
            if (e.key === "ArrowUp") this.controls.forward = true;
            if (e.key === "ArrowDown") this.controls.reverse = true;
            if (e.key === "ArrowLeft") this.controls.left = true;
            if (e.key === "ArrowRight") this.controls.right = true;
        });
        window.addEventListener("keyup", (e) => {
            if (e.key === "ArrowUp") this.controls.forward = false;
            if (e.key === "ArrowDown") this.controls.reverse = false;
            if (e.key === "ArrowLeft") this.controls.left = false;
            if (e.key === "ArrowRight") this.controls.right = false;
        });
    }

    update() {
        this.#move();
    }

    #move() {
        if (this.controls.forward) this.speed += this.acceleration;
        if (this.controls.reverse) this.speed -= this.acceleration;

        if (this.speed > this.maxSpeed) this.speed = this.maxSpeed;
        if (this.speed < -this.maxSpeed / 2) this.speed = -this.maxSpeed / 2;

        if (this.speed > 0) this.speed -= this.friction;
        if (this.speed < 0) this.speed += this.friction;
        if (Math.abs(this.speed) < this.friction) this.speed = 0;

        if (this.speed !== 0) {
            const flip = this.speed > 0 ? 1 : -1;
            if (this.controls.left) this.angle += 0.04 * flip;
            if (this.controls.right) this.angle -= 0.04 * flip;
        }

        // Movimiento vectorial
        this.x -= Math.sin(this.angle) * this.speed;
        this.y -= Math.cos(this.angle) * this.speed;

        // --- LÓGICA DE LÍMITES (SISTEMA DE CONTENCIÓN) ---
        // Usamos el ancho/alto dividido entre 2 porque el coche se dibuja desde su centro (translate)
        const halfW = this.width / 2;
        const halfH = this.height / 2;

        if (this.x < halfW) this.x = halfW;
        if (this.x > canvas.width - halfW) this.x = canvas.width - halfW;
        if (this.y < halfH) this.y = halfH;
        if (this.y > canvas.height - halfH) this.y = canvas.height - halfH;
    }

    draw(ctx) {
        ctx.save();
        // El punto de origen es el centro del coche
        ctx.translate(this.x, this.y);
        ctx.rotate(-this.angle);

        ctx.fillStyle = "#e74c3c";
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

        ctx.fillStyle = "#f1c40f";
        ctx.fillRect(-this.width / 2, -this.height / 2, 5, 5); 
        ctx.fillRect(this.width / 2 - 5, -this.height / 2, 5, 5);

        ctx.restore();
    }
}

const car = new Car(canvas.width / 2, canvas.height / 2, 30, 50);

function animate() {
    // IMPORTANTE: Solo limpiamos el canvas, no redefinimos el width aquí
    // Redefinir canvas.width cada frame borra todo pero consume mucho proceso.
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    car.update();
    car.draw(ctx);
    requestAnimationFrame(animate);
}

// Ajustar tamaño si el usuario cambia el tamaño de la ventana
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

animate();