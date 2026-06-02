# 🐷 Pet Patrol - Quick Reference Card

## One-Liner Setup

```javascript
// In initEngine():
this.npcManager = new NPCManager(this.scene);
this.petController = new NPCController(this.pet, {
  centerX: 0,
  centerY: 0.5,
  centerZ: 0,
  radius: 3,
  pointCount: 8,
  patrolSpeed: 1.5,
  autoPatrol: true,
});
this.npcManager.register("pet", this.petController);

// In animate():
this.npcManager.updateAll(this.clock.getDelta());
```

---

## Configuration Cheat Sheet

| Option          | Default | Range      | Effect                 |
| --------------- | ------- | ---------- | ---------------------- |
| `patrolSpeed`   | 2.0     | 0.5-4.0    | Faster/slower movement |
| `radius`        | 5       | 1-10       | Patrol area size       |
| `pointCount`    | 8       | 4-16       | Waypoint smoothness    |
| `rotationSpeed` | 0.1     | 0.05-0.5   | Turn speed             |
| `autoPatrol`    | true    | true/false | Start immediately      |
| `showWaypoints` | false   | true/false | Debug visualization    |

---

## Common Commands

```javascript
// Control
petController.startPatrol()       // Start moving
petController.stopPatrol()        // Stop (stand idle)
petController.pausePatrol(3000)   // Pause 3 seconds
petController.interactWith()      // Jump + reaction

// Info
petController.getStatus()         // Status object
petController.getCurrentWaypoint() // Get target Vector3
petController.getWaypoints()      // All waypoints array

// Routes
petController.createCircularRoute({radius: 3, pointCount: 8})
petController.createWaypointRoute([{x:0,y:0.5,z:0}, ...])
```

---

## Preset Configurations

### Small Circle (Cozy)

```javascript
new NPCController(pet, {
  centerX: 0,
  centerY: 0.5,
  centerZ: 0,
  radius: 1.5,
  pointCount: 6,
  patrolSpeed: 0.8,
});
```

### Medium Circle (Balanced) ✅

```javascript
new NPCController(pet, {
  centerX: 0,
  centerY: 0.5,
  centerZ: 0,
  radius: 3,
  pointCount: 8,
  patrolSpeed: 1.5,
});
```

### Large Circle (Exploring)

```javascript
new NPCController(pet, {
  centerX: 0,
  centerY: 0.5,
  centerZ: 0,
  radius: 5,
  pointCount: 12,
  patrolSpeed: 2.5,
});
```

### Custom Waypoints (Visiting Zones)

```javascript
controller.createWaypointRoute([
  { x: 0, y: 0.5, z: 0 }, // Home
  { x: 5, y: 0.5, z: 0 }, // Skills
  { x: -5, y: 0.5, z: 0 }, // Projects
  { x: 0, y: 0.5, z: -5 }, // Education
]);
```

---

## Patrol Route Visualization

### 8-Point Circular (Octagon)

```
      N
      ↑
  NW  │  NE
    \ │ /
W ←   \│/   → E
    / │ \
  SW  │  SE
      ↓
      S
```

### 6-Point Circular (Hexagon)

```
      N
      ↑
   NW   NE
    \   /
W ←  \ /  → E
    /   \
   SW   SE
      ↓
      S
```

---

## Debug Checklist

| Problem                         | Solution                                      |
| ------------------------------- | --------------------------------------------- |
| Pet not moving                  | `petController.startPatrol()`                 |
| Pet jumpy                       | Decrease `patrolSpeed`                        |
| Pet moving in circles wrong way | Check `pointCount` is > 3                     |
| Waypoints not showing           | Set `showWaypoints: true`                     |
| Pet ignores clicks              | Check `registerClickableObject()`             |
| Pet teleports between waypoints | Increase `patrolSpeed` or `waypointThreshold` |

---

## Event Flow

```
1. petController.update(deltaTime)
   ↓
2. Calculate distance to waypoint
   ↓
3. Move toward waypoint (if far)
   ↓
4. Rotate to face direction
   ↓
5. Check if reached waypoint
   ↓
6. If yes → Schedule idle animation
   ↓
7. Move to next waypoint
   ↓
8. Loop back to 1
```

---

## Performance Tips

