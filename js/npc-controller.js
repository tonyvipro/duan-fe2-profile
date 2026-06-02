// ==========================================
// NPC & PET AI CONTROLLER
// For: The Profile Odyssey - Pet Patrol & NPC Behavior
// ==========================================

/**
 * Manages NPC behavior including:
 * - Patrol routes (circular, waypoint-based)
 * - Idle animations
 * - Interaction responses
 * - Animation states
 */
export class NPCController {
  constructor(npc, options = {}) {
    this.npc = npc; // The Pet3D object or any NPC
    this.scene = npc.scene;

    // Patrol configuration
    this.patrolRoute = options.patrolRoute || this.createCircularRoute(options);
    this.currentWaypoint = 0;
    this.isPatrolling = options.autoPatrol !== false;
    this.patrolSpeed = options.patrolSpeed || 2.0; // units per second
    this.waypointThreshold = options.waypointThreshold || 0.5;
    this.rotationSpeed = options.rotationSpeed || 0.1;

    // Animation states
    this.currentState = "idle"; // idle, walking, interacting, celebrating
    this.idleAnimations = options.idleAnimations || ["idle", "look", "wiggle"];
    this.nextIdleTime = Date.now() + Math.random() * 3000;
    this.isIdleAnimating = false;

    // Interaction
    this.interactionRadius = options.interactionRadius || 5.0;
    this.interactionDuration = 2000; // milliseconds
    this.interactionCallback = options.onInteraction || null;

    // Waypoint visualization (debug mode)
    this.showWaypoints = options.showWaypoints || false;
    this.waypointVisuals = [];

    this.setupWaypointVisuals();
  }

  /**
   * Create a circular patrol route around a center point
   * @param {object} options - { centerX, centerY, centerZ, radius, pointCount }
   * @returns {array} Array of waypoint vectors
   */
  createCircularRoute(options = {}) {
    const centerX = options.centerX || 0;
    const centerY = options.centerY || 0;
    const centerZ = options.centerZ || 0;
    const radius = options.radius || 5.0;
    const pointCount = options.pointCount || 8;

    const waypoints = [];
    for (let i = 0; i < pointCount; i++) {
      const angle = (i / pointCount) * Math.PI * 2;
      waypoints.push(
        new THREE.Vector3(
          centerX + Math.cos(angle) * radius,
          centerY,
          centerZ + Math.sin(angle) * radius,
        ),
      );
    }

    console.log(
      `✅ Created circular patrol route with ${pointCount} waypoints`,
    );
    return waypoints;
  }

  /**
   * Create a waypoint-based patrol route
   * @param {array} waypoints - Array of {x, y, z} objects or Vector3
   * @returns {array} Normalized waypoints
   */
  createWaypointRoute(waypoints) {
    this.patrolRoute = waypoints.map((wp) => {
      if (wp instanceof THREE.Vector3) {
        return wp;
      }
      return new THREE.Vector3(wp.x || wp[0], wp.y || wp[1], wp.z || wp[2]);
    });

    console.log(
      `✅ Created waypoint patrol route with ${this.patrolRoute.length} waypoints`,
    );
    return this.patrolRoute;
  }

