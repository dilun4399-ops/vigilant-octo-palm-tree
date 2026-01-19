import { SnowflakeType, SnowflakeParams, Point } from '../types';

// Helper for Organic noise generation (simple pseudo-noise)
const noise = (x: number, y: number) => {
  return Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 - Math.floor(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453);
};

export class SnowflakeEngine {
  type: SnowflakeType;
  params: SnowflakeParams;

  constructor(type: SnowflakeType, params: SnowflakeParams) {
    this.type = type;
    this.params = params;
  }

  updateParams(newParams: Partial<SnowflakeParams>) {
    this.params = { ...this.params, ...newParams };
  }

  draw(ctx: CanvasRenderingContext2D, centerX: number, centerY: number) {
    const { size, alpha, saturation, glow, rotation } = this.params;
    
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotation);
    
    // Global styles
    const hue = 210 + (saturation * 0.4); // Blue range mainly
    ctx.strokeStyle = `hsla(${hue}, ${50 + saturation / 2}%, 85%, ${alpha})`;
    ctx.fillStyle = `hsla(${hue}, ${50 + saturation / 2}%, 90%, ${alpha * 0.5})`;
    ctx.lineCap = 'round';
    ctx.shadowBlur = glow;
    ctx.shadowColor = `hsla(${hue}, 80%, 70%, 0.8)`;

    // Dispatch based on type
    switch (this.type) {
      case SnowflakeType.KOCH:
        this.drawKoch(ctx, size);
        break;
      case SnowflakeType.STAR:
        this.drawStar(ctx, size);
        break;
      case SnowflakeType.DENDRITIC:
        this.drawDendritic(ctx, size);
        break;
      case SnowflakeType.GEOMETRIC:
        this.drawGeometric(ctx, size);
        break;
      case SnowflakeType.FERN:
        this.drawFern(ctx, size);
        break;
      case SnowflakeType.ORGANIC:
        this.drawOrganic(ctx, size);
        break;
    }

