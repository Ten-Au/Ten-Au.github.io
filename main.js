import { initScene, animate } from './js/scene.js';
import { initUI } from './js/ui.js';

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    try {
        console.log('System Initializing...');

        // Initialize 3D Scene
        initScene();

        // Initialize UI Logic
        initUI();

        // Start Animation Loop
        animate();

        console.log('System Online.');
    } catch (error) {
        console.error('System Failure:', error);
        alert(`System Failure: ${error.message}`);
    }
});
