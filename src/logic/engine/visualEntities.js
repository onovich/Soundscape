export class Ripple {
  constructor(x, y, color, isOthers = false) {
    this.x = x;
    this.y = y;
    this.radius = 0;
    this.maxRadius = (isOthers ? 100 : 150) + Math.random() * 50;
    this.speed = 1 + Math.random() * 1.5;
    this.opacity = 1;
    this.color = color;
    this.isDead = false;
  }

  update() {
    this.radius += this.speed;
    this.opacity = 1 - this.radius / this.maxRadius;
    if (this.opacity <= 0) {
      this.isDead = true;
    }
  }

  draw(ctx) {
    if (this.isDead) {
      return;
    }

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${this.color}, ${this.opacity})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

export class WoodfishVisual {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 5;
    this.opacity = 0.8;
    this.isDead = false;
  }

  update() {
    this.size += 3;
    this.opacity -= 0.03;
    if (this.opacity <= 0) {
      this.isDead = true;
    }
  }

  draw(ctx) {
    if (this.isDead) {
      return;
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.beginPath();
    ctx.moveTo(0, -this.size);
    ctx.lineTo(this.size, 0);
    ctx.lineTo(0, this.size);
    ctx.lineTo(-this.size, 0);
    ctx.closePath();
    ctx.strokeStyle = `rgba(217, 119, 6, ${this.opacity})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

export class FrogVisual {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.age = 0;
    this.isDead = false;
  }

  update() {
    this.age += 1;
    if (this.age > 40) {
      this.isDead = true;
    }
  }

  draw(ctx) {
    if (this.isDead) {
      return;
    }

    const alpha = 1 - this.age / 40;
    ctx.strokeStyle = `rgba(34, 197, 94, ${alpha})`;
    ctx.lineWidth = 3;

    for (let index = 1; index <= 3; index += 1) {
      ctx.beginPath();
      const radius = this.age * 1.5 + index * 15;
      const wobble = Math.sin(this.age * 0.5 + index) * 3;
      ctx.arc(this.x, this.y, radius + wobble, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export class CricketVisual {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.age = 0;
    this.isDead = false;
    this.sparks = Array.from({ length: 4 }, () => ({
      dx: (Math.random() - 0.5) * 30,
      dy: (Math.random() - 0.5) * 30,
    }));
  }

  update() {
    this.age += 1;
    if (this.age > 20) {
      this.isDead = true;
    }
  }

  draw(ctx) {
    if (this.isDead) {
      return;
    }

    const alpha = 1 - this.age / 20;
    ctx.fillStyle = `rgba(163, 230, 53, ${alpha})`;
    this.sparks.forEach((spark) => {
      ctx.beginPath();
      ctx.arc(this.x + spark.dx * (this.age / 5), this.y + spark.dy * (this.age / 5), 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

export class ChimeLine {
  constructor(x, height, note) {
    this.baseX = x;
    this.baseY = 40;
    this.length = height * 0.3 + Math.random() * (height * 0.4);
    this.currentAngle = 0;
    this.velocity = 0;
    this.damping = 0.96;
    this.stiffness = 0.015;
    this.note = note;
    this.hitTimer = 0;
  }

  hit(force) {
    this.velocity += force * 0.03;
    this.hitTimer = 20;
  }

  update() {
    const force = -this.currentAngle * this.stiffness;
    this.velocity += force;
    this.velocity *= this.damping;
    this.currentAngle += this.velocity;
    if (this.hitTimer > 0) {
      this.hitTimer -= 1;
    }
  }

  draw(ctx) {
    const endX = this.baseX + Math.sin(this.currentAngle) * this.length;
    const endY = this.baseY + Math.cos(this.currentAngle) * this.length;

    ctx.beginPath();
    ctx.moveTo(this.baseX, this.baseY);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = this.hitTimer > 0 ? 'rgba(148, 163, 184, 0.8)' : 'rgba(203, 213, 225, 0.5)';
    ctx.lineWidth = this.hitTimer > 0 ? 2 : 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(endX, endY, 5, 0, Math.PI * 2);
    ctx.fillStyle = this.hitTimer > 0 ? '#94a3b8' : '#e2e8f0';
    ctx.fill();
  }
}