    ctx.restore();
  }

  // --- Algorithms ---

  private drawKoch(ctx: CanvasRenderingContext2D, radius: number) {
    const depth = Math.min(this.params.complexity, 5); // Limit recursion
    const p1 = { x: -radius * 0.8, y: radius * 0.5 };
    const p2 = { x: 0, y: -radius * 0.9 };
    const p3 = { x: radius * 0.8, y: radius * 0.5 };

    ctx.beginPath();
    this.kochLine(ctx, p1, p2, depth);
    this.kochLine(ctx, p2, p3, depth);
    this.kochLine(ctx, p3, p1, depth);
    ctx.closePath();
    ctx.lineWidth = 2;
    ctx.stroke();
    if (this.params.alpha > 0.5) ctx.fill();
  }

  private kochLine(ctx: CanvasRenderingContext2D, a: Point, b: Point, depth: number) {
    if (depth === 0) {
      ctx.lineTo(b.x, b.y);
      return;
    }
    
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const unit = dist / 3;
    const angle = Math.atan2(dy, dx);

    const p1 = { x: a.x + dx / 3, y: a.y + dy / 3 };
    const p3 = { x: b.x - dx / 3, y: b.y - dy / 3 };
    const p2 = {
      x: p1.x + Math.cos(angle - Math.PI / 3) * unit,
      y: p1.y + Math.sin(angle - Math.PI / 3) * unit
    };

    this.kochLine(ctx, a, p1, depth - 1);
    this.kochLine(ctx, p1, p2, depth - 1);
    this.kochLine(ctx, p2, p3, depth - 1);
    this.kochLine(ctx, p3, b, depth - 1);
  }

  private drawStar(ctx: CanvasRenderingContext2D, radius: number) {
    const branches = Math.max(3, Math.floor(this.params.branches));
    const innerRadius = radius * (0.1 + (this.params.complexity / 10));

    ctx.beginPath();
    for (let i = 0; i < branches * 2; i++) {
      const angle = (Math.PI * i) / branches;
      const r = i % 2 === 0 ? radius : innerRadius;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fill();

    // Decorative inner lines
    ctx.beginPath();
    for (let i = 0; i < branches; i++) {
        const angle = (Math.PI * 2 * i) / branches;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  private drawDendritic(ctx: CanvasRenderingContext2D, radius: number) {
    const branches = 6;
    for (let i = 0; i < branches; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 / branches) * i);
      this.drawBranch(ctx, radius, this.params.complexity);
      ctx.restore();
    }
  }

  private drawBranch(ctx: CanvasRenderingContext2D, len: number, depth: number) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -len);
    ctx.lineWidth = Math.max(0.5, depth);
    ctx.stroke();

    if (depth > 0) {
      const newLen = len * 0.6;
      const offset = len * 0.3; // Start branching part way up
      
      ctx.save();
      ctx.translate(0, -len + offset);
      
      ctx.save();
      ctx.rotate(Math.PI / 3); // 60 degrees
      this.drawBranch(ctx, newLen, depth - 1);
      ctx.restore();

      ctx.save();
      ctx.rotate(-Math.PI / 3);
      this.drawBranch(ctx, newLen, depth - 1);
      ctx.restore();

      ctx.restore();
    }
  }

  private drawGeometric(ctx: CanvasRenderingContext2D, radius: number) {
    const sym = Math.floor(this.params.branches);
    const layers = Math.floor(this.params.complexity);
    
    for (let i = 0; i < sym; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 / sym) * i);
      
      for (let j = 1; j <= layers; j++) {
        const r = (radius / layers) * j;
        const w = (radius / layers) * 0.5;
        
        ctx.beginPath();
        // Diamond shape
        ctx.moveTo(0, -r);
        ctx.lineTo(w / 2, -r + w);
        ctx.lineTo(0, -r + w * 2);
        ctx.lineTo(-w / 2, -r + w);
        ctx.closePath();
        
        ctx.fillStyle = `hsla(210, 80%, 90%, ${this.params.alpha * (1 - j/layers/2)})`;
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawFern(ctx: CanvasRenderingContext2D, radius: number) {
    const branches = 6;
    for (let i = 0; i < branches; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 / branches) * i);
      this.drawFernBranch(ctx, radius, this.params.complexity);
      ctx.restore();
    }
  }

  private drawFernBranch(ctx: CanvasRenderingContext2D, len: number, depth: number) {
     if (depth <= 0) return;
     
     ctx.beginPath();
     ctx.moveTo(0, 0);
     ctx.lineTo(0, -len);
     ctx.lineWidth = depth * 0.5;
     ctx.stroke();

     const step = len / 5;
     for (let i = 1; i < 5; i++) {
        const y = -step * i;
        const branchLen = step * (5-i) * 0.8;
        
        ctx.save();
        ctx.translate(0, y);
        ctx.rotate(Math.PI / 4);
        this.drawFernBranch(ctx, branchLen, depth - 2);
        ctx.restore();

        ctx.save();
        ctx.translate(0, y);
        ctx.rotate(-Math.PI / 4);
        this.drawFernBranch(ctx, branchLen, depth - 2);
        ctx.restore();
     }
  }

  private drawOrganic(ctx: CanvasRenderingContext2D, radius: number) {
    const points = 100;
    const baseRadius = radius * 0.5;
    const variance = radius * 0.5 * (this.params.complexity / 8);
    const seed = this.params.branchAngle; // misuse branch angle as seed

    ctx.beginPath();
    for (let i = 0; i <= points; i++) {
      const angle = (Math.PI * 2 * i) / points;
      // Simulating perlin-ish noise with sine waves
      const n = Math.sin(angle * this.params.branches + seed) * 
                Math.cos(angle * 10) * variance;
      
      const r = baseRadius + Math.abs(n);
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Internal organic veins
    for (let j = 0; j < this.params.branches; j++) {
        const angle = (Math.PI * 2 * j) / this.params.branches;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(
            Math.cos(angle + 0.5) * radius * 0.5,
            Math.sin(angle + 0.5) * radius * 0.5,
            Math.cos(angle) * radius * 0.8,
            Math.sin(angle) * radius * 0.8
        );
        ctx.stroke();
    }
  }

  toJSON() {
    return {
      type: this.type,
      params: this.params
    };
  }
}