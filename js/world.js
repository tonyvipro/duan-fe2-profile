import * as THREE from 'three';

export function createWorld(scene) {
    const worldElements = {
        gears: [],
        chests: [],
        books: [],
        particles: null,
        islands: []
    };

    // Shared materials
    const islandMaterials = {
        home: new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8, metalness: 0.1 }), // Green
        skills: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.8 }), // Cyber dark
        projects: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.9, metalness: 0.05 }), // Forest green
        education: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7, metalness: 0.2 }), // Stone grey
        contact: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9, metalness: 0.1 }) // Sand/Wood
    };

    const sideMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
    const neonCyanMat = new THREE.MeshStandardMaterial({ 
        color: 0x06b6d4, 
        emissive: 0x0891b2, 
        emissiveIntensity: 0.8,
        metalness: 0.9
    });
    const neonMagentaMat = new THREE.MeshStandardMaterial({
        color: 0xd946ef,
        emissive: 0xa21caf,
        emissiveIntensity: 0.8
    });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 });

    // Helper to create a basic floating island (cylinder base + top grass/dirt layer)
    function buildIsland(x, z, radius, mainMaterial, name) {
        const islandGroup = new THREE.Group();
        islandGroup.position.set(x, -1, z);

        // Top cap (thin cylinder)
        const topGeo = new THREE.CylinderGeometry(radius, radius, 0.4, 32);
        const topMesh = new THREE.Mesh(topGeo, mainMaterial);
        topMesh.position.y = 0.8;
        topMesh.receiveShadow = true;
        islandGroup.add(topMesh);

        // Underbody (tapered cylinder going down)
        const bodyGeo = new THREE.CylinderGeometry(radius, radius * 0.7, 1.6, 32);
        const bodyMesh = new THREE.Mesh(bodyGeo, sideMat);
        bodyMesh.position.y = -0.2;
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        islandGroup.add(bodyMesh);

        // Little floating side rocks
        const rockGeo = new THREE.DodecahedronGeometry(0.3, 0);
        for(let i=0; i<3; i++) {
            const rock = new THREE.Mesh(rockGeo, sideMat);
            const angle = (i * Math.PI * 2) / 3;
            rock.position.set(
                Math.cos(angle) * (radius + 0.8),
                -1.2 + Math.random() * 0.5,
                Math.sin(angle) * (radius + 0.8)
            );
            rock.scale.setScalar(0.7 + Math.random()*0.5);
            islandGroup.add(rock);
        }

        scene.add(islandGroup);
        worldElements.islands.push({ name, x, z, radius, group: islandGroup });
        return islandGroup;
    }

    // --- ISLAND 1: ĐẢO KHỞI HÀNH (HOME) ---
    const islandHome = buildIsland(0, 0, 5.5, islandMaterials.home, 'home');
    
    // Add a small cozy house
    const houseGroup = new THREE.Group();
    houseGroup.position.set(-2, 1, -2);
    houseGroup.rotation.y = 0.5;

    const walls = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.8), new THREE.MeshStandardMaterial({ color: 0xfef08a }));
    walls.position.y = 0.7;
    walls.castShadow = true;
    walls.receiveShadow = true;
    houseGroup.add(walls);

    // Double slope roof (Red boxes rotated)
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.2), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    roofL.position.set(0.48, 1.7, 0);
    roofL.rotation.z = -0.5;
    roofL.castShadow = true;
    houseGroup.add(roofL);

    const roofR = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.2), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    roofR.position.set(-0.48, 1.7, 0);
    roofR.rotation.z = 0.5;
    roofR.castShadow = true;
    houseGroup.add(roofR);

    // Door
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.05), woodMat);
    door.position.set(0, 0.45, 0.91);
    houseGroup.add(door);

    // Window
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.05), new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x3b82f6, emissiveIntensity: 0.3 }));
    win.position.set(0.5, 0.8, 0.91);
    houseGroup.add(win);

    islandHome.add(houseGroup);

    // Add trees to Island 1
    function addTree(parent, x, z, scale = 1.0) {
        const tree = new THREE.Group();
        tree.position.set(x, 1, z);
        tree.scale.setScalar(scale);

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.0, 8), woodMat);
        trunk.position.y = 0.5;
        trunk.castShadow = true;
        tree.add(trunk);

        // Stacked low-poly foliage
        for(let i=0; i<3; i++) {
            const fol = new THREE.Mesh(new THREE.ConeGeometry(0.8 - i*0.15, 0.9, 6), leafMat);
            fol.position.y = 1.0 + i*0.5;
            fol.castShadow = true;
            tree.add(fol);
        }
        parent.add(tree);
    }
    addTree(islandHome, 2, -2, 1.2);
    addTree(islandHome, 3.2, 0, 0.9);
    addTree(islandHome, -3, 2, 1.1);

    // Cute dog mat
    const petMat = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
    petMat.position.set(1.5, 1, 1.5);
    islandHome.add(petMat);


    // --- ISLAND 2: XƯỞNG KỸ NĂNG (SKILLS) ---
    const islandSkills = buildIsland(20, -4, 6, islandMaterials.skills, 'skills');

    // Cyber gear assembly
    const gearCenter = new THREE.Group();
    gearCenter.position.set(0, 1.6, 0);
    islandSkills.add(gearCenter);

    function createGear(radius, thickness, teethCount, material) {
        const gearGroup = new THREE.Group();
        // Core cylinder
        const core = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.8, radius * 0.8, thickness, 16), sideMat);
        core.rotation.x = Math.PI / 2;
        gearGroup.add(core);

        // Central axis
        const axis = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, thickness * 1.2, 8), material);
        axis.rotation.x = Math.PI / 2;
        gearGroup.add(axis);

        // Teeth
        const toothWidth = (Math.PI * 2 * radius) / (teethCount * 2);
        for(let i=0; i<teethCount; i++) {
            const tooth = new THREE.Mesh(new THREE.BoxGeometry(toothWidth, thickness, radius * 0.4), material);
            const angle = (i * Math.PI * 2) / teethCount;
            tooth.position.set(Math.cos(angle) * radius * 0.9, 0, Math.sin(angle) * radius * 0.9);
            tooth.rotation.y = -angle;
            gearGroup.add(tooth);
        }
        return gearGroup;
    }

    const mainGear = createGear(1.5, 0.3, 10, neonCyanMat);
    mainGear.position.set(0, 0, 0);
    gearCenter.add(mainGear);
    worldElements.gears.push({ mesh: mainGear, speed: 0.6 });

    const sideGearL = createGear(0.8, 0.25, 6, neonMagentaMat);
    sideGearL.position.set(-2, 0.4, -0.5);
    gearCenter.add(sideGearL);
    worldElements.gears.push({ mesh: sideGearL, speed: -1.1 });

    const sideGearR = createGear(1.0, 0.25, 8, neonCyanMat);
    sideGearR.position.set(2, -0.4, 0.5);
    gearCenter.add(sideGearR);
    worldElements.gears.push({ mesh: sideGearR, speed: -0.9 });

    // Neon columns/pipes
    const pipeL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.0, 8), neonCyanMat);
    pipeL.position.set(-3.5, 1.0, -2);
    pipeL.rotation.z = Math.PI / 2;
    islandSkills.add(pipeL);

    const pipeR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.0, 8), neonMagentaMat);
    pipeR.position.set(3.5, 1.0, 2);
    pipeR.rotation.z = Math.PI / 2;
    islandSkills.add(pipeR);

    // Glowing server units
    for(let i = 0; i < 3; i++) {
        const server = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.5), sideMat);
        server.position.set(-3.5 + i*1.2, 1.4, -3);
        server.castShadow = true;
        islandSkills.add(server);
        
        // Neon screen stripes on server
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.52), neonCyanMat);
        led.position.set(0, 0.3, 0.01);
        server.add(led);
    }


    // --- ISLAND 3: THUNG LŨNG DỰ ÁN (PROJECTS) ---
    const islandProjects = buildIsland(40, 4, 6.5, islandMaterials.projects, 'projects');

    // Pine trees
    addTree(islandProjects, -3, -3, 1.1);
    addTree(islandProjects, 4, -2, 1.3);

    // Function to build a procedural 3D treasure chest
    function buildTreasureChest(id, x, z) {
        const chestGroup = new THREE.Group();
        chestGroup.position.set(x, 1, z);
        
        // Base box
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.7), woodMat);
        base.position.y = 0.25;
        base.castShadow = true;
        chestGroup.add(base);

        // Gold trim for base
        const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.72), goldMat);
        trimL.position.set(0.48, 0.25, 0);
        base.add(trimL);

        const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.72), goldMat);
        trimR.position.set(-0.48, 0.25, 0);
        base.add(trimR);

        // Rotating Lid
        const lidGroup = new THREE.Group();
        lidGroup.position.set(0, 0.5, -0.32); // Hinge joint at back
        
        const lid = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.7), woodMat);
        lid.position.set(0, 0.15, 0.32); // Offset to center over base
        lid.castShadow = true;
        lidGroup.add(lid);

        // Gold trim lid
        const lidTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.72), goldMat);
        lidTrimL.position.set(0.48, 0.15, 0.32);
        lidGroup.add(lidTrimL);
        const lidTrimR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.72), goldMat);
        lidTrimR.position.set(-0.48, 0.15, 0.32);
        lidGroup.add(lidTrimR);

        // Lock plate
        const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.08), goldMat);
        lock.position.set(0, 0.0, 0.68);
        lidGroup.add(lock);

        chestGroup.add(lidGroup);
        islandProjects.add(chestGroup);

        worldElements.chests.push({
            id: id,
            group: chestGroup,
            lid: lidGroup,
            isOpen: false,
            targetRotation: 0,
            x: 40 + x, // Global coordinates for distance check
            z: 4 + z
        });
    }

    // Spawn 3 treasure chests corresponding to the 3 projects in data.js
    buildTreasureChest(1, -2.5, 1.5); // Project 1
    buildTreasureChest(2, 0.5, 3.2);  // Project 2
    buildTreasureChest(3, 2.5, 0.5);  // Project 3


    // --- ISLAND 4: THÁP HỌC GIẢ (EDUCATION) ---
    const islandEdu = buildIsland(60, -4, 6, islandMaterials.education, 'education');

    // Stone wizard tower
    const tower = new THREE.Group();
    tower.position.set(-2, 1, -2);
    
    // Tower Base
    const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 3.5, 8), sideMat);
    towerBase.position.y = 1.75;
    towerBase.castShadow = true;
    towerBase.receiveShadow = true;
    tower.add(towerBase);

    // Tower Roof (Pointy Cone)
    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.0, 8), new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.6 })); // Purple cone
    towerRoof.position.y = 4.25;
    towerRoof.castShadow = true;
    tower.add(towerRoof);

    // Small glowing window
    const towerWin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.1), neonMagentaMat);
    towerWin.position.set(0, 2.5, 1.25);
    towerWin.rotation.y = 0.2;
    tower.add(towerWin);

    islandEdu.add(tower);

    // Floating magical spellbooks
    function buildSpellbook(colorHex, x, y, z) {
        const bookGroup = new THREE.Group();
        bookGroup.position.set(x, y, z);

        const coverMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5 });
        const pagesMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.9 }); // Paper yellow

        // Cover (folded box)
        const coverBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.38), coverMat);
        coverBack.position.set(-0.25, 0, 0);
        coverBack.rotation.y = 0.3;
        bookGroup.add(coverBack);

        const coverFront = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.38), coverMat);
        coverFront.position.set(0.25, 0, 0);
        coverFront.rotation.y = -0.3;
        bookGroup.add(coverFront);

        const binding = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.1), coverMat);
        binding.position.set(0, 0, -0.19);
        bookGroup.add(binding);

        // Pages block
        const pagesL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.34), pagesMat);
        pagesL.position.set(-0.11, 0, 0);
        pagesL.rotation.y = 0.15;
        bookGroup.add(pagesL);

        const pagesR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.34), pagesMat);
        pagesR.position.set(0.11, 0, 0);
        pagesR.rotation.y = -0.15;
        bookGroup.add(pagesR);

        islandEdu.add(bookGroup);
        
        worldElements.books.push({
            mesh: bookGroup,
            baseY: y,
            bobSpeed: 1.5 + Math.random() * 1.5,
            rotSpeed: 0.5 + Math.random() * 0.8,
            seed: Math.random() * 100
        });
    }

    buildSpellbook(0x7c3aed, 2, 2.2, 1);    // Magic Purple Book
    buildSpellbook(0x2563eb, 1, 2.6, -2);   // Arcane Blue Book
    buildSpellbook(0xd97706, 3, 2.0, -1);   // Ancient Tome


    // --- ISLAND 5: TRẠM BỒ CÂU (CONTACT) ---
    const islandContact = buildIsland(80, 0, 5.5, islandMaterials.contact, 'contact');

    // Retro Telephone Box (Cabin)
    const booth = new THREE.Group();
    booth.position.set(0, 1, -2);

    const boothBase = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 1.2), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 }));
    boothBase.position.y = 1.1;
    boothBase.castShadow = true;
    booth.add(boothBase);

    // Glass panel overlay
    const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.9), new THREE.MeshStandardMaterial({ 
        color: 0x93c5fd, 
        transparent: true, 
        opacity: 0.4,
        roughness: 0.1
    }));
    boothGlass.position.set(0, 1.3, 0.16);
    booth.add(boothGlass);

    // Phone Dome cap
    const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.3, 1.3), new THREE.MeshStandardMaterial({ color: 0x92400e }));
    boothRoof.position.y = 2.25;
    boothRoof.castShadow = true;
    booth.add(boothRoof);

    islandContact.add(booth);

    // Classic mailbox
    const mailbox = new THREE.Group();
    mailbox.position.set(2, 1, 1.5);
    mailbox.rotation.y = -0.5;

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.0, 8), woodMat);
    post.position.y = 0.5;
    post.castShadow = true;
    mailbox.add(post);

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.7), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 }));
    box.position.y = 1.1;
    box.castShadow = true;
    mailbox.add(box);

    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.25, 0.08), goldMat);
    flag.position.set(0.26, 1.2, 0);
    mailbox.add(flag);

    islandContact.add(mailbox);


    // --- BRIDGES (PATHWAYS) ---
    // Connects adjacent islands using curved or linear planks
    function buildBridge(x1, z1, x2, z2, theme) {
        const bridgeGroup = new THREE.Group();
        const distance = Math.sqrt((x2-x1)*(x2-x1) + (z2-z1)*(z2-z1));
        const angle = Math.atan2(z2-z1, x2-x1);

        bridgeGroup.position.set((x1+x2)/2, -0.4, (z1+z2)/2);
        bridgeGroup.rotation.y = angle;

        let bridgeMat;
        if (theme === 'wood') {
            bridgeMat = woodMat;
            // Draw wooden planks
            const plankCount = Math.floor(distance / 0.6);
            for(let i=0; i<plankCount; i++) {
                const plank = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 1.5), woodMat);
                plank.position.set(i * 0.6 - (distance/2) + 0.3, 0.2, 0);
                plank.rotation.y = (Math.random() - 0.5) * 0.05;
                plank.castShadow = true;
                plank.receiveShadow = true;
                bridgeGroup.add(plank);
            }
            // Support ropes/rails
            const railGeo = new THREE.CylinderGeometry(0.05, 0.05, distance, 8);
            const railL = new THREE.Mesh(railGeo, woodMat);
            railL.rotation.z = Math.PI / 2;
            railL.position.set(0, 0.4, 0.7);
            const railR = railL.clone();
            railR.position.z = -0.7;
            bridgeGroup.add(railL, railR);
        } else if (theme === 'cyber') {
            bridgeMat = sideMat;
            // Sleek metal panel
            const road = new THREE.Mesh(new THREE.BoxGeometry(distance - 4, 0.15, 1.4), sideMat);
            road.receiveShadow = true;
            bridgeGroup.add(road);

            // Glowing guardrails
            const beamGeo = new THREE.CylinderGeometry(0.06, 0.06, distance - 4, 8);
            const beamL = new THREE.Mesh(beamGeo, neonCyanMat);
            beamL.rotation.z = Math.PI / 2;
            beamL.position.set(0, 0.25, 0.7);
            const beamR = beamL.clone();
            beamR.position.z = -0.7;
            bridgeGroup.add(beamL, beamR);
        } else if (theme === 'magic') {
            bridgeMat = sideMat;
            // Stone stepping floating tiles
            const stepCount = Math.floor(distance / 1.5);
            for(let i=0; i<stepCount; i++) {
                const tile = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 1.2), sideMat);
                tile.position.set(i * 1.5 - (distance/2) + 0.7, 0.1 + Math.sin(i)*0.08, 0);
                tile.castShadow = true;
                tile.receiveShadow = true;
                bridgeGroup.add(tile);

                // Tiny glowing rune on each step
                const rune = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, 0.15), neonMagentaMat);
                rune.position.set(i * 1.5 - (distance/2) + 0.7, 0.21 + Math.sin(i)*0.08, 0);
                bridgeGroup.add(rune);
            }
        } else {
            // Earth trail bridge
            const trail = new THREE.Mesh(new THREE.BoxGeometry(distance - 3, 0.15, 1.5), islandMaterials.home);
            trail.receiveShadow = true;
            bridgeGroup.add(trail);
        }

        scene.add(bridgeGroup);
    }

    // Placements connecting islands
    buildBridge(0, 0, 20, -4, 'wood');        // Island 1 -> 2
    buildBridge(20, -4, 40, 4, 'cyber');      // Island 2 -> 3
    buildBridge(40, 4, 60, -4, 'wood');       // Island 3 -> 4
    buildBridge(60, -4, 80, 0, 'magic');      // Island 4 -> 5


    // --- ENVIRONMENTAL PARTICLE SYSTEM ---
    // Creates ambient leaves/pollen floating in background
    const particleCount = 120;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const velocities = [];

    const baseColor = new THREE.Color(0x22c55e);

    for (let i = 0; i < particleCount; i++) {
        // Spread particles across the play area
        positions[i * 3] = Math.random() * 100 - 10;
        positions[i * 3 + 1] = Math.random() * 8 + 0.5;
        positions[i * 3 + 2] = Math.random() * 20 - 10;

        // Colors initially green
        colors[i * 3] = baseColor.r;
        colors[i * 3 + 1] = baseColor.g;
        colors[i * 3 + 2] = baseColor.b;

        velocities.push({
            x: (Math.random() - 0.5) * 0.5,
            y: -Math.random() * 0.3 - 0.1,
            z: (Math.random() - 0.5) * 0.5
        });
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom circular points texture
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 16);
    const texture = new THREE.CanvasTexture(canvas);

    const particleMaterial = new THREE.PointsMaterial({
        size: 0.25,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        map: texture,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleSystem);

    worldElements.particles = {
        system: particleSystem,
        velocities: velocities,
        positions: positions,
        colors: colors,
        count: particleCount
    };

    return worldElements;
}
