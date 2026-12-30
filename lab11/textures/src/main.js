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

camera.position.set(0, 3, 9);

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
    0.5
);

scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

// TextureLoader
const textureLoader = new THREE.TextureLoader();

// Earth texture
const earthTexture = textureLoader.load(
    '/textures/earth.jpg'
);

earthTexture.colorSpace = THREE.SRGBColorSpace;

// Box texture
const boxTexture = textureLoader.load(
    '/textures/boxTexture.gif'
);

boxTexture.colorSpace = THREE.SRGBColorSpace;

// Earth sphere
const earthGeometry = new THREE.SphereGeometry(
    1.5,
    64,
    64
);

const earthMaterial = new THREE.MeshStandardMaterial({
    map: earthTexture
});

const earth = new THREE.Mesh(
    earthGeometry,
    earthMaterial
);

earth.position.set(-2, 0, 0);

scene.add(earth);

// Textured cube
const boxGeometry = new THREE.BoxGeometry(
    2,
    2,
    2
);

const boxMaterial = new THREE.MeshStandardMaterial({
    map: boxTexture
});

const box = new THREE.Mesh(
    boxGeometry,
    boxMaterial
);

box.position.set(2, 0, 0);

scene.add(box);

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

    earth.rotation.y += 0.005;

    controls.update();

    renderer.render(scene, camera);
}

animate();