- ✅ Use 8-12 waypoints for smooth motion
- ✅ Set `patrolSpeed` to 1.5-2.0 for natural movement
- ⚠️ Avoid `showWaypoints: true` in production
- ✅ Use `pausePatrol()` instead of `stopPatrol()` for temporary stops
- ✅ Only `updateAll()` once per frame

---

## HTML Integration Example

```html
<!-- Control Buttons -->
<div id="pet-controls">
  <button onclick="app.petController.pausePatrol()">⏸ Pause</button>
  <button onclick="app.petController.startPatrol()">▶ Resume</button>
  <button onclick="app.petController.interactWith()">🤗 Pet Interact</button>
</div>

<!-- Status Display -->
<div id="pet-status">
  <p>Status: <span id="pet-state">idle</span></p>
  <p>Waypoint: <span id="pet-waypoint">1/8</span></p>
</div>

<script>
  setInterval(() => {
    const status = app.petController?.getStatus();
    if (status) {
      document.getElementById("pet-state").textContent = status.currentState;
      document.getElementById("pet-waypoint").textContent =
        `${status.currentWaypoint + 1}/${status.totalWaypoints}`;
    }
  }, 500);
</script>
```

---

## State Diagram

```
                    ┌─────────────────────┐
                    │   START PATROL      │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
              ┌────→│    MOVING STATE     │←──────┐
              │     └──────────┬──────────┘       │
              │                │                  │
     [Close to]          [Far from]       [Pause ends]
     [waypoint]          [waypoint]           │
              │                │               │
              ▼                ▼               │
     ┌────────────────┐  ┌──────────────┐     │
     │  IDLE STATE    │  │PAUSE STATE   │─────┘
     │ (schedule anim)│  └──────────────┘
     └────────┬───────┘
              │
         [Advance to]
         [next waypoint]
              │
              └──────→ Back to MOVING STATE
```

---

## Migration Checklist

If upgrading from old pet system:

- [ ] Remove old patrol code from animate()
- [ ] Import NPCController
- [ ] Create npcManager
- [ ] Initialize petController
- [ ] Add npcManager.updateAll()
- [ ] Test movement
- [ ] Adjust speeds/radius
- [ ] Test interactions
- [ ] Remove old pet.position updates

---

## Performance Metrics

Expected performance on standard devices:

- Single pet patrol: < 1ms per frame
- 5 NPCs patrolling: < 2ms per frame
- 10 NPCs patrolling: < 4ms per frame

---

## Pro Tips

1. 🎯 **Smooth Turns**: Use `rotationSpeed: 0.2` for cinematic camera-following pets
2. 🚀 **Fast Patrol**: Set `pointCount: 4` + `patrolSpeed: 3` for action feel
3. 🧘 **Zen Mode**: Use `radius: 1` + `patrolSpeed: 0.5` for calming effect
4. 🎬 **Camera Follow**: Pause patrol when camera animates to zone
5. 🔊 **Audio**: Play footstep sounds when `state === "walking"`
6. ✨ **Effects**: Add particle trail using current waypoint position
7. 🎮 **Gamify**: Award points for clicking pet during patrol
8. 🌙 **Dynamic**: Change patrol route based on time of day

---

## Frequently Asked

**Q: How to make pet faster/slower?**
A: Change `patrolSpeed` (0.5 slow, 3.0 fast)

**Q: How to make patrol tighter/wider?**
A: Change `radius` (1.5 tight, 5 wide)

**Q: How to make patrol smoother?**
A: Increase `pointCount` (12+ waypoints)

**Q: How to stop pet at specific location?**
A: Use custom waypoints, or `pausePatrol()`

**Q: Can I have multiple pets?**
A: Yes! Register each with NPCManager

**Q: Does patrol affect performance?**
A: Negligible (< 1ms per pet per frame)

---

## Full File List

- ✅ `js/npc-controller.js` - Core system
- ✅ `PET_PATROL_INTEGRATION.js` - Integration guide
- ✅ `NPC_PATROL_GUIDE.md` - Detailed guide (this file)
- ✅ `NPC_PATROL_QUICK_REFERENCE.md` - This cheat sheet
- 📝 Update `js/app.js` - Add initialization & update call

---

That's it! Your pet is now ready to patrol! 🎉🐷
