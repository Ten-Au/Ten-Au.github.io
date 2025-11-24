import * as THREE from 'three';

export function createPlanet(project) {
    // Increased segments for smoother sphere
    const geometry = new THREE.SphereGeometry(project.size, 64, 64);

    // High-res procedural texture
    const canvas = document.createElement('canvas');
    canvas.width = 1024; // High res
    canvas.height = 1024;
    const context = canvas.getContext('2d');

    // Base color
    context.fillStyle = '#' + project.color.toString(16).padStart(6, '0');
    context.fillRect(0, 0, 1024, 1024);

    // Add detailed noise/bands
    for (let i = 0; i < 50; i++) {
        context.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
        const y = Math.random() * 1024;
        const h = Math.random() * 100;
        context.fillRect(0, y, 1024, h);
    }

    // Add craters/spots
    for (let i = 0; i < 20; i++) {
        const x = Math.random() * 1024;
        const y = Math.random() * 1024;
        const r = Math.random() * 50;
        context.beginPath();
        context.arc(x, y, r, 0, Math.PI * 2);
        context.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.2})`;
        context.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.8,
        metalness: 0.1,
        emissive: project.color,
        emissiveIntensity: 0.1
    });

    const planet = new THREE.Mesh(geometry, material);
    // Position will be set by the system creator or animation loop
    // planet.position.set(project.position.x, project.position.y, project.position.z);

    // Atmosphere / Glow Effect
    const atmosphereGeo = new THREE.SphereGeometry(project.size * 1.2, 64, 64);
    const atmosphereMat = new THREE.MeshBasicMaterial({
        color: project.color,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
    });
    const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    planet.add(atmosphere);

    // Add rings for specific projects (randomly or based on ID)
    if (['gamejam2022', 'ecommerce'].includes(project.id)) {
        const ringGeo = new THREE.RingGeometry(project.size * 1.4, project.size * 2.0, 64);
        const ringMat = new THREE.MeshBasicMaterial({
            color: project.color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.4
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        planet.add(ring);
    }

    // Add user data to identify the planet later
    planet.userData = { isPlanet: true, projectId: project.id, data: project };

    return planet;
}

export function createSun() {
    const geometry = new THREE.SphereGeometry(5, 64, 64);
    const material = new THREE.MeshBasicMaterial({
        color: 0xffdd00, // Yellow-ish
        transparent: true,
        opacity: 0.9
    });
    const sun = new THREE.Mesh(geometry, material);

    // Glow effect
    const glowGeo = new THREE.SphereGeometry(7, 64, 64);
    const glowMat = new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.3,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    sun.add(glow);

    // Sun Rays / Corona (Simple planes)
    const rayGeo = new THREE.PlaneGeometry(20, 20);
    const rayMat = new THREE.MeshBasicMaterial({
        map: createGlowTexture(),
        color: 0xffaa00,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
    });
    const ray1 = new THREE.Mesh(rayGeo, rayMat);
    const ray2 = new THREE.Mesh(rayGeo, rayMat);
    ray2.rotation.z = Math.PI / 2;
    sun.add(ray1);
    sun.add(ray2);

    sun.userData = { isSun: true, name: "Experience & Education" };
    return sun;
}

function createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,200,0,0.5)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
}

export function createPlanetarySystem(scene, projects) {
    const planets = [];
    projects.forEach(project => {
        const planet = createPlanet(project);
        // Initial position based on orbit radius
        planet.position.set(project.orbitRadius, 0, 0);
        scene.add(planet);
        planets.push(planet);

        // Draw Orbit Path
        const orbitGeo = new THREE.RingGeometry(project.orbitRadius - 0.1, project.orbitRadius + 0.1, 128);
        const orbitMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.1
        });
        const orbit = new THREE.Mesh(orbitGeo, orbitMat);
        orbit.rotation.x = Math.PI / 2;
        scene.add(orbit);
    });
    return planets;
}
