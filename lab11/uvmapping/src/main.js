import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202020);

// Camera
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(4, 3, 5);

// Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

document.body.appendChild(renderer.domElement);

// OrbitControls
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;

// Lights
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.6
);

scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(5, 5, 5);

scene.add(directionalLight);

// Create dice texture atlas
const canvas = document.createElement('canvas');

canvas.width = 768;
canvas.height = 512;

const context = canvas.getContext('2d');

const size = 256;

const colors = [
    '#70d6ff',
    '#ff70a6',
    '#ff9770',
    '#ffd670',
    '#b8e0a5',
    '#cdb4db'
];

// Draw six numbered faces
for (let i = 0; i < 6; i++) {

    const column = i % 3;
    const row = Math.floor(i / 3);

    const x = column * size;
    const y = row * size;

    context.fillStyle = colors[i];
    context.fillRect(x, y, size, size);

    context.strokeStyle = '#222222';
    context.lineWidth = 8;

    context.strokeRect(
        x + 4,
        y + 4,
        size - 8,
        size - 8
    );

    context.fillStyle = '#222222';
    context.font = 'bold 150px Arial';

    context.textAlign = 'center';
    context.textBaseline = 'middle';

    context.fillText(
        i + 1,
        x + size / 2,
        y + size / 2
    );
}

// Create texture
const texture = new THREE.CanvasTexture(canvas);

texture.colorSpace = THREE.SRGBColorSpace;

// Cube geometry
const geometry = new THREE.BoxGeometry(
    2,
    2,
    2
);

// Manual UV mapping
const uv = geometry.attributes.uv;

// Assign one texture region to each cube face
for (let face = 0; face < 6; face++) {

    const column = face % 3;
    const row = Math.floor(face / 3);

    const uMin = column / 3;
    const uMax = (column + 1) / 3;

    const vMin = 1 - (row + 1) / 2;
    const vMax = 1 - row / 2;

    const index = face * 4;

    uv.setXY(index, uMin, vMax);
    uv.setXY(index + 1, uMax, vMax);
    uv.setXY(index + 2, uMin, vMin);
    uv.setXY(index + 3, uMax, vMin);
}

uv.needsUpdate = true;

// Material
const material = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.7
});

// Dice mesh
const dice = new THREE.Mesh(
    geometry,
    material
);

scene.add(dice);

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