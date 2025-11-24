import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createStarfield } from './starfield.js';
import { createPlanetarySystem, createSun } from './planets.js';
import { projects } from './data.js';

let scene, camera, renderer, controls;
let stars, sun;
let planets = [];
let raycaster, mouse;

// Camera Animation State
let targetCameraPos = new THREE.Vector3(0, 60, 40);
let targetLookAt = new THREE.Vector3(0, 0, 0);
let isFocused = false;

export function initScene() {
    const container = document.getElementById('canvas-container');

    // Scene setup
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050510, 0.001); // Reduced fog for clarity

    // Camera setup (Top-Down View)
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 60, 40); // High Y position
    camera.lookAt(0, 0, 0);

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Controls setup
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2; // Prevent going below the plane
    controls.minDistance = 20;
    controls.maxDistance = 100;

    // Raycaster setup
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Add Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xffaa00, 2, 100);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Add Starfield
    stars = createStarfield(scene);

    // Add Sun
    sun = createSun();
    scene.add(sun);

    // Add Planets
    planets = createPlanetarySystem(scene, projects);

    // Event Listeners
    window.addEventListener('resize', onWindowResize, false);
    window.addEventListener('click', onMouseClick, false);
    window.addEventListener('mousemove', onMouseMove, false);

    // Reset View Event
    window.addEventListener('reset-view', () => {
        targetCameraPos.set(0, 60, 40);
        targetLookAt.set(0, 0, 0);
        isFocused = false;
        if (controls) {
            controls.enabled = true;
            controls.autoRotate = true;
        }
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
    // Calculate mouse position in normalized device coordinates (-1 to +1)
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onMouseClick(event) {
    if (isFocused) return; // Don't allow clicking other planets while focused (optional)

    raycaster.setFromCamera(mouse, camera);

    // Check for Sun click
    const sunIntersects = raycaster.intersectObject(sun);
    if (sunIntersects.length > 0) {
        focusOnObject(sun, 15);
        const event = new CustomEvent('sun-clicked');
        window.dispatchEvent(event);
        return;
    }

    // Check for Planet clicks
    const intersects = raycaster.intersectObjects(planets);
    if (intersects.length > 0) {
        const object = intersects[0].object;
        if (object.userData.isPlanet) {
            focusOnObject(object, object.userData.data.size * 4);
            const event = new CustomEvent('planet-clicked', { detail: object.userData.data });
            window.dispatchEvent(event);
        }
    }
}

function focusOnObject(object, offset) {
    isFocused = true;
    controls.enabled = false; // Disable manual controls during focus
    controls.autoRotate = false;

    // Calculate target position (offset from object)
    const objectPos = new THREE.Vector3();
    object.getWorldPosition(objectPos);

    targetLookAt.copy(objectPos);

    // Position camera slightly above and to the side
    targetCameraPos.copy(objectPos).add(new THREE.Vector3(offset, offset * 0.5, offset));
}

export function animate() {
    requestAnimationFrame(animate);

    // Smooth Camera Movement
    camera.position.lerp(targetCameraPos, 0.05);
    controls.target.lerp(targetLookAt, 0.05);
    controls.update();

    // Rotate starfield
    if (stars) stars.rotation.y += 0.0001;

    // Animate Sun
    if (sun) {
        sun.rotation.y += 0.002;
        // Pulse effect
        const scale = 1 + Math.sin(Date.now() * 0.001) * 0.02;
        sun.scale.set(scale, scale, scale);

        updateLabel(sun, 'Experience & Education', 'sun-label');
    }

    // Animate Planets (Orbit)
    planets.forEach((planet, index) => {
        const project = projects[index];

        const angle = Date.now() * project.speed * 0.1;
        planet.position.x = Math.cos(angle) * project.orbitRadius;
        planet.position.z = Math.sin(angle) * project.orbitRadius;
        planet.rotation.y += 0.01;

        // Update Label
        updateLabel(planet, project.title, `planet-label-${index}`);

        // If this is the focused object, update camera target to follow it
        if (isFocused && Math.abs(controls.target.x - planet.position.x) < 5 && Math.abs(controls.target.z - planet.position.z) < 5) {
            targetLookAt.copy(planet.position);
            targetCameraPos.copy(planet.position).add(new THREE.Vector3(project.size * 4, project.size * 2, project.size * 4));
        }
    });

    renderer.render(scene, camera);
}

function updateLabel(object, text, id) {
    let label = document.getElementById(id);
    if (!label) {
        label = document.createElement('div');
        label.id = id;
        label.className = 'planet-label';
        label.innerText = text;
        label.addEventListener('click', () => {
            // Trigger click on the object itself if label is clicked
            if (object === sun) {
                focusOnObject(sun, 15);
                window.dispatchEvent(new CustomEvent('sun-clicked'));
            } else {
                focusOnObject(object, object.userData.data.size * 4);
                window.dispatchEvent(new CustomEvent('planet-clicked', { detail: object.userData.data }));
            }
        });
        document.getElementById('labels-container').appendChild(label);
    }

    // Project 3D position to 2D screen
    const vector = new THREE.Vector3();
    object.getWorldPosition(vector);

    // Add vertical offset for label
    vector.y += (object.geometry.parameters.radius || 5) + 2;

    vector.project(camera);

    const x = (vector.x * .5 + .5) * window.innerWidth;
    const y = (-(vector.y * .5) + .5) * window.innerHeight;

    // Hide if behind camera or far away
    if (vector.z > 1) {
        label.style.opacity = 0;
    } else {
        label.style.opacity = isFocused ? 0 : 1; // Hide labels when focused
        label.style.left = `${x}px`;
        label.style.top = `${y}px`;
    }
}