  /**
   * Setup visual markers for waypoints (debug mode)
   */
  setupWaypointVisuals() {
    if (!this.showWaypoints) return;

    // Clear previous visuals
    this.waypointVisuals.forEach((visual) => this.scene.remove(visual));
    this.waypointVisuals = [];

    // Create sphere for each waypoint
    const geometry = new THREE.SphereGeometry(0.3, 8, 8);
    const material = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.6,
    });

    this.patrolRoute.forEach((waypoint) => {
      const sphere = new THREE.Mesh(geometry, material);
      sphere.position.copy(waypoint);
      this.scene.add(sphere);
      this.waypointVisuals.push(sphere);
    });

    // Draw lines between waypoints
    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = [];

    this.patrolRoute.forEach((waypoint) => {
      linePositions.push(waypoint.x, waypoint.y, waypoint.z);
    });
    // Close the loop
    if (this.patrolRoute.length > 0) {
      linePositions.push(
        this.patrolRoute[0].x,
        this.patrolRoute[0].y,
        this.patrolRoute[0].z,
      );
    }

    lineGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(linePositions), 3),
    );
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.4,
    });
    const line = new THREE.Line(lineGeometry, lineMaterial);
    this.scene.add(line);
    this.waypointVisuals.push(line);

    console.log("✅ Waypoint visuals created");
  }

  /**
   * Update NPC position and animation each frame
   * @param {number} deltaTime - Time since last frame (seconds)
   */
  update(deltaTime) {
    if (!this.isPatrolling) return;

    // Get current waypoint target
    const currentWaypoint = this.patrolRoute[this.currentWaypoint];
    if (!currentWaypoint) return;

    // Get NPC position
    const npcPos = this.npc.position || this.npc.mesh.position;
    const distanceToWaypoint = npcPos.distanceTo(currentWaypoint);

    // Move towards waypoint
    if (distanceToWaypoint > this.waypointThreshold) {
      const direction = currentWaypoint.clone().sub(npcPos).normalize();
      const moveDistance = this.patrolSpeed * deltaTime;

      npcPos.add(direction.multiplyScalar(moveDistance));

      // Rotate NPC to face direction of movement
      this.rotateTowardDirection(direction, deltaTime);

      this.currentState = "walking";
    } else {
      // Reached waypoint, move to next
      this.currentWaypoint =
        (this.currentWaypoint + 1) % this.patrolRoute.length;

      // Idle at waypoint
      this.currentState = "idle";
      this.scheduleIdleAnimation();
    }

    // Update NPC animation
    if (this.npc.updateAnimation) {
      this.npc.updateAnimation(this.currentState, deltaTime);
    }
  }

  /**
   * Smoothly rotate NPC towards a direction
   * @param {THREE.Vector3} direction - Direction to rotate towards
   * @param {number} deltaTime - Time delta
   */
  rotateTowardDirection(direction, deltaTime) {
    if (!this.npc.mesh) return;

    const targetRotation = Math.atan2(direction.x, direction.z);
    let currentRotation = this.npc.mesh.rotation.y;

    // Normalize angle difference
    let angleDiff = targetRotation - currentRotation;
    if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

    // Smooth rotation
    const maxRotation = this.rotationSpeed * deltaTime;
    this.npc.mesh.rotation.y += Math.max(
      -maxRotation,
      Math.min(maxRotation, angleDiff),
    );
  }

  /**
   * Schedule an idle animation
   */
  scheduleIdleAnimation() {
    if (this.isIdleAnimating) return;

    const now = Date.now();
    if (now >= this.nextIdleTime) {
      this.playIdleAnimation();
      this.nextIdleTime = now + Math.random() * 4000 + 2000; // 2-6 seconds
    }
  }

  /**
   * Play a random idle animation
   */
  playIdleAnimation() {
    if (!this.npc.playAnimation) {
      console.warn("⚠️ NPC doesn't support playAnimation method");
      return;
    }

    const animation =
      this.idleAnimations[
        Math.floor(Math.random() * this.idleAnimations.length)
      ];

    console.log(`🎬 Playing idle animation: ${animation}`);
    this.isIdleAnimating = true;

    if (this.npc.playAnimation) {
      this.npc.playAnimation(animation);
    }

    // Reset after animation duration
    setTimeout(() => {
      this.isIdleAnimating = false;
    }, 1000);
  }

  /**
   * Start patrolling
   */
  startPatrol() {
    this.isPatrolling = true;
    console.log("🚶 Patrol started");
  }

  /**
   * Stop patrolling
   */
  stopPatrol() {
    this.isPatrolling = false;
    this.currentState = "idle";
    console.log("⏹️ Patrol stopped");
  }

  /**
   * Pause patrol temporarily (for interaction)
   * @param {number} duration - Duration in milliseconds
   */
  pausePatrol(duration = this.interactionDuration) {
    this.stopPatrol();

    setTimeout(() => {
      this.startPatrol();
    }, duration);
  }

  /**
   * Make NPC react to interaction
   */
  interactWith() {
    console.log("👋 NPC interacted!");

    this.pausePatrol();

    // Play reaction animation
    if (this.npc.playAnimation) {
      this.npc.playAnimation("react");
    }

    // Call custom interaction callback
    if (this.interactionCallback) {
      this.interactionCallback(this.npc);
    }

    // Trigger celebration animation
    this.celebrationAnimation();
  }

  /**
   * Play celebration animation
   */
  celebrationAnimation() {
    const originalY = this.npc.position?.y || this.npc.mesh.position.y;
    const jumpHeight = 1.5;
    const duration = 600;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Parabolic jump
      const height = Math.sin(progress * Math.PI) * jumpHeight;

      if (this.npc.position) {
        this.npc.position.y = originalY + height;
      } else {
        this.npc.mesh.position.y = originalY + height;
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        if (this.npc.position) {
          this.npc.position.y = originalY;
        } else {
          this.npc.mesh.position.y = originalY;
        }
      }
    };

    animate();
  }

  /**
   * Get next waypoint index
   * @returns {number} Next waypoint index
   */
  getNextWaypointIndex() {
    return (this.currentWaypoint + 1) % this.patrolRoute.length;
  }

  /**
   * Get all waypoints
   * @returns {array} Array of Vector3 waypoints
   */
  getWaypoints() {
    return this.patrolRoute;
  }

  /**
   * Get current waypoint
   * @returns {THREE.Vector3} Current waypoint
   */
  getCurrentWaypoint() {
    return this.patrolRoute[this.currentWaypoint];
  }

  /**
   * Get NPC status
   * @returns {object} Status information
   */
  getStatus() {
    return {
      isPatrolling: this.isPatrolling,
      currentState: this.currentState,
      currentWaypoint: this.currentWaypoint,
      totalWaypoints: this.patrolRoute.length,
      patrolSpeed: this.patrolSpeed,
    };
  }
}

