/**
 * PocketCare — Real-Time ECG Oscilloscope Canvas Engine
 * Emulates clinical patient monitor sweep display with phosphor persistence
 */

class EcgOscilloscope {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.gain = 1.0;
    this.speed = 2;
    this.isFrozen = false;
    this.isLeadOff = true;

    // Buffer dimensions
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.centerY = this.height / 2;

    // Sweep cursor tracking
    this.sweepX = 0;
    this.lastY = this.centerY;
    this.samples = new Array(this.width).fill(this.centerY);

    this.initGrid();
    this.startRenderLoop();
  }

  setGain(gain) {
    this.gain = parseFloat(gain);
  }

  setSpeed(speed) {
    this.speed = parseInt(speed, 10);
  }

  setFrozen(freeze) {
    this.isFrozen = freeze;
  }

  setLeadOff(leadOff) {
    this.isLeadOff = leadOff;
  }

  initGrid() {
    this.ctx.fillStyle = '#030712';
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.drawMedicalGrid();
  }

  drawMedicalGrid() {
    const ctx = this.ctx;
    ctx.save();
    
    // Minor grid lines (10px)
    ctx.strokeStyle = '#0b192c';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    for (let x = 0; x < this.width; x += 12) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = 0; y < this.height; y += 12) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Major grid lines (60px)
    ctx.strokeStyle = '#152b47';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    for (let x = 0; x < this.width; x += 60) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = 0; y < this.height; y += 60) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Center baseline
    ctx.strokeStyle = '#1e3a5f';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, this.centerY);
    ctx.lineTo(this.width, this.centerY);
    ctx.stroke();

    ctx.restore();
  }

  // Push new analog ADC sample (0 - 4095, baseline ~ 2048)
  pushSample(adcValue) {
    if (this.isFrozen) return;

    let targetY;
    if (this.isLeadOff) {
      targetY = this.centerY; // flatline when detached
    } else {
      // Invert because higher ADC value corresponds to positive R-peak deflection
      const deviation = (adcValue - 2048) * this.gain;
      targetY = this.centerY - (deviation * (this.height / 3200));
      targetY = Math.max(8, Math.min(this.height - 8, targetY));
    }

    const prevX = this.sweepX;
    this.sweepX = (this.sweepX + this.speed) % this.width;

    // Erase beam front (sweep-bar blanking)
    const clearWidth = 24;
    this.ctx.fillStyle = '#030712';
    this.ctx.fillRect(this.sweepX, 0, clearWidth, this.height);

    // Redraw grid segment in blanked area
    this.ctx.save();
    this.ctx.strokeStyle = '#0b192c';
    this.ctx.lineWidth = 0.5;
    this.ctx.beginPath();
    for (let x = Math.floor(this.sweepX / 12) * 12; x <= this.sweepX + clearWidth; x += 12) {
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
    }
    this.ctx.stroke();
    this.ctx.restore();

    // Render ECG beam trace with medical phosphor glow
    this.ctx.save();
    if (this.isLeadOff) {
      this.ctx.strokeStyle = '#f43f5e';
      this.ctx.shadowColor = '#f43f5e';
      this.ctx.lineWidth = 1.8;
      this.ctx.setLineDash([6, 4]);
    } else {
      this.ctx.strokeStyle = '#00e5ff';
      this.ctx.shadowColor = '#00e5ff';
      this.ctx.shadowBlur = 6;
      this.ctx.lineWidth = 2.0;
    }

    this.ctx.beginPath();
    this.ctx.moveTo(prevX, this.lastY);
    this.ctx.lineTo(this.sweepX, targetY);
    this.ctx.stroke();

    // If leads are detached, render warning text in center
    if (this.isLeadOff && this.sweepX % 100 < 10) {
      this.ctx.fillStyle = '#f43f5e';
      this.ctx.font = 'bold 12px monospace';
      this.ctx.fillText('LEADS DETACHED', this.width / 2 - 50, this.centerY - 15);
    }

    this.ctx.restore();

    this.lastY = targetY;
  }

  startRenderLoop() {
    // Redraw grid occasionally if needed
  }
}
