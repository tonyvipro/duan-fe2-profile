# 🐷 Pet Patrol & NPC AI System Guide

## Overview

Hệ thống này cho phép Pet (và các NPC khác) tự động tuần tra theo các tuyến đường được định nghĩa, làm cho hòn đảo nhìn sống động hơn.

---

## 📦 Files Created

### 1. **js/npc-controller.js**

- `NPCController` class - Quản lý hành vi một NPC
- `NPCManager` class - Quản lý nhiều NPCs

### 2. **PET_PATROL_INTEGRATION.js**

- Integration examples
- Complete code snippets
- Configuration options

---

## 🚀 Quick Start (3 bước)

### Bước 1: Import NPCController

```javascript
import { NPCController, NPCManager } from "./npc-controller.js";
```

### Bước 2: Initialize trong initEngine()

```javascript
initEngine() {
  // ... existing code ...

  // ✅ ADD THIS:
  this.npcManager = new NPCManager(this.scene);
  this.petController = new NPCController(this.pet, {
    centerX: 0, centerY: 0.5, centerZ: 0,
    radius: 3,
    pointCount: 8,
    patrolSpeed: 1.5,
    autoPatrol: true,
    showWaypoints: false
  });

  this.npcManager.register("pet", this.petController);
}
```

### Bước 3: Update trong animate loop

```javascript
animate() {
  const deltaTime = this.clock.getDelta();

  // ✅ ADD THIS:
  this.npcManager.updateAll(deltaTime);

  // ... render scene ...
}
```

Done! Pet sẽ tự động tuần tra! 🎉

---

## ⚙️ Configuration Options

### **Patrol Route**

```javascript
new NPCController(pet, {
  // Circular route (simple)
  centerX: 0,
  centerY: 0.5,
  centerZ: 0,
  radius: 3, // Patrol radius in units
  pointCount: 8, // Waypoints in circle (8 = octagon)

  // OR: Waypoint route (custom)
  // After initialization:
  // controller.createWaypointRoute([
  //   {x: 0, y: 0.5, z: 0},
  //   {x: 2, y: 0.5, z: 2},
  //   {x: -2, y: 0.5, z: 2}
  // ])
});
```

### **Movement**

```javascript
new NPCController(pet, {
  patrolSpeed: 1.5, // Units/second (default 2.0)
  rotationSpeed: 0.1, // Rotation speed (default 0.1)
  waypointThreshold: 0.5, // Distance before next waypoint (default 0.5)
});
```

### **Animation**

```javascript
new NPCController(pet, {
  idleAnimations: ["idle", "look", "wiggle"], // When at waypoint
  interactionRadius: 3, // Reaction distance
});
```

### **Behavior**

```javascript
new NPCController(pet, {
  autoPatrol: true, // Start automatically
  showWaypoints: false, // Debug: show route visually
  onInteraction: () => {
    // Callback when clicked
    console.log("Pet interacted!");
  },
});
```

---

## 🎮 Control Methods

### Start/Stop Patrol

```javascript
// Start patrolling
this.petController.startPatrol();

// Stop patrolling (stand idle)
this.petController.stopPatrol();

// Pause for 3 seconds then resume
this.petController.pausePatrol(3000);
```

### Interaction

```javascript
// Trigger reaction (pause + animation + jump)
this.petController.interactWith();

// Play celebration jump
this.petController.celebrationAnimation();
```

### Get Information

```javascript
// Get current status
const status = this.petController.getStatus();
console.log(status);
// Output:
// {
//   isPatrolling: true,
//   currentState: "walking",
//   currentWaypoint: 3,
//   totalWaypoints: 8,
//   patrolSpeed: 1.5
// }

// Get waypoints
const waypoints = this.petController.getWaypoints();

// Get current waypoint target
const current = this.petController.getCurrentWaypoint(); // Vector3
```

---

## 📍 Patrol Route Types

### Type 1: Circular Patrol (Simple)

```javascript
new NPCController(pet, {
  centerX: 0,
  centerY: 0.5,
  centerZ: 0,
  radius: 3,
  pointCount: 8,
});
```

✅ Easiest to set up  
✅ Perfect for home island  
⚠️ Less customizable