// ==========================================
// ADVANCED NPC MANAGER (Multiple NPCs)
// ==========================================

export class NPCManager {
  constructor(scene) {
    this.scene = scene;
    this.npcs = new Map(); // name -> NPCController
    this.updateActive = true;
  }

  /**
   * Register an NPC
   * @param {string} name - Unique name for the NPC
   * @param {NPCController} npcController - The NPC controller instance
   */
  register(name, npcController) {
    this.npcs.set(name, npcController);
    console.log(`✅ Registered NPC: ${name}`);
  }

  /**
   * Unregister an NPC
   * @param {string} name - NPC name
   */
  unregister(name) {
    this.npcs.delete(name);
    console.log(`✅ Unregistered NPC: ${name}`);
  }

  /**
   * Get an NPC by name
   * @param {string} name - NPC name
   * @returns {NPCController} The NPC controller
   */
  getNPC(name) {
    return this.npcs.get(name);
  }

  /**
   * Update all NPCs
   * @param {number} deltaTime - Time since last frame
   */
  updateAll(deltaTime) {
    if (!this.updateActive) return;

    this.npcs.forEach((npc) => {
      npc.update(deltaTime);
    });
  }

  /**
   * Start patrol for all NPCs
   */
  startAllPatrols() {
    this.npcs.forEach((npc) => npc.startPatrol());
  }

  /**
   * Stop patrol for all NPCs
   */
  stopAllPatrols() {
    this.npcs.forEach((npc) => npc.stopPatrol());
  }

  /**
   * Get all NPCs
   * @returns {array} Array of NPC controllers
   */
  getAll() {
    return Array.from(this.npcs.values());
  }

  /**
   * Get NPC count
   * @returns {number} Number of NPCs
   */
  getCount() {
    return this.npcs.size;
  }
}
