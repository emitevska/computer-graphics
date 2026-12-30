import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import GUI from 'lil-gui';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202020);

// Camera
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.5,
    100
);

camera.position.set(0, 5, 12);

// Renderer
let renderer = new THREE.WebGLRenderer({
    antialias: true,
    logarithmicDepthBuffer: false
});

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// OrbitControls
let controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1, -8);
controls.update();

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(5, 10, 5);
scene.add(directionalLight);

// Floor
const grid = new THREE.GridHelper(60, 60);
grid.position.z = -15;
scene.add(grid);

// Objects at increasing depths
const colors = [
    0x70d6ff,
    0xff70a6,
    0xff9770,
    0xffd670
];

const depths = [5, -2, -12, -30];
const positionsX = [-3, -1, 2, 5];

for (let i = 0; i < 4; i++) {

    const geometry = new THREE.BoxGeometry(2, 2, 2);

    const material = new THREE.MeshStandardMaterial({
        color: colors[i]
    });

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(positionsX[i], 1, depths[i]);

    scene.add(mesh);
}

// Two almost overlapping planes
const planeGeometry = new THREE.PlaneGeometry(6, 5);

const planeMaterial1 = new THREE.MeshBasicMaterial({
    color: 0xff0000,
    side: THREE.DoubleSide
});

const planeMaterial2 = new THREE.MeshBasicMaterial({
    color: 0x0000ff,
    side: THREE.DoubleSide
});

const plane1 = new THREE.Mesh(
    planeGeometry,
    planeMaterial1
);

const plane2 = new THREE.Mesh(
    planeGeometry,
    planeMaterial2
);

// Difference between the planes is 0.001
plane1.position.set(0, 2.5, -18);
plane2.position.set(0, 2.5, -17.999);

scene.add(plane1);
scene.add(plane2);

// Depth visualization material
const depthMaterial = new THREE.MeshDepthMaterial();

// GUI settings
const settings = {

    near: 0.5,
    far: 100,

    depthView: true,
    logarithmicDepthBuffer: false,

    // Values that can cause z-fighting
    provokeZFighting: function () {
        settings.near = 0.01;
        settings.far = 10000;

        // Normal colors make flickering easier to see
        settings.depthView = false;

        updateCamera();
        updateDepthView();
    },

    // Values that improve depth precision
    fixZFighting: function () {
        settings.near = 0.5;
        settings.far = 100;

        updateCamera();
    }
};

// Update camera clipping planes
function updateCamera() {

    if (settings.far <= settings.near) {
        settings.far = settings.near + 1;
    }

    camera.near = settings.near;
    camera.far = settings.far;

    camera.updateProjectionMatrix();
}

// Switch between normal colors and depth visualization
function updateDepthView() {

    if (settings.depthView) {
        scene.overrideMaterial = depthMaterial;
    } else {
        scene.overrideMaterial = null;
    }
}

// Recreate renderer to change logarithmic depth buffer
function updateRenderer() {

    const target = controls.target.clone();

    controls.dispose();

    renderer.domElement.remove();
    renderer.dispose();

    renderer = new THREE.WebGLRenderer({
        antialias: true,
        logarithmicDepthBuffer:
            settings.logarithmicDepthBuffer
    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    document.body.appendChild(renderer.domElement);

    controls = new OrbitControls(
        camera,
        renderer.domElement
    );

    controls.target.copy(target);
    controls.update();
}

// GUI panel
const gui = new GUI({
    title: 'Depth Visualizer'
});

gui.add(settings, 'near', 0.01, 5, 0.01)
    .name('Near')
    .listen()
    .onChange(updateCamera);

gui.add(settings, 'far', 10, 10000, 1)
    .name('Far')
    .listen()
    .onChange(updateCamera);

gui.add(settings, 'depthView')
    .name('Depth View')
    .listen()
    .onChange(updateDepthView);

gui.add(settings, 'logarithmicDepthBuffer')
    .name('Logarithmic Depth')
    .onChange(updateRenderer);

gui.add(settings, 'provokeZFighting')
    .name('Provoke Z-Fighting');

gui.add(settings, 'fixZFighting')
    .name('Fix Z-Fighting');

// Enable depth visualization initially
updateDepthView();

// Window resize
window.addEventListener('resize', () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

// Animation loop
function animate() {

    requestAnimationFrame(animate);

    controls.update();

    renderer.render(scene, camera);
}

animate();