```
    N
    ↑
W ← + → E
    ↓
    S

8 waypoints = smooth circle
```

### Type 2: Waypoint Route (Custom)

```javascript
const controller = new NPCController(pet, { patrolSpeed: 1.5 });

controller.createWaypointRoute([
  { x: 0, y: 0.5, z: 0 }, // Center
  { x: 2, y: 0.5, z: 2 }, // NE corner
  { x: 0, y: 0.5, z: 4 }, // North
  { x: -2, y: 0.5, z: 2 }, // NW corner
  { x: -2, y: 0.5, z: -2 }, // SW corner
  { x: 0, y: 0.5, z: -4 }, // South
  { x: 2, y: 0.5, z: -2 }, // SE corner
]);
```

✅ Fully customizable  
✅ Can visit specific locations  
⚠️ More setup required

### Type 3: Figure-8 Pattern

```javascript
const waypoints = [];
const radius = 2;

// First circle (left)
for (let i = 0; i < 6; i++) {
  const angle = (i / 6) * Math.PI * 2;
  waypoints.push({
    x: -radius + Math.cos(angle) * (radius * 0.5),
    y: 0.5,
    z: Math.sin(angle) * (radius * 0.5),
  });
}

// Second circle (right)
for (let i = 0; i < 6; i++) {
  const angle = (i / 6) * Math.PI * 2;
  waypoints.push({
    x: radius + Math.cos(angle) * (radius * 0.5),
    y: 0.5,
    z: Math.sin(angle) * (radius * 0.5),
  });
}

controller.createWaypointRoute(waypoints);
```

---

## 🎯 Use Cases

### Use Case 1: Pet Stays Near Player

```javascript
new NPCController(pet, {
  centerX: 0,
  centerY: 0.5,
  centerZ: 0,
  radius: 1.5, // Small circle
  pointCount: 6, // Fewer waypoints
  patrolSpeed: 0.8, // Slow
});
```

### Use Case 2: Pet Explores Island

```javascript
new NPCController(pet, {
  centerX: 0,
  centerY: 0.5,
  centerZ: 0,
  radius: 5, // Large circle
  pointCount: 12, // Many waypoints
  patrolSpeed: 2.5, // Fast
});
```

### Use Case 3: Pet Visits Specific Zones

```javascript
controller.createWaypointRoute([
  // Home
  { x: 0, y: 0.5, z: 0 },
  // Workshop (Skills area)
  { x: 5, y: 0.5, z: 0 },
  // Valley (Projects area)
  { x: -5, y: 0.5, z: 0 },
  // Tower (Education area)
  { x: 0, y: 0.5, z: -5 },
  // Back home
  { x: 0, y: 0.5, z: 0 },
]);
```

### Use Case 4: Pet Guards a Location

```javascript
new NPCController(pet, {
  centerX: 3, // Near mailbox
  centerY: 0.5,
  centerZ: 3,
  radius: 1, // Small patrol area
  pointCount: 4, // Square patrol
  patrolSpeed: 1, // Steady pace
});
```

---

## 🎬 Animation States

### Pet States

- **idle** - Standing still at waypoint
- **walking** - Moving to next waypoint
- **interacting** - Reacting to player click
- **celebrating** - Jump animation

### Idle Animations

These play randomly while waiting at waypoints:

```javascript
idleAnimations: [
  "idle", // Default standing pose
  "look", // Look around
  "wiggle", // Wiggle body
  "sniff", // Sniff ground
  "scratch", // Scratch
];
```

---

## 🔧 Advanced Features

### Debug Waypoints

Visualize patrol route:

```javascript
new NPCController(pet, {
  showWaypoints: true, // Green spheres + lines
});
```

Shows:

- 🟢 Green spheres at each waypoint
- 🟢 Green lines connecting waypoints
- Helps debug patrol routes

### On Interaction Callback

Custom function when pet is clicked:

```javascript
new NPCController(pet, {
  onInteraction: () => {
    console.log("Pet was clicked!");
    // Play sound?
    // Add effect?
    // Update score?
  },
});
```

### Multiple NPCs

