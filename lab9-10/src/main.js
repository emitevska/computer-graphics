import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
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

camera.position.set(7, 6, 13);

// Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.toneMappingExposure = 1;

document.body.appendChild(renderer.domElement);

// OrbitControls
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.target.set(0, 0.5, 0);

// LAB 9 - FLOOR

const floorGeometry = new THREE.PlaneGeometry(30, 30);

const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0xaaaaaa,
    roughness: 0.8
});

const floor = new THREE.Mesh(
    floorGeometry,
    floorMaterial
);

floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;

scene.add(floor);

// LAB 9 - OBJECTS

const sphereMaterial = new THREE.MeshStandardMaterial({
    color: 0x70d6ff,
    roughness: 0.35,
    metalness: 0.1
});

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 32),
    sphereMaterial
);

sphere.position.set(-4, 1, -2);

sphere.castShadow = true;
sphere.receiveShadow = true;

scene.add(sphere);

// Cube
const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({
        color: 0xff70a6,
        roughness: 0.4
    })
);

cube.position.set(0, 1, -2);

cube.castShadow = true;
cube.receiveShadow = true;

scene.add(cube);

// Torus
const torus = new THREE.Mesh(
    new THREE.TorusGeometry(0.8, 0.35, 24, 64),
    new THREE.MeshStandardMaterial({
        color: 0xffd670,
        roughness: 0.3,
        metalness: 0.3
    })
);

torus.position.set(4, 1.15, -2);

torus.castShadow = true;
torus.receiveShadow = true;

scene.add(torus);

// LAB 9 - LIGHTS

// Ambient light
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.2
);

scene.add(ambientLight);

// Directional light
const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(5, 10, 5);

directionalLight.castShadow = true;

directionalLight.shadow.mapSize.set(2048, 2048);

directionalLight.shadow.camera.left = -12;
directionalLight.shadow.camera.right = 12;
directionalLight.shadow.camera.top = 12;
directionalLight.shadow.camera.bottom = -12;

directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 50;

directionalLight.shadow.bias = -0.0005;

scene.add(directionalLight);

// LAB 10 - TWO IDENTICAL POINT LIGHTS

const pointLight1 = new THREE.PointLight(
    0xffffff,
    30,
    0,
    2
);

pointLight1.position.set(-3, 4, 3);

scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(
    0xffffff,
    30,
    0,
    2
);

pointLight2.position.set(3, 4, 3);

scene.add(pointLight2);

// LAB 9 - SPOTLIGHT

const spotLight = new THREE.SpotLight(
    0xffffff,
    60
);

spotLight.position.set(0, 8, 6);
spotLight.target.position.set(0, 0, 0);

spotLight.angle = Math.PI / 6;
spotLight.penumbra = 0.3;

spotLight.castShadow = true;

spotLight.shadow.mapSize.set(2048, 2048);
spotLight.shadow.camera.near = 0.5;
spotLight.shadow.camera.far = 40;
spotLight.shadow.bias = -0.0005;

scene.add(spotLight);
scene.add(spotLight.target);

// CameraHelper
const cameraHelper = new THREE.CameraHelper(
    spotLight.shadow.camera
);

scene.add(cameraHelper);

cameraHelper.visible = true;

// LAB 9 - SHADING COMPARISON

const comparisonGeometry =
    new THREE.SphereGeometry(1, 16, 12);

// Flat shading
const flatMaterial = new THREE.MeshPhongMaterial({
    color: 0x70d6ff,
    flatShading: true,
    shininess: 60
});

const flatSphere = new THREE.Mesh(
    comparisonGeometry,
    flatMaterial
);

flatSphere.position.set(-4, 1, 3);

// Lambert shading
const lambertMaterial = new THREE.MeshLambertMaterial({
    color: 0x70d6ff
});

const lambertSphere = new THREE.Mesh(
    comparisonGeometry,
    lambertMaterial
);

lambertSphere.position.set(0, 1, 3);

// Phong shading
const phongMaterial = new THREE.MeshPhongMaterial({
    color: 0x70d6ff,
    shininess: 60
});

const phongSphere = new THREE.Mesh(
    comparisonGeometry,
    phongMaterial
);

phongSphere.position.set(4, 1, 3);

const comparisonSpheres = [
    flatSphere,
    lambertSphere,
    phongSphere
];

comparisonSpheres.forEach(object => {

    object.castShadow = true;
    object.receiveShadow = true;

    scene.add(object);
});

