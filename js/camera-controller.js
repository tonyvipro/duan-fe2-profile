// ==========================================
// CAMERA ANIMATION & RAYCASTING MODULE
// For: The Profile Odyssey 3D Interactive Portfolio
// ==========================================

export class CameraController {
  constructor(camera, renderer, scene) {
    this.camera = camera;
    this.renderer = renderer;
    this.scene = scene;
    this.isAnimating = false;
    this.animationDuration = 2000; // 2 seconds

    // Define camera positions for different zones
    this.zonePositions = {
      home: {
        position: { x: 0, y: 8, z: 12 },
        target: { x: 0, y: 0, z: 0 },
        description: "Đảo Khởi Hành - Home Island",
      },
      workshop: {
        position: { x: 8, y: 10, z: 8 },
        target: { x: 5, y: 2, z: 5 },
        description: "Xưởng Kỹ Năng - Skills Workshop",
      },
      valley: {
        position: { x: -8, y: 10, z: 8 },
        target: { x: -5, y: 2, z: 5 },
        description: "Thung Lũng Dự Án - Projects Valley",
      },
      tower: {
        position: { x: 0, y: 15, z: -10 },
        target: { x: 0, y: 5, z: 0 },
        description: "Tháp Học Giả - Tower of Knowledge",
      },
      pigeon: {
        position: { x: 5, y: 5, z: 5 },
        target: { x: 3, y: 1, z: 3 },
        description: "Trạm Bồ Câu - Pigeon Station",
      },
    };

    // Raycaster for object picking
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.clickableObjects = [];

    this.setupEventListeners();
  }

  setupEventListeners() {
    document.addEventListener("click", (event) => this.onMouseClick(event));
    window.addEventListener("resize", () => this.onWindowResize());
  }

  // ==========================================
  // CAMERA ANIMATION
  // ==========================================

  /**
   * Animate camera to a specific zone with easing
   * @param {string} zoneName - Name of the zone (home, workshop, valley, tower, pigeon)
   * @param {function} onComplete - Callback when animation completes
   */
  animateToZone(zoneName, onComplete = null) {
    if (this.isAnimating) {
      console.warn("❌ Camera animation already in progress");
      return;
    }

    const zone = this.zonePositions[zoneName];
    if (!zone) {
      console.error(`❌ Zone "${zoneName}" not found`);
      return;
    }

    this.isAnimating = true;
    const startTime = Date.now();
    const startPosition = {
      x: this.camera.position.x,
      y: this.camera.position.y,
      z: this.camera.position.z,
    };

    console.log(`🎬 Animating camera to ${zone.description}...`);

    // Use RAF for smooth animation
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / this.animationDuration, 1);

      // Easing function: cubic-in-out
      const easeProgress =
        progress < 0.5
          ? 4 * progress ** 3
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      // Lerp camera position
      this.camera.position.x = this.lerp(
        startPosition.x,
        zone.position.x,
        easeProgress,
      );
      this.camera.position.y = this.lerp(
        startPosition.y,
        zone.position.y,
        easeProgress,
      );
      this.camera.position.z = this.lerp(
        startPosition.z,
        zone.position.z,
        easeProgress,
      );

      // Smoothly look at target
      const targetVector = new THREE.Vector3(
        zone.target.x,
        zone.target.y,
        zone.target.z,
      );
      this.camera.lookAt(targetVector);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.isAnimating = false;
        this.camera.position.set(
          zone.position.x,
          zone.position.y,
          zone.position.z,
        );
        this.camera.lookAt(zone.target.x, zone.target.y, zone.target.z);

        console.log(`✅ Camera reached ${zone.description}`);

        if (onComplete) {
          onComplete(zoneName);
        }