```javascript
const npcManager = new NPCManager(scene);

// Pet
const petController = new NPCController(pet, {...});
npcManager.register("pet", petController);

// Other NPCs
const npc1 = new NPCController(otherNPC, {...});
npcManager.register("npc1", npc1);

// Update all in loop
npcManager.updateAll(deltaTime);
```

---

## 📊 Configuration Presets

### Small Island (Cozy Feel)

```javascript
radius: 2,
pointCount: 6,
patrolSpeed: 0.8,
rotationSpeed: 0.1
```

### Medium Island (Balanced)

```javascript
radius: 3,
pointCount: 8,
patrolSpeed: 1.5,
rotationSpeed: 0.15
```

### Large Island (Exploration)

```javascript
radius: 5,
pointCount: 12,
patrolSpeed: 2.5,
rotationSpeed: 0.2
```

### Fast-Paced (Action)

```javascript
radius: 4,
pointCount: 4,    // Fewer waypoints = faster turns
patrolSpeed: 3.0,
rotationSpeed: 0.3
```

---

## 🐛 Troubleshooting

### Pet not moving?

```javascript
// 1. Check if patrol is active
console.log(petController.isPatrolling);

// 2. Check status
console.log(petController.getStatus());

// 3. Start patrol manually
petController.startPatrol();
```

### Pet stuck at waypoint?

```javascript
// Increase waypoint threshold
waypointThreshold: 1.0; // Was 0.5
```

### Pet moving too fast/slow?

```javascript
// Adjust speed
patrolSpeed: 2.0; // Units/second
```

### Pet rotates incorrectly?

```javascript
// Adjust rotation speed
rotationSpeed: 0.2; // Radians/second
```

### Waypoints not visible?

```javascript
// Enable debug mode
showWaypoints: true;

// But also set:
// In npc-controller.js, line 99-101:
// if (!this.showWaypoints) return; // REMOVE THIS LINE
```

---

## 🎨 Visual Effects

### Add Trail Behind Pet

```javascript
// In animate loop after npcManager.updateAll():
if (this.petController.currentState === "walking") {
  createParticleTrail(this.pet.mesh.position);
}
```

### Add Shadow Beneath Pet

```javascript
// Create shadow on ground
const shadowGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.01);
const shadowMaterial = new THREE.MeshBasicMaterial({
  color: 0x000000,
  transparent: true,
  opacity: 0.3,
});
const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);

// Position under pet
shadow.position.copy(pet.position);
shadow.position.y = 0.01; // Just above ground
```

### Add Glow to Current Waypoint

```javascript
// Highlight current waypoint
const currentWaypoint = petController.getCurrentWaypoint();
const glow = createGlowMesh(currentWaypoint);
scene.add(glow);
```

---

## 📋 Complete Integration Checklist

- [ ] Create `js/npc-controller.js`
- [ ] Import NPCController in app.js
- [ ] Create NPCManager in constructor
- [ ] Initialize petController in initEngine()
- [ ] Register pet with npcManager
- [ ] Add npcManager.updateAll() in animate loop
- [ ] Test pet movement
- [ ] Configure optimal patrol speed/radius
- [ ] Add interaction callback
- [ ] Test pet clicking

---

## 🚀 Next Steps

1. **Polish Movement** - Add easing to waypoint transitions
2. **Sound Effects** - Add footstep sounds during patrol
3. **Facial Animations** - Add head turning while looking around
4. **Multiple Pets** - Add guardian pets at different zones
5. **Dynamic Routes** - Change patrol route based on time/events
6. **Pathfinding** - Use A\* algorithm for terrain avoidance

---

## 📞 API Reference

### NPCController Methods

```javascript
// Patrol control
startPatrol();
stopPatrol();
pausePatrol(duration);

// Route management
createCircularRoute(options);
createWaypointRoute(waypoints);

// Interaction
interactWith();
celebrationAnimation();
playIdleAnimation();

// Getters
getStatus();
getCurrentWaypoint();
getWaypoints();
getNextWaypointIndex();
```

### NPCManager Methods

```javascript
register(name, controller);
unregister(name);
getNPC(name);
getAll();
getCount();
updateAll(deltaTime);
startAllPatrols();
stopAllPatrols();
```

---

Good luck with your pet patrol system! 🐷✨
