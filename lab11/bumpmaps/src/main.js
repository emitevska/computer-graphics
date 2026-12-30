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

camera.position.set(0, 2, 6);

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
    0.3
);

scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(5, 3, 5);

scene.add(directionalLight);

// TextureLoader
const textureLoader = new THREE.TextureLoader();

// Earth color texture
const earthTexture = textureLoader.load(
    '/textures/earth.jpg'
);

earthTexture.colorSpace = THREE.SRGBColorSpace;

// Earth normal map
const earthNormal = textureLoader.load(
    '/textures/EarthNormal.jpg'
);

earthNormal.colorSpace = THREE.NoColorSpace;

// Earth geometry
const geometry = new THREE.SphereGeometry(
    2,
    64,
    64
);

// Material with normal map
const material = new THREE.MeshStandardMaterial({
    map: earthTexture,
    normalMap: earthNormal,
    normalScale: new THREE.Vector2(2, 2),
    roughness: 0.8,
    metalness: 0
});

// Earth mesh
const earth = new THREE.Mesh(
    geometry,
    material
);

scene.add(earth);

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