        // Trigger event for UI updates
        window.dispatchEvent(
          new CustomEvent("cameraZoneReached", {
            detail: { zone: zoneName, description: zone.description },
          }),
        );
      }
    };

    animate();
  }

  // ==========================================
  // RAYCASTING - CLICKABLE OBJECTS
  // ==========================================

  /**
   * Register an object as clickable
   * @param {THREE.Object3D} object - The 3D object
   * @param {function} callback - Function to call when clicked
   * @param {string} name - Object name for identification
   */
  registerClickableObject(object, callback, name = "clickable") {
    this.clickableObjects.push({
      object: object,
      callback: callback,
      name: name,
    });
    console.log(`✅ Registered clickable object: ${name}`);
  }

  /**
   * Unregister a clickable object
   * @param {string} name - Object name
   */
  unregisterClickableObject(name) {
    this.clickableObjects = this.clickableObjects.filter(
      (item) => item.name !== name,
    );
    console.log(`✅ Unregistered clickable object: ${name}`);
  }

  onMouseClick(event) {
    // Calculate mouse position in normalized device coordinates
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // Update raycaster
    this.raycaster.setFromCamera(this.mouse, this.camera);

    // Get list of objects to check
    const objectsToCheck = this.clickableObjects.map((item) => item.object);

    // Calculate intersections
    const intersects = this.raycaster.intersectObjects(objectsToCheck, true);

    if (intersects.length > 0) {
      const clickedObject = intersects[0].object;

      // Find the callback for this object
      const clickable = this.clickableObjects.find((item) => {
        return (
          item.object === clickedObject ||
          item.object.getObjectByName(clickedObject.name)
        );
      });

      if (clickable) {
        console.log(`🖱️ Clicked: ${clickable.name}`);
        clickable.callback(intersects[0], clickable.name);
      }
    }
  }

  // ==========================================
  // UTILITY FUNCTIONS
  // ==========================================

  /**
   * Linear interpolation
   * @param {number} a - Start value
   * @param {number} b - End value
   * @param {number} t - Progress (0-1)
   * @returns {number} Interpolated value
   */
  lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * Get all available zones
   * @returns {array} List of zone names
   */
  getAvailableZones() {
    return Object.keys(this.zonePositions);
  }

  /**
   * Get zone information
   * @param {string} zoneName
   * @returns {object} Zone data
   */
  getZoneInfo(zoneName) {
    return this.zonePositions[zoneName] || null;
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

// ==========================================
// INTERACTIVE OBJECT HELPERS
// ==========================================

/**
 * Create a clickable mesh with visual feedback
 * @param {THREE.Mesh} mesh - The mesh to make clickable
 * @param {function} callback - Callback function
 * @param {object} options - Configuration options
 */
export function makeClickable(mesh, callback, options = {}) {
  const {
    hoverColor = 0x00ff00,
    originalColor = mesh.material.color.getHex(),
    scaleOnHover = 1.1,
  } = options;

  const originalScale = {
    x: mesh.scale.x,
    y: mesh.scale.y,
    z: mesh.scale.z,
  };

  // Store original state
  mesh.userData.originalColor = originalColor;
  mesh.userData.hoverColor = hoverColor;
  mesh.userData.originalScale = originalScale;
  mesh.userData.scaleOnHover = scaleOnHover;

  // Add click handler
  mesh.userData.clickHandler = callback;

  // Visual feedback function
  mesh.userData.onHover = (isHovering) => {
    if (isHovering) {
      mesh.material.color.setHex(hoverColor);
      mesh.scale.multiplyScalar(scaleOnHover);
    } else {
      mesh.material.color.setHex(originalColor);
      mesh.scale.set(originalScale.x, originalScale.y, originalScale.z);
    }
  };

  return mesh;
}

/**
 * Create a speech bubble above an object
 * @param {string} text - Bubble text
 * @param {THREE.Vector3} position - Position in 3D space
 * @param {THREE.Scene} scene - Three.js scene
 * @param {number} duration - Duration to show (milliseconds)
 */
export function createSpeechBubble(text, position, scene, duration = 3000) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = 512;
  canvas.height = 256;

  // Draw background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Draw border
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Draw text
  ctx.fillStyle = "#000000";
  ctx.font = "24px Arial";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  // Create texture
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshBasicMaterial({ map: texture });
  const geometry = new THREE.PlaneGeometry(4, 2);
  const bubble = new THREE.Mesh(geometry, material);

  bubble.position.copy(position);
  bubble.position.y += 3;
  scene.add(bubble);

  // Remove after duration
  setTimeout(() => {
    scene.remove(bubble);
    geometry.dispose();
    material.dispose();
    texture.dispose();
  }, duration);

  return bubble;
}

/**
 * Animate an object's jump/bounce
 * @param {THREE.Object3D} object - Object to animate
 * @param {number} height - Jump height
 * @param {number} duration - Duration in milliseconds
 */
export function playJumpAnimation(object, height = 2, duration = 600) {
  const startY = object.position.y;
  const startTime = Date.now();

  const animate = () => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Parabolic jump
    const jumpHeight = Math.sin(progress * Math.PI) * height;
    object.position.y = startY + jumpHeight;

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      object.position.y = startY;
    }
  };

  animate();
}
