import * as THREE from "three";
import { Pet3D } from "./pet3d.js";
import { createWorld } from "./world.js";
import { cvData } from "./data.js";
import { MouseControls } from "./mouse-controls-simple.js";

class Application {
  constructor() {
    this.canvas = document.getElementById("webgl-canvas");
    this.loader = document.getElementById("loader");
    this.loaderBar = document.getElementById("loaderBar");
    this.activeZoneName = document.getElementById("active-zone-name");
    this.weatherText = document.getElementById("weather-text");
    this.weatherIcon = document.querySelector(".weather-icon");

    this.activeZone = "home";
    this.clock = new THREE.Clock();

    // Progress simulation for loaders
    this.initProgress = 0;
    this.simulateLoading();
  }

  simulateLoading() {
    const interval = setInterval(() => {
      this.initProgress += Math.random() * 15;
      if (this.initProgress >= 100) {
        this.initProgress = 100;
        clearInterval(interval);
        this.loaderBar.style.width = "100%";

        // Initialize engine
        setTimeout(() => {
          this.initEngine();
        }, 400);
      } else {
        this.loaderBar.style.width = `${Math.floor(this.initProgress)}%`;
      }
    }, 80);
  }

  initEngine() {
    // 1. Scene, Camera, Renderer setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0e17);
    this.scene.fog = new THREE.FogExp2(0x0a0e17, 0.018);

    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 2. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);

    // Directional Sun light
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
    this.sunLight.position.set(10, 20, 15);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 40;
    this.sunLight.shadow.camera.left = -15;
    this.sunLight.shadow.camera.right = 15;
    this.sunLight.shadow.camera.top = 15;
    this.sunLight.shadow.camera.bottom = -15;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    // Dynamic Spotlight for highlighting the active island
    this.activeSpotlight = new THREE.SpotLight(
      0x10b981,
      15,
      18,
      Math.PI / 4,
      0.5,
      1,
    );
    this.activeSpotlight.position.set(0, 8, 0);
    this.activeSpotlight.castShadow = true;
    this.scene.add(this.activeSpotlight);

    // 3. Create World & Pet
    this.world = createWorld(this.scene);
    this.pet = new Pet3D(this.scene);

    // Put pet on the first island's mat
    this.pet.teleportTo(1.5, 1.5);
    this.camera.position.set(0, 7, 12);
    this.cameraTarget = new THREE.Vector3(0, 0, 0);

    // Initialize Mouse Controls
    this.mouseControls = new MouseControls(this.camera, this.renderer);

    // 4. Input & UI Listeners
    this.setupUIHandlers();
    this.setupResizeHandler();

    // 5. Start Loop
    this.clock.getDelta(); // reset clock
    this.animate();

