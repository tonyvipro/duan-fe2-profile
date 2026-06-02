import * as THREE from "three";

export class Pet3D {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.state = "idle"; // 'idle', 'walk', 'celebrate'
    this.speed = 8.0; // units per second
    this.position = new THREE.Vector3(0, 0, 0);
    this.targetPosition = null;
    this.isAutoMoving = false;

    // Control states
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
    };

    // Custom bounds configuration (Islands and bridges coordinates)
    this.bounds = {
      minX: -6,
      maxX: 86,
      minZ: -8,
      maxZ: 8,
    };

    this.initModel();
    this.scene.add(this.group);
    this.setupInputListeners();
  }

  initModel() {
    // Materials for Hippopotamus - Grey/Brown tones
    const skinMaterial = new THREE.MeshStandardMaterial({
      color: 0x6b7280, // Grey-brown skin
      roughness: 0.8,
      metalness: 0.05,
    });
    const bellyMaterial = new THREE.MeshStandardMaterial({
      color: 0x9ca3af, // Lighter belly
      roughness: 0.75,
    });
    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.5,
    });
    const snoutMaterial = new THREE.MeshStandardMaterial({
      color: 0x7c8493, // Darker snout
      roughness: 0.8,
    });

    // 1. Body - Large barrel-shaped (Hippo characteristic)
    this.body = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.9, 1.6),
      skinMaterial,
    );
    this.body.position.y = 0.6;
    this.body.castShadow = true;
    this.body.receiveShadow = true;
    this.group.add(this.body);

    // Underbelly patch - Pink/lighter tone
    const belly = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.35, 1.0),
      bellyMaterial,
    );
    belly.position.set(0, -0.22, 0);
    this.body.add(belly);

    // 2. Head - Large and wide
    this.head = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.75, 0.75),
      skinMaterial,
    );
    this.head.position.set(0, 0.3, 0.7);
    this.head.castShadow = true;
    this.body.add(this.head);

    // Snout - Large rectangular mouth (Hippo characteristic)
    const snout = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.45, 0.5),
      snoutMaterial,
    );
    snout.position.set(0, -0.15, 0.45);
    snout.castShadow = true;
    this.head.add(snout);

    // Nose openings (dual large nostrils)
    const nostrilL = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      blackMat,
    );
    nostrilL.position.set(0.15, 0.1, 0.3);
    snout.add(nostrilL);

    const nostrilR = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      blackMat,
    );
    nostrilR.position.set(-0.15, 0.1, 0.3);
    snout.add(nostrilR);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.12, 8, 8);
    this.eyeLeft = new THREE.Mesh(eyeGeo, blackMat);
    this.eyeLeft.position.set(0.35, 0.15, 0.2);
    this.eyeRight = new THREE.Mesh(eyeGeo, blackMat);
    this.eyeRight.position.set(-0.35, 0.15, 0.2);
    this.head.add(this.eyeLeft);
    this.head.add(this.eyeRight);

    // 3. Ears - Small rounded ears on top (Hippo characteristic)
    const earGeo = new THREE.SphereGeometry(0.12, 8, 8);
    this.earLeft = new THREE.Mesh(earGeo, skinMaterial);
    this.earLeft.position.set(0.35, 0.45, -0.15);
    this.earLeft.scale.set(1, 1.2, 0.8);
    this.earLeft.castShadow = true;
    this.head.add(this.earLeft);

    this.earRight = new THREE.Mesh(earGeo, skinMaterial);
    this.earRight.position.set(-0.35, 0.45, -0.15);
    this.earRight.scale.set(1, 1.2, 0.8);
    this.earRight.castShadow = true;
    this.head.add(this.earRight);

    // 4. Legs - Short and thick (Hippo characteristic)
    const legGeo = new THREE.BoxGeometry(0.25, 0.6, 0.25);

    this.legFL = new THREE.Mesh(legGeo, skinMaterial);
    this.legFL.position.set(0.4, -0.55, 0.5);
    this.legFL.castShadow = true;
    this.body.add(this.legFL);

    this.legFR = new THREE.Mesh(legGeo, skinMaterial);
    this.legFR.position.set(-0.4, -0.55, 0.5);
    this.legFR.castShadow = true;
    this.body.add(this.legFR);

    this.legBL = new THREE.Mesh(legGeo, skinMaterial);
    this.legBL.position.set(0.4, -0.55, -0.5);
    this.legBL.castShadow = true;
    this.body.add(this.legBL);

    this.legBR = new THREE.Mesh(legGeo, skinMaterial);
    this.legBR.position.set(-0.4, -0.55, -0.5);
    this.legBR.castShadow = true;
    this.body.add(this.legBR);

    // Hooves (slight padding)
    const hoofGeo = new THREE.BoxGeometry(0.27, 0.08, 0.27);
    const hooves = [this.legFL, this.legFR, this.legBL, this.legBR];
    hooves.forEach((leg) => {
      const hoof = new THREE.Mesh(hoofGeo, bellyMaterial);
      hoof.position.set(0, -0.32, 0);
      hoof.castShadow = true;
      leg.add(hoof);
    });

    // 5. Tail - Thin whip-like tail with tuft
    this.tail = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, 0.6),
      skinMaterial,
    );
    this.tail.position.set(0, 0.05, -0.85);
    this.tail.rotation.x = -0.2;
    this.tail.castShadow = true;
    this.body.add(this.tail);

    const tailTuft = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      bellyMaterial,
    );
    tailTuft.position.set(0, 0, -0.35);
    tailTuft.scale.set(0.8, 1.2, 1.2);
    this.tail.add(tailTuft);

    // Adjust scale for hippo proportions
    this.group.scale.set(0.85, 0.85, 0.85);
  }

  setupInputListeners() {
    const onKeyDown = (e) => {
      if (this.isAutoMoving) return; // Ignore keys during automatic transitions

      switch (e.key.toLowerCase()) {
        case "arrowup":
        case "w":
          this.keys.forward = true;
          break;
        case "arrowdown":
        case "s":
          this.keys.backward = true;
          break;
        case "arrowleft":
        case "a":
          this.keys.left = true;
          break;
        case "arrowright":
        case "d":
          this.keys.right = true;
          break;
      }
    };

    const onKeyUp = (e) => {
      switch (e.key.toLowerCase()) {
        case "arrowup":
        case "w":
          this.keys.forward = false;
          break;
        case "arrowdown":
        case "s":
          this.keys.backward = false;
          break;
        case "arrowleft":
        case "a":
          this.keys.left = false;
          break;
        case "arrowright":
        case "d":
          this.keys.right = false;
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
  }

  // Auto Walk trigger
  walkTo(x, z) {
    this.targetPosition = new THREE.Vector3(x, 0, z);
    this.isAutoMoving = true;
    this.state = "walk";

    // Reset manual keys
    this.keys = { forward: false, backward: false, left: false, right: false };
  }

  teleportTo(x, z) {
    this.position.set(x, 0, z);
    this.group.position.copy(this.position);
    this.targetPosition = null;
    this.isAutoMoving = false;
    this.state = "celebrate";
    this.celebrateTime = 0.5; // Trigger celebration jump
  }

  update(deltaTime, time) {
    let moveDirection = new THREE.Vector3();

    if (this.isAutoMoving && this.targetPosition) {
      // Auto walk physics
      const direction = new THREE.Vector3().subVectors(
        this.targetPosition,
        this.position,
      );
      const distance = direction.length();

      if (distance < 0.2) {
        // Arrived at destination
        this.position.copy(this.targetPosition);
        this.targetPosition = null;
        this.isAutoMoving = false;
        this.state = "celebrate";
        this.celebrateTime = 0.8; // celebrate for 0.8s

        // Fire custom arrival event
        const event = new CustomEvent("pet-arrived");
        window.dispatchEvent(event);
      } else {
        // Interpolate position
        direction.normalize();
        moveDirection.copy(direction);
        this.position.addScaledVector(moveDirection, this.speed * deltaTime);
        this.state = "walk";
      }
    } else {
      // Manual keyboard control
      if (this.keys.forward) moveDirection.z -= 1;
      if (this.keys.backward) moveDirection.z += 1;
      if (this.keys.left) moveDirection.x -= 1;
      if (this.keys.right) moveDirection.x += 1;

      if (moveDirection.lengthSq() > 0) {
        moveDirection.normalize();

        // Add speed
        this.position.addScaledVector(moveDirection, this.speed * deltaTime);
        this.state = "walk";

        // Check boundaries to prevent falling off the paths/islands
        this.constrainToWalkableArea();
      } else if (this.state !== "celebrate") {
        this.state = "idle";
      }
    }

    // Apply visual coordinates
    this.group.position.copy(this.position);

    // Rotation logic: Face movement direction smoothly
    if (moveDirection.lengthSq() > 0) {
      const targetRotation = Math.atan2(moveDirection.x, moveDirection.z);

      // Handle angle wrapping correctly
      let diff = targetRotation - this.group.rotation.y;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;

      this.group.rotation.y += diff * 0.15;
    }

    // Animate parts based on states
    this.animateBodyParts(deltaTime, time);
  }

  constrainToWalkableArea() {
    // Walkable area constraint:
    // Core islands are positioned at:
    // Island 1 (Home): x = 0, z = 0, radius = 5
    // Island 2 (Skills): x = 20, z = -4, radius = 5.5
    // Island 3 (Projects): x = 40, z = 4, radius = 6
    // Island 4 (Education): x = 60, z = -4, radius = 5.5
    // Island 5 (Contact): x = 80, z = 0, radius = 5

    // Bridges link adjacent islands:
    // Bridge 1-2: Path from x = 0 to 20, linearly connecting z = 0 to z = -4
    // Bridge 2-3: Path from x = 20 to 40, connecting z = -4 to z = 4
    // Bridge 3-4: Path from x = 40 to 60, connecting z = 4 to z = -4
    // Bridge 4-5: Path from x = 60 to 80, connecting z = -4 to z = 0

    // Check if pet is on any island circle
    const islands = [
      { x: 0, z: 0, r: 5.5 },
      { x: 20, z: -4, r: 6 },
      { x: 40, z: 4, r: 6.5 },
      { x: 60, z: -4, r: 6 },
      { x: 80, z: 0, r: 5.5 },
    ];

    let onIsland = false;
    for (const island of islands) {
      const dx = this.position.x - island.x;
      const dz = this.position.z - island.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= island.r) {
        onIsland = true;
        break;
      }
    }

    if (!onIsland) {
      // Check if on any bridge (which has a walkable width of about 1.8 units)
      let onBridge = false;
      const bridgeWidth = 1.6;

      const bridges = [
        { x1: 0, z1: 0, x2: 20, z2: -4 },
        { x1: 20, z1: -4, x2: 40, z2: 4 },
        { x1: 40, z1: 4, x2: 60, z2: -4 },
        { x1: 60, z1: -4, x2: 80, z2: 0 },
      ];

      for (const b of bridges) {
        if (this.position.x >= b.x1 && this.position.x <= b.x2) {
          // Line equation interpolation z = z1 + (x - x1) * (z2 - z1)/(x2 - x1)
          const targetZ =
            b.z1 + ((this.position.x - b.x1) * (b.z2 - b.z1)) / (b.x2 - b.x1);
          if (Math.abs(this.position.z - targetZ) <= bridgeWidth) {
            onBridge = true;
            break;
          }
        }
      }

      if (!onBridge) {
        // Clamp coordinates to the closest boundary
        // First clamp X
        this.position.x = Math.max(
          this.bounds.minX,
          Math.min(this.bounds.maxX, this.position.x),
        );

        // Find closest bridge or island to snap Z
        let closestZ = 0;
        let minDistance = Infinity;

        // Snap Z coordinate based on X to make manual steering extremely forgiving
        for (let i = 0; i < bridges.length; i++) {
          const b = bridges[i];
          if (this.position.x >= b.x1 && this.position.x <= b.x2) {
            closestZ =
              b.z1 + ((this.position.x - b.x1) * (b.z2 - b.z1)) / (b.x2 - b.x1);
            minDistance = 0;
            break;
          }
        }

        if (minDistance === 0) {
          this.position.z = THREE.MathUtils.lerp(
            this.position.z,
            closestZ,
            0.25,
          );
        } else {
          this.position.z = Math.max(
            this.bounds.minZ,
            Math.min(this.bounds.maxZ, this.position.z),
          );
        }
      }
    }
  }

  animateBodyParts(deltaTime, time) {
    if (this.state === "walk") {
      const swingSpeed = 12;
      const angle = Math.sin(time * swingSpeed) * 0.45;

      // Swing legs in diagonal pairs
      this.legFL.rotation.x = angle;
      this.legBR.rotation.x = angle;
      this.legFR.rotation.x = -angle;
      this.legBL.rotation.x = -angle;

      // Bob body and head
      this.body.position.y =
        0.5 + Math.abs(Math.sin(time * swingSpeed * 2)) * 0.08;
      this.head.rotation.x = Math.sin(time * swingSpeed) * 0.05;

      // Wag tail rapidly
      this.tail.rotation.y = Math.sin(time * swingSpeed * 1.5) * 0.3;
      this.tail.rotation.x = -0.3 + Math.sin(time * swingSpeed) * 0.1;

      // Point ears slightly backward due to wind
      this.earLeft.rotation.x = 0.2;
      this.earRight.rotation.x = 0.2;
    } else if (this.state === "celebrate") {
      if (this.celebrateTime === undefined) this.celebrateTime = 0.8;
      this.celebrateTime -= deltaTime;

      // Jump jump and spin!
      const bounce = Math.sin(((0.8 - this.celebrateTime) * Math.PI) / 0.8);
      this.group.position.y = bounce * 1.5;
      this.group.rotation.y += deltaTime * 12;

      // Flail legs
      this.legFL.rotation.x = -0.4;
      this.legFR.rotation.x = -0.4;
      this.legBL.rotation.x = 0.4;
      this.legBR.rotation.x = 0.4;
      this.tail.rotation.x = -1.0;

      if (this.celebrateTime <= 0) {
        this.state = "idle";
        this.group.position.y = 0;
      }
    } else {
      // IDLE state
      // Reset rotations
      this.legFL.rotation.set(0, 0, 0);
      this.legFR.rotation.set(0, 0, 0);
      this.legBL.rotation.set(0, 0, 0);
      this.legBR.rotation.set(0, 0, 0);

      // Gentle breathing bob
      this.body.position.y = 0.5 + Math.sin(time * 2.5) * 0.03;
      this.head.rotation.x = Math.sin(time * 1.2) * 0.02;

      // Wiggle tail slowly
      this.tail.rotation.y = Math.sin(time * 3) * 0.15;
      this.tail.rotation.x = -0.3 + Math.sin(time * 1.5) * 0.05;

      // Twitch ears randomly
      if (Math.sin(time * 5) > 0.95) {
        this.earLeft.rotation.z = -0.1 + Math.sin(time * 20) * 0.15;
      } else {
        this.earLeft.rotation.z = -0.1;
      }
      if (Math.sin(time * 4) < -0.95) {
        this.earRight.rotation.z = 0.1 + Math.sin(time * 22) * 0.15;
      } else {
        this.earRight.rotation.z = 0.1;
      }
    }
  }
}
