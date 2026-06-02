/**
 * Simple Mouse Controls - Orbital Camera
 * - Left Click + Drag: Pan camera (di chuyển)
 * - Right Click + Drag: Rotate around target (xoay)
 * - Scroll: Zoom
 */

import * as THREE from "three";

export class MouseControls {
  constructor(camera, renderer) {
    this.camera = camera;
    this.renderer = renderer;

    // Camera orbit properties
    this.orbitRadius = 12;
    this.orbitX = 0;
    this.orbitY = Math.PI / 6;
    this.targetPos = new THREE.Vector3(0, 0, 0);

    // Pan
    this.panX = 0;
    this.panY = 0;
    this.panZ = 0;

    // Mouse state
    this.isDragging = false;
    this.dragMode = null; // 'rotate' or 'pan'
    this.lastX = 0;
    this.lastY = 0;

    // Sensitivity
    this.rotateSpeed = 0.01;
    this.panSpeed = 0.05;

    console.log("✅ MouseControls loaded");
    this.attachListeners();
  }

  attachListeners() {
    const canvas = this.renderer.domElement;
    console.log("📍 Canvas detected:", canvas);

    // Right-click menu disable
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    // Mouse down - detect left vs right
    canvas.addEventListener("mousedown", (e) => {
      this.isDragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;

      if (e.button === 0) {
        // Left click = pan (di chuyển)
        this.dragMode = "pan";
        console.log("🖱️ LEFT drag started (pan - di chuyển)");
      } else if (e.button === 2) {
        // Right click = rotate (xoay)
        this.dragMode = "rotate";
        console.log("🖱️ RIGHT drag started (rotate - xoay)");
      }
    });

    // Mouse move
    document.addEventListener("mousemove", (e) => {
      if (!this.isDragging) return;

      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;

      if (this.dragMode === "rotate") {
        this.orbitX += dx * this.rotateSpeed;
        this.orbitY -= dy * this.rotateSpeed;

        // Clamp vertical
        this.orbitY = Math.max(
          -Math.PI / 2.5,
          Math.min(Math.PI / 2.5, this.orbitY),
        );
        console.log("🔄 XOAY camera:", {
          x: this.orbitX.toFixed(2),
          y: this.orbitY.toFixed(2),
        });
      } else if (this.dragMode === "pan") {
        this.panX -= dx * this.panSpeed;
        this.panY += dy * this.panSpeed;
        this.panZ += 0; // Keep Z for now
        console.log("↔️ DUY CHUYỂN camera:", {
          x: this.panX.toFixed(2),
          y: this.panY.toFixed(2),
        });
      }

      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });

    // Mouse up
    document.addEventListener("mouseup", () => {
      if (this.isDragging) {
        console.log("✋ Drag ended");
      }
      this.isDragging = false;
      this.dragMode = null;
    });

    // Scroll zoom
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.orbitRadius += e.deltaY > 0 ? 1 : -1;
      this.orbitRadius = Math.max(3, Math.min(50, this.orbitRadius));
      console.log("🔍 Zoom:", this.orbitRadius.toFixed(2));
    });
  }

  update(targetPos) {
    this.targetPos.copy(targetPos);

    // Orbital position
    const x =
      this.targetPos.x +
      this.orbitRadius * Math.cos(this.orbitY) * Math.sin(this.orbitX) +
      this.panX;
    const y =
      this.targetPos.y + this.orbitRadius * Math.sin(this.orbitY) + this.panY;
    const z =
      this.targetPos.z +
      this.orbitRadius * Math.cos(this.orbitY) * Math.cos(this.orbitX) +
      this.panZ;

    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.targetPos);
  }

  reset() {
    this.orbitX = 0;
    this.orbitY = Math.PI / 6;
    this.orbitRadius = 12;
    this.panX = 0;
    this.panY = 0;
    this.panZ = 0;
  }
}