    // Fade out loader
    this.loader.classList.add("fade-out");
    this.showAlert("Chào mừng đến với Hành trình của Phạm Đoàn Tony Quyền!");
  }

  setupResizeHandler() {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  setupUIHandlers() {
    // Fast travel navigation bar clicks
    const navItems = document.querySelectorAll(".nav-item");
    navItems.forEach((item) => {
      item.addEventListener("click", () => {
        const targetZone = item.getAttribute("data-target");
        this.navigateToZone(targetZone);
      });
    });

    // Event listener when pet completes automatic travel
    window.addEventListener("pet-arrived", () => {
      const currentZone = this.checkCurrentZone();
      this.activateZoneUI(currentZone);
      this.showAlert(`Bạn đã đặt chân tới ${cvData.zones[currentZone].name}!`);
    });

    // Keyboard navigation guide toggle
    const guideToggle = document.querySelector(".guide-toggle");
    const guideContent = document.querySelector(".guide-content");
    guideToggle.addEventListener("click", () => {
      guideContent.style.display =
        guideContent.style.display === "none" || !guideContent.style.display
          ? "flex"
          : "none";
    });

    // Contact form submission
    const contactForm = document.getElementById("contact-form");
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("contact-name").value;
      const email = document.getElementById("contact-email").value;
      const message = document.getElementById("contact-message").value;

      // Validate inputs
      if (!name || !email || !message) {
        this.showAlert("❌ Vui lòng điền đầy đủ tất cả thông tin!");
        return;
      }

      // Show loading state
      const submitBtn = contactForm.querySelector(".submit-btn");
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...';

      try {
        // Send email via backend server
        const response = await fetch("http://localhost:3000/api/send-email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, email, message }),
        });

        const data = await response.json();

        if (data.success) {
          this.showAlert(
            `✅ Cảm ơn ${name}! Tin nhắn của bạn đã được gửi thành công đến Tony Quyền.`,
          );
          contactForm.reset();
        } else {
          this.showAlert(`❌ Lỗi: ${data.error}`);
        }
      } catch (error) {
        console.error("Error sending email:", error);
        this.showAlert(
          `❌ Lỗi kết nối. Đảm bảo server đang chạy tại http://localhost:3000`,
        );
      } finally {
        // Restore button state
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });

    // Project links within the project list card
    cvData.projects.forEach((p) => {
      const btn = document.getElementById(`btn-project-${p.id}`);
      if (btn) {
        btn.addEventListener("click", () => {
          // Send pet to the project chest
          const chest = this.world.chests.find((c) => c.id === p.id);
          if (chest) {
            this.pet.walkTo(chest.x, chest.z);
            this.openProjectDrawer(p);
          }
        });
      }
    });

    // Close project drawer button
    const closeDrawer = document.getElementById("close-drawer");
    const drawer = document.getElementById("project-drawer");
    closeDrawer.addEventListener("click", () => {
      drawer.classList.remove("active");
    });
  }

  navigateToZone(zoneName) {
    const island = this.world.islands.find((isl) => isl.name === zoneName);
    if (island) {
      // Auto walk to island center
      this.pet.walkTo(island.x, island.z);
      // Instant card switch for speed UX
      this.activateZoneUI(zoneName);
    }
  }

  activateZoneUI(zoneName) {
    if (this.activeZone === zoneName) return;
    this.activeZone = zoneName;

    // 1. Highlight navigation link
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.toggle(
        "active",
        item.getAttribute("data-target") === zoneName,
      );
    });

    // 2. Animate cards (Fade out old, fade in new)
    const oldCard = document.querySelector(".cv-card.active");
    const newCard = document.getElementById(`card-${zoneName}`);

    if (oldCard) {
      oldCard.classList.remove("active");
    }
    if (newCard) {
      newCard.classList.add("active");
    }

    // 3. Update weather / HUD banner
    const config = cvData.zones[zoneName];
    this.activeZoneName.textContent = config.name;
    this.activeZoneName.style.color = config.color;
    this.weatherText.textContent = config.weather;

    // Swap weather icon color and type
    this.weatherIcon.className = `fa-solid ${config.icon} weather-icon`;
    this.weatherIcon.style.color = config.color;

    // 4. Update scene spotlight properties
    const island = this.world.islands.find((i) => i.name === zoneName);
    if (island) {
      gsap.to(this.activeSpotlight.position, {
        x: island.x,
        z: island.z,
        duration: 1.0,
        ease: "power2.out",
      });
      gsap.to(this.activeSpotlight.color, {
        r: new THREE.Color(config.color).r,
        g: new THREE.Color(config.color).g,
        b: new THREE.Color(config.color).b,
        duration: 0.8,
      });
    }
  }

  showAlert(message) {
    const alertBox = document.getElementById("game-alert");
    const alertMsg = document.getElementById("alert-message");

    alertMsg.textContent = message;
    alertBox.classList.add("show");

    // Hide after 3 seconds
    if (this.alertTimeout) clearTimeout(this.alertTimeout);
    this.alertTimeout = setTimeout(() => {
      alertBox.classList.remove("show");
    }, 3000);
  }

  openProjectDrawer(proj) {
    const drawer = document.getElementById("project-drawer");
    const content = drawer.querySelector(".drawer-content");

    content.innerHTML = `
            <div class="drawer-header">
                <h3>${proj.title}</h3>
                <span class="tag tech-tag">${proj.role}</span>
            </div>
            <div class="drawer-meta">
                ${proj.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
            </div>
            <div class="drawer-media" style="background-image: ${proj.imageGradient}">
                <!-- Visual Placeholder with text inside -->
                <div style="position:absolute; bottom:12px; left:12px; font-family:var(--font-pixel); font-size:10px; color:#fff;">
                    CODE REPOSITORY &bull; 3D NODE
                </div>
            </div>
            <p class="drawer-desc">${proj.desc}</p>
            <div class="drawer-btn-group">
                <a href="${proj.github}" target="_blank" class="btn-secondary btn-github">
                    <i class="fa-brands fa-github"></i> GitHub Repo
                </a>
                <a href="${proj.link}" target="_blank" class="btn-secondary btn-visit">
                    <i class="fa-solid fa-up-right-from-square"></i> Xem Live Demo
                </a>
            </div>
        `;

    drawer.classList.add("active");
  }

  checkCurrentZone() {
    // Check which island the pet is closest to
    let closestZoneName = "home";
    let minDist = Infinity;

    this.world.islands.forEach((island) => {
      const dx = this.pet.position.x - island.x;
      const dz = this.pet.position.z - island.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < minDist) {
        minDist = dist;
        closestZoneName = island.name;
      }
    });

    return closestZoneName;
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const deltaTime = Math.min(this.clock.getDelta(), 0.1); // Cap delta to prevent extreme jumps on focus loss
    const time = this.clock.getElapsedTime();

    // 1. Update Pet physics and animations
    this.pet.update(deltaTime, time);

    // 2. Update Camera with Mouse Controls
    this.mouseControls.update(this.pet.position);
    this.cameraTarget.copy(this.pet.position);
    this.cameraTarget.y += 0.8; // look slightly above feet

    // Update sun position slightly to keep light centered
    this.sunLight.position.set(
      this.pet.position.x + 10,
      20,
      this.pet.position.z + 15,
    );

    // 3. Animate static assets (gears, books)
    this.world.gears.forEach((gear) => {
      gear.mesh.rotation.y += gear.speed * deltaTime;
    });

    this.world.books.forEach((book) => {
      book.mesh.position.y =
        book.baseY + Math.sin(time * book.bobSpeed + book.seed) * 0.15;
      book.mesh.rotation.y += book.rotSpeed * deltaTime;
      book.mesh.rotation.z = Math.sin(time + book.seed) * 0.05;
    });

    // 4. Animate Chest lids based on proximity to the pet
    this.world.chests.forEach((chest) => {
      const dx = this.pet.position.x - chest.x;
      const dz = this.pet.position.z - chest.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < 1.8) {
        if (!chest.isOpen) {
          chest.isOpen = true;
          this.showAlert(
            `Bạn đã tìm thấy rương chứa ${cvData.projects.find((p) => p.id === chest.id).title}!`,
          );
          // Open project details automatically
          this.openProjectDrawer(
            cvData.projects.find((p) => p.id === chest.id),
          );
        }
        chest.targetRotation = -1.6; // Open lid angle
      } else {
        if (chest.isOpen) {
          chest.isOpen = false;
        }
        chest.targetRotation = 0; // Close lid angle
      }

      // Interpolate lid angle smoothly
      chest.lid.rotation.x +=
        (chest.targetRotation - chest.lid.rotation.x) * 0.1;
    });

    // 5. Update Ambient Background Particles (Leaves/Neon bits)
    if (this.world.particles) {
      const p = this.world.particles;
      const positions = p.system.geometry.attributes.position.array;
      const colors = p.system.geometry.attributes.color.array;

      const activeConfig = cvData.zones[this.activeZone];
      const targetColor = new THREE.Color(activeConfig.color);

      for (let i = 0; i < p.count; i++) {
        // Apply velocities
        positions[i * 3] += p.velocities[i].x * deltaTime;
        positions[i * 3 + 1] += p.velocities[i].y * deltaTime;
        positions[i * 3 + 2] += p.velocities[i].z * deltaTime;

        // Reset position if fell down/out of range
        if (positions[i * 3 + 1] < -2) {
          positions[i * 3] = this.pet.position.x + (Math.random() - 0.5) * 40;
          positions[i * 3 + 1] = 8 + Math.random() * 4;
          positions[i * 3 + 2] =
            this.pet.position.z + (Math.random() - 0.5) * 20;
        }

        // Interpolate particle color towards the target zone theme color
        colors[i * 3] += (targetColor.r - colors[i * 3]) * 0.05;
        colors[i * 3 + 1] += (targetColor.g - colors[i * 3 + 1]) * 0.05;
        colors[i * 3 + 2] += (targetColor.b - colors[i * 3 + 2]) * 0.05;
      }

      p.system.geometry.attributes.position.needsUpdate = true;
      p.system.geometry.attributes.color.needsUpdate = true;
    }

    // 6. Monitor keyboard inputs to switch zone UI when walking manually
    if (!this.pet.isAutoMoving) {
      const currentZone = this.checkCurrentZone();
      this.activateZoneUI(currentZone);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

// Start application on page load
window.addEventListener("DOMContentLoaded", () => {
  new Application();
});