// Labels for shading comparison
function createLabel(text, x, y, z) {

    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 128;

    const context = canvas.getContext('2d');

    context.fillStyle = '#222222';
    context.fillRect(0, 0, 512, 128);

    context.font = 'bold 48px Arial';
    context.fillStyle = '#ffffff';

    context.textAlign = 'center';
    context.textBaseline = 'middle';

    context.fillText(text, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.SpriteMaterial({
        map: texture,
        depthTest: false,
        toneMapped: false
    });

    const sprite = new THREE.Sprite(material);

    sprite.position.set(x, y, z);
    sprite.scale.set(3, 0.75, 1);

    scene.add(sprite);
}

createLabel('Flat Shading', -4, 2.7, 3);
createLabel('Lambert', 0, 2.7, 3);
createLabel('Phong', 4, 2.7, 3);

// LAB 10 - HSV TO RGB CONVERSION

function hsvToRgb(h, s, v) {

    const c = v * s;

    const x = c * (
        1 - Math.abs((h / 60) % 2 - 1)
    );

    const m = v - c;

    let r = 0;
    let g = 0;
    let b = 0;

    h = h % 360;

    if (h >= 0 && h < 60) {
        r = c;
        g = x;
        b = 0;

    } else if (h < 120) {
        r = x;
        g = c;
        b = 0;

    } else if (h < 180) {
        r = 0;
        g = c;
        b = x;

    } else if (h < 240) {
        r = 0;
        g = x;
        b = c;

    } else if (h < 300) {
        r = x;
        g = 0;
        b = c;

    } else {
        r = c;
        g = 0;
        b = x;
    }

    return {
        r: r + m,
        g: g + m,
        b: b + m
    };
}

// GUI SETTINGS

const settings = {

    ambientIntensity: 0.2,

    directionalIntensity: 2,

    pointIntensity: 30,

    secondPointLight: true,

    spotIntensity: 60,

    spotAngle: 30,

    shadows: true,

    shadowBias: -0.0005,

    showCameraHelper: true,

    colorManagement: true,

    splitScreen: true,

    toneMapping: 'None',

    exposure: 1,

    hue: 197,
    saturation: 0.56,
    value: 1
};

// Update HSV color
function updateHSV() {

    const rgb = hsvToRgb(
        settings.hue,
        settings.saturation,
        settings.value
    );

    sphereMaterial.color.setRGB(
        rgb.r,
        rgb.g,
        rgb.b,
        THREE.SRGBColorSpace
    );
}

// Reapply input colors when Color Management changes
function updateColorManagement() {

    THREE.ColorManagement.enabled =
        settings.colorManagement;

    scene.background.setHex(0x252525);

    floorMaterial.color.setHex(0xaaaaaa);

    cube.material.color.setHex(0xff70a6);

    torus.material.color.setHex(0xffd670);

    flatMaterial.color.setHex(0x70d6ff);

    lambertMaterial.color.setHex(0x70d6ff);

    phongMaterial.color.setHex(0x70d6ff);

    updateHSV();
}

// Update tone mapping
function updateToneMapping() {

    if (settings.toneMapping === 'None') {

        renderer.toneMapping =
            THREE.NoToneMapping;

    } else if (settings.toneMapping === 'Reinhard') {

        renderer.toneMapping =
            THREE.ReinhardToneMapping;

    } else if (settings.toneMapping === 'ACES Filmic') {

        renderer.toneMapping =
            THREE.ACESFilmicToneMapping;
    }

    renderer.toneMappingExposure =
        settings.exposure;
}

// GUI PANEL

const gui = new GUI({
    title: 'Lighting Studio'
});

// Ambient light controls
const ambientFolder = gui.addFolder(
    'Ambient Light'
);

ambientFolder.add(
    ambientLight,
    'intensity',
    0,
    2,
    0.01
);

// Directional light controls
const directionalFolder = gui.addFolder(
    'Directional Light'
);

directionalFolder.add(
    directionalLight,
    'intensity',
    0,
    10,
    0.1
);

directionalFolder.add(
    directionalLight.position,
    'x',
    -15,
    15
);

directionalFolder.add(
    directionalLight.position,
    'y',
    1,
    20
);

directionalFolder.add(
    directionalLight.position,
    'z',
    -15,
    15
);

// Point light controls
const pointFolder = gui.addFolder(
    'Point Lights and HDR'
);

pointFolder.add(
    pointLight1,
    'intensity',
    0,
    500,
    1
).name('Point Light 1');

pointFolder.add(
    pointLight2,
    'intensity',
    0,
    500,
    1
).name('Point Light 2');

pointFolder.add(
    settings,
    'secondPointLight'
).name('Second Light').onChange(value => {

    pointLight2.visible = value;
});

const point1Position = pointFolder.addFolder(
    'Light 1 Position'
);

point1Position.add(
    pointLight1.position, 'x', -15, 15
);

point1Position.add(
    pointLight1.position, 'y', 1, 15
);

point1Position.add(
    pointLight1.position, 'z', -15, 15
);

const point2Position = pointFolder.addFolder(
    'Light 2 Position'
);

point2Position.add(
    pointLight2.position, 'x', -15, 15
);

point2Position.add(
    pointLight2.position, 'y', 1, 15
);

point2Position.add(
    pointLight2.position, 'z', -15, 15
);

// Spotlight controls
const spotFolder = gui.addFolder(
    'SpotLight'
);

spotFolder.add(
    spotLight,
    'intensity',
    0,
    200,
    1
);

spotFolder.add(
    settings,
    'spotAngle',
    5,
    80,
    1
).name('Cone Angle').onChange(value => {

    spotLight.angle = THREE.MathUtils.degToRad(value);
});

spotFolder.add(
    spotLight.position, 'x', -15, 15
);

spotFolder.add(
    spotLight.position, 'y', 1, 20
);

spotFolder.add(
    spotLight.position, 'z', -15, 15
);

spotFolder.add(
    settings,
    'showCameraHelper'
).name('Camera Helper').onChange(value => {

    cameraHelper.visible = value;
});

// Shadow controls
const shadowFolder = gui.addFolder(
    'Shadows'
);

shadowFolder.add(
    settings,
    'shadows'
).onChange(value => {

    directionalLight.castShadow = value;
    spotLight.castShadow = value;
});

shadowFolder.add(
    settings,
    'shadowBias',
    -0.01,
    0.01,
    0.0001
).name('Shadow Bias').onChange(value => {

    directionalLight.shadow.bias = value;
    spotLight.shadow.bias = value;
});

// Color management controls
const colorFolder = gui.addFolder(
    'Color Management'
);

colorFolder.add(
    settings,
    'colorManagement'
).name('Color Management')
 .onChange(updateColorManagement);

colorFolder.add(
    settings,
    'splitScreen'
).name('Split Screen');

// Tone mapping controls
const toneFolder = gui.addFolder(
    'Tone Mapping'
);

toneFolder.add(
    settings,
    'toneMapping',
    ['None', 'Reinhard', 'ACES Filmic']
).name('Algorithm')
 .onChange(updateToneMapping);

toneFolder.add(
    settings,
    'exposure',
    0.1,
    5,
    0.1
).name('Exposure')
 .onChange(updateToneMapping);

// HSV color picker
const hsvFolder = gui.addFolder(
    'HSV Color Picker'
);

hsvFolder.add(
    settings,
    'hue',
    0,
    360,
    1
).name('Hue (H)')
 .onChange(updateHSV);

hsvFolder.add(
    settings,
    'saturation',
    0,
    1,
    0.01
).name('Saturation (S)')
 .onChange(updateHSV);

hsvFolder.add(
    settings,
    'value',
    0,
    1,
    0.01
).name('Value (V)')
 .onChange(updateHSV);

// Close folders initially
ambientFolder.close();
directionalFolder.close();
pointFolder.close();
spotFolder.close();
shadowFolder.close();
colorFolder.close();
toneFolder.close();
hsvFolder.close();

// Split-screen labels
const leftLabel = document.getElementById(
    'leftLabel'
);

const rightLabel = document.getElementById(
    'rightLabel'
);

// LAB 10 - SPLIT SCREEN RENDERING

function renderScene() {

    const width = window.innerWidth;
    const height = window.innerHeight;

    if (settings.splitScreen) {

        const halfWidth = Math.floor(width / 2);

        leftLabel.style.display = 'block';
        rightLabel.style.display = 'block';

        camera.aspect = halfWidth / height;
        camera.updateProjectionMatrix();

        renderer.setScissorTest(true);

        // Left side - sRGB
        renderer.outputColorSpace =
            THREE.SRGBColorSpace;

        renderer.setViewport(
            0, 0, halfWidth, height
        );

        renderer.setScissor(
            0, 0, halfWidth, height
        );

        renderer.render(scene, camera);

        // Right side - Linear sRGB
        renderer.outputColorSpace =
            THREE.LinearSRGBColorSpace;

        renderer.setViewport(
            halfWidth, 0,
            width - halfWidth, height
        );

        renderer.setScissor(
            halfWidth, 0,
            width - halfWidth, height
        );

        renderer.render(scene, camera);

        renderer.setScissorTest(false);

    } else {

        leftLabel.style.display = 'none';
        rightLabel.style.display = 'none';

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.outputColorSpace =
            THREE.SRGBColorSpace;

        renderer.setViewport(
            0, 0, width, height
        );

        renderer.setScissorTest(false);

        renderer.render(scene, camera);
    }
}

// Window resize
window.addEventListener('resize', () => {

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

// Animation loop
function animate() {

    requestAnimationFrame(animate);

    controls.update();

    scene.updateMatrixWorld(true);

    spotLight.shadow.updateMatrices(spotLight);

    cameraHelper.update();

    renderScene();
}

animate();