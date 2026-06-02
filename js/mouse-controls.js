/**
 * Mouse Controls for Camera
 * - Left Click + Drag: Rotate camera around target
 * - Right Click + Drag: Pan camera (translate)
 */

import * as THREE from "three";

export class MouseControls {
  constructor(camera, renderer) {
    this.camera = camera;
    this.renderer = renderer;

    // Camera properties
    this.cameraDistance = 12;
    this.phi = 0; // Vertical angle
    this.theta = 0; // Horizontal angle

    // Mouse state
    this.isLeftMouseDown = false;
    this.isRightMouseDown = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    // Pan offset
    this.panX = 0;
    this.panY = 0;
    this.panZ = 0;

    // Sensitivity
    this.rotationSpeed = 0.003;
    this.panSpeed = 0.03;
    this.zoomSpeed = 1;

    // Target to look at
    this.targetPosition = new THREE.Vector3(0, 0, 0);

    console.log("🖱️ MouseControls initialized");
    console.log("Canvas element:", renderer.domElement);
    this.setupEventListeners();
  }

  setupEventListeners() {
    const canvas = this.renderer.domElement;

    console.log("🖱️ Setting up event listeners on canvas:", canvas);

    // Prevent context menu on right-click
    canvas.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });

    // Mouse down
    canvas.addEventListener("mousedown", (e) => {
      console.log(
        "🖱️ Mouse Down - Button:",
        e.button,
        "Pos:",
        e.clientX,
        e.clientY,
      );
      if (e.button === 0) {
        // Left click
        this.isLeftMouseDown = true;
        console.log("✅ Left mouse DOWN");
      } else if (e.button === 2) {
        // Right click
        this.isRightMouseDown = true;
        console.log("✅ Right mouse DOWN");
      }
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });

    // Mouse move
    document.addEventListener("mousemove", (e) => {
      const deltaX = e.clientX - this.lastMouseX;
      const deltaY = e.clientY - this.lastMouseY;

      if (this.isLeftMouseDown) {
        // Rotate camera around target
        this.theta -= deltaX * this.rotationSpeed;
        this.phi -= deltaY * this.rotationSpeed;
        console.log(
          "🔄 Rotating - Theta:",
          this.theta.toFixed(2),
          "Phi:",
          this.phi.toFixed(2),
        );

        // Clamp phi to prevent flipping
        this.phi = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, this.phi));
      }

      if (this.isRightMouseDown) {
        // Pan camera
        const panDeltaX = -deltaX * this.panSpeed;
        const panDeltaY = deltaY * this.panSpeed;

        // Calculate right and up vectors
        const right = new THREE.Vector3(
          Math.cos(this.theta),
          0,
          -Math.sin(this.theta),
        );
        const up = new THREE.Vector3(0, 1, 0);

        this.panX += panDeltaX * right.x + panDeltaY * up.x;
        this.panY += panDeltaY;
        this.panZ += panDeltaX * right.z + panDeltaY * up.z;
        console.log(
          "↔️ Panning - X:",
          this.panX.toFixed(2),
          "Y:",
          this.panY.toFixed(2),
          "Z:",
          this.panZ.toFixed(2),
        );
      }

      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });

    // Mouse up
    document.addEventListener("mouseup", () => {
      if (this.isLeftMouseDown) console.log("✋ Left mouse UP");
      if (this.isRightMouseDown) console.log("✋ Right mouse UP");
      this.isLeftMouseDown = false;
      this.isRightMouseDown = false;
    });

    // Scroll for zoom
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.cameraDistance += e.deltaY * this.zoomSpeed * 0.001;
      this.cameraDistance = Math.max(3, Math.min(50, this.cameraDistance));
      console.log("🔍 Zoom distance:", this.cameraDistance.toFixed(2));
    });
  }

  update(targetPosition) {
    // Update target
    this.targetPosition.copy(targetPosition);

    // Calculate camera position based on theta and phi (spherical coordinates)
    const x =
      this.targetPosition.x +
      this.cameraDistance * Math.cos(this.phi) * Math.sin(this.theta) +
      this.panX;
    const y =
      this.targetPosition.y +
      this.cameraDistance * Math.sin(this.phi) +
      this.panY;
    const z =
      this.targetPosition.z +
      this.cameraDistance * Math.cos(this.phi) * Math.cos(this.theta) +
      this.panZ;

    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.targetPosition);
  }

  reset() {
    this.phi = 0;
    this.theta = 0;
    this.panX = 0;
    this.panY = 0;
    this.panZ = 0;
    this.cameraDistance = 12;
  }

  // Optional: Set camera to look at a specific zone
  focusOnZone(zonePosition, distance = 12) {
    this.targetPosition.copy(zonePosition);
    this.cameraDistance = distance;
    this.phi = Math.PI / 6; // 30 degrees up
    this.theta = Math.PI / 4; // 45 degrees around
  }
}
