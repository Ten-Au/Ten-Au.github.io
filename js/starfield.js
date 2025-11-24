import * as THREE from 'three';

export function createStarfield(scene) {
    const starsGeometry = new THREE.BufferGeometry();
    const starsCount = 8000; // Increased count

    const posArray = new Float32Array(starsCount * 3);
    const colorArray = new Float32Array(starsCount * 3);
    const sizeArray = new Float32Array(starsCount);

    for (let i = 0; i < starsCount * 3; i += 3) {
        // Random positions (wider spread)
        posArray[i] = (Math.random() - 0.5) * 100;
        posArray[i + 1] = (Math.random() - 0.5) * 100;
        posArray[i + 2] = (Math.random() - 0.5) * 100;

        // Random colors (more variation)
        const colorType = Math.random();
        let color = new THREE.Color();
        if (colorType > 0.9) {
            color.setHex(0x9bb0ff); // Blue-white
        } else if (colorType > 0.7) {
            color.setHex(0xaabbff); // Light Blue
        } else if (colorType > 0.5) {
            color.setHex(0xfff4e8); // Yellow-white
        } else {
            color.setHex(0xffffff); // White
        }

        colorArray[i] = color.r;
        colorArray[i + 1] = color.g;
        colorArray[i + 2] = color.b;

        // Random sizes
        sizeArray[i / 3] = Math.random() * 0.2 + 0.05;
    }

    starsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    starsGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
    starsGeometry.setAttribute('size', new THREE.BufferAttribute(sizeArray, 1));

    // High-res procedural texture
    const canvas = document.createElement('canvas');
    canvas.width = 128; // Increased resolution
    canvas.height = 128;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.1, 'rgba(255,255,255,0.8)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,0.2)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);

    const texture = new THREE.CanvasTexture(canvas);

    const starsMaterial = new THREE.PointsMaterial({
        size: 0.2,
        vertexColors: true,
        map: texture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true
    });

    const starMesh = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(starMesh);

    return starMesh;
}
