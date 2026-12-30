import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import GUI from 'lil-gui';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x252525);

// Camera
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0, 4, 10);

// Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.body.appendChild(renderer.domElement);

// OrbitControls
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.target.set(0, 1, 0);

// Environment lighting
const pmremGenerator = new THREE.PMREMGenerator(renderer);

const room = new RoomEnvironment();

const environment = pmremGenerator.fromScene(room, 0.04);

scene.environment = environment.texture;

room.dispose();
pmremGenerator.dispose();

// Ambient light
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.4
);

scene.add(ambientLight);

// Directional light
const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    3
);

directionalLight.position.set(5, 8, 5);
directionalLight.castShadow = true;

directionalLight.shadow.mapSize.set(2048, 2048);

scene.add(directionalLight);

// Texture loader
const loader = new THREE.TextureLoader();

// Wood textures
const woodColor = loader.load('/wood/Color.jpg');
woodColor.colorSpace = THREE.SRGBColorSpace;

const woodNormal = loader.load('/wood/NormalGL.jpg');

const woodRoughness = loader.load('/wood/Roughness.jpg');

const woodAO = loader.load('/wood/AmbientOcclusion.jpg');

// Metal textures
const metalColor = loader.load('/metal/Color.png');
metalColor.colorSpace = THREE.SRGBColorSpace;

const metalColor2 = loader.load('/metal/Color2.png');
metalColor2.colorSpace = THREE.SRGBColorSpace;

const metalNormal = loader.load('/metal/NormalGL.jpg');

const metalRoughness = loader.load('/metal/Roughness.jpg');

const metalnessMap = loader.load('/metal/Metalness.jpg');

// Wood PBR material
const woodMaterial = new THREE.MeshStandardMaterial({
    map: woodColor,
    normalMap: woodNormal,
    roughnessMap: woodRoughness,
    aoMap: woodAO,

    metalness: 0,
    roughness: 1,

    normalScale: new THREE.Vector2(1, 1)
});

// Metal PBR material
const metalMaterial = new THREE.MeshStandardMaterial({
    map: metalColor,
    normalMap: metalNormal,
    roughnessMap: metalRoughness,
    metalnessMap: metalnessMap,

    metalness: 1,
    roughness: 1,

    normalScale: new THREE.Vector2(1, 1)
});

// Glass PBR material
const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.05,

    transmission: 1,
    thickness: 1.5,
    ior: 1.5
});

// Sphere geometry
const geometry = new THREE.SphereGeometry(
    1.2,
    64,
    64
);

// UV coordinates for ambient occlusion
geometry.setAttribute(
    'uv1',
    geometry.attributes.uv.clone()
);

// Wooden sphere
const wood = new THREE.Mesh(
    geometry,
    woodMaterial
);

wood.position.set(-3, 1.2, 0);
wood.castShadow = true;
wood.receiveShadow = true;

scene.add(wood);

// Metallic sphere
const metal = new THREE.Mesh(
    geometry,
    metalMaterial
);

metal.position.set(0, 1.2, 0);
metal.castShadow = true;
metal.receiveShadow = true;

scene.add(metal);

// Glass sphere
const glass = new THREE.Mesh(
    geometry,
    glassMaterial
);

glass.position.set(3, 1.2, 0);

scene.add(glass);

// Floor
const floorGeometry = new THREE.PlaneGeometry(
    30,
    30
);

const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x777777,
    roughness: 0.8,
    metalness: 0
});

const floor = new THREE.Mesh(
    floorGeometry,
    floorMaterial
);

floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;

scene.add(floor);

// Create material labels
function createLabel(text, x) {

    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 128;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 60px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(text, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        toneMapped: false
    });

    const label = new THREE.Sprite(material);

    label.position.set(x, 3, 0);
    label.scale.set(2.5, 0.625, 1);

    scene.add(label);
}

createLabel('WOOD', -3);
createLabel('METAL', 0);
createLabel('GLASS', 3);

// GUI controls
const gui = new GUI();

const settings = {
    rotation: false,
    environmentLighting: true,
    metalTexture: 'Color'
};

// Wood controls
const woodFolder = gui.addFolder('Wood Material');

woodFolder.add(
    woodMaterial,
    'roughness',
    0,
    1,
    0.01
);

woodFolder.add(
    woodMaterial,
    'metalness',
    0,
    1,
    0.01
);

woodFolder.add(
    woodMaterial,
    'aoMapIntensity',
    0,
    2,
    0.01
);

woodFolder.add(
    woodMaterial.normalScale,
    'x',
    0,
    3,
    0.01
).name('Normal strength').onChange(value => {
    woodMaterial.normalScale.y = value;
});

// Metal controls
const metalFolder = gui.addFolder('Metal Material');

metalFolder.add(
    metalMaterial,
    'roughness',
    0,
    1,
    0.01
);

metalFolder.add(
    metalMaterial,
    'metalness',
    0,
    1,
    0.01
);

metalFolder.add(
    metalMaterial.normalScale,
    'x',
    0,
    3,
    0.01
).name('Normal strength').onChange(value => {
    metalMaterial.normalScale.y = value;
});

metalFolder.add(
    settings,
    'metalTexture',
    ['Color', 'Color2']
).name('Metal texture').onChange(value => {

    metalMaterial.map =
        value === 'Color' ? metalColor : metalColor2;

    metalMaterial.needsUpdate = true;
});

// Glass controls
const glassFolder = gui.addFolder('Glass Material');

glassFolder.add(
    glassMaterial,
    'roughness',
    0,
    1,
    0.01
);

glassFolder.add(
    glassMaterial,
    'transmission',
    0,
    1,
    0.01
);

glassFolder.add(
    glassMaterial,
    'thickness',
    0,
    3,
    0.01
);

glassFolder.add(
    glassMaterial,
    'ior',
    1,
    2.5,
    0.01
);

// Lighting controls
const lightFolder = gui.addFolder('Lighting');

lightFolder.add(
    directionalLight,
    'intensity',
    0,
    5,
    0.1
);

lightFolder.add(
    scene,
    'environmentIntensity',
    0,
    3,
    0.1
);

lightFolder.add(
    renderer,
    'toneMappingExposure',
    0.1,
    3,
    0.1
);

lightFolder.add(
    settings,
    'environmentLighting'
).name('Environment lighting').onChange(value => {

    scene.environment =
        value ? environment.texture : null;
});

gui.add(settings, 'rotation').name('Rotate objects');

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

    if (settings.rotation) {

        wood.rotation.y += 0.005;
        metal.rotation.y += 0.005;
        glass.rotation.y += 0.005;
    }

    controls.update();

    renderer.render(scene, camera);
}

animate();