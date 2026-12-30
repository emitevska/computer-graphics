import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import GUI from 'lil-gui';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 5, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const control = new OrbitControls(camera, renderer.domElement);

scene.add(new THREE.GridHelper(20, 20));

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(5, 10, 5);
scene.add(directionalLight);

// Pickable objects
const pickables = [];
const colors = [0x70d6ff, 0xff70a6, 0xff9770, 0xffd670];
const initialPositions = [];

for (let i = 0; i < 4; i++) {
    let geometry;

    if (i % 2 === 0) {
        geometry = new THREE.BoxGeometry(1, 1, 1);
    } else {
        geometry = new THREE.SphereGeometry(0.5, 32, 16);
    }

    const material = new THREE.MeshStandardMaterial({
        color: colors[i],
        emissive: 0x000000
    });

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set((i - 1.5) * 2, 0.5, 0);

    scene.add(mesh);
    pickables.push(mesh);
    initialPositions.push(mesh.position.clone());
}

// Raycaster and pointer
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let selected = null;
let hovered = null;
let dragging = false;

// Convert pointer position to NDC
function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    return pointer;
}

// Floor plane used for dragging
const plane = new THREE.Plane(
    new THREE.Vector3(0, 1, 0), 0
);

const intersection = new THREE.Vector3();
const dragOffset = new THREE.Vector3();

// GUI settings
const settings = {
    hoverHighlight: true,

    resetPositions: function () {
        pickables.forEach((object, i) => {
            object.position.copy(initialPositions[i]);
            object.material.emissive.setHex(0x000000);
        });

        selected = null;
        hovered = null;
        dragging = false;
        control.enabled = true;
    }
};

// Select an object
renderer.domElement.addEventListener('pointerdown', (event) => {

    if (event.button !== 0) return;

    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);

    const intersects = raycaster.intersectObjects(pickables);

    // Remove previous highlight
    if (selected) {
        selected.material.emissive.setHex(0x000000);
    }

    if (hovered) {
        hovered.material.emissive.setHex(0x000000);
        hovered = null;
    }

    selected = null;

    if (intersects.length > 0) {
        selected = intersects[0].object;

        // Highlight selected object
        selected.material.emissive.setHex(0x444444);

        // Start dragging
        dragging = true;
        control.enabled = false;

        // Calculate dragging offset
        if (raycaster.ray.intersectPlane(plane, intersection)) {
            dragOffset.copy(selected.position).sub(intersection);
        }

        renderer.domElement.setPointerCapture(event.pointerId);
    }

}, true);

// Drag objects and hover highlight
renderer.domElement.addEventListener('pointermove', (event) => {

    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);

    if (dragging && selected) {

        if (raycaster.ray.intersectPlane(plane, intersection)) {
            selected.position.x = intersection.x + dragOffset.x;
            selected.position.z = intersection.z + dragOffset.z;
        }

        return;
    }

    // Remove previous hover highlight
    if (hovered && hovered !== selected) {
        hovered.material.emissive.setHex(0x000000);
    }

    hovered = null;

    if (settings.hoverHighlight) {
        const intersects = raycaster.intersectObjects(pickables);

        if (intersects.length > 0) {
            hovered = intersects[0].object;

            if (hovered !== selected) {
                hovered.material.emissive.setHex(0x222222);
            }
        }
    }
});

// Stop dragging
function stopDragging(event) {
    dragging = false;
    control.enabled = true;

    if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
    }
}

renderer.domElement.addEventListener('pointerup', stopDragging);
renderer.domElement.addEventListener('pointercancel', stopDragging);

// GUI panel
const gui = new GUI();

gui.add(settings, 'hoverHighlight')
    .name('Hover Highlight')
    .onChange(() => {
        if (hovered && hovered !== selected) {
            hovered.material.emissive.setHex(0x000000);
        }

        hovered = null;
    });

gui.add(settings, 'resetPositions').name('Reset Positions');

// Window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    requestAnimationFrame(animate); //requestAnimationFrame is a method that tells the browser to call a specified function to update an animation before the next repaint. It is used to create smooth animations by synchronizing the animation with the browser's refresh rate.
    control.update(); //when we move our mouse camera moves with it, so we need to update the camera position
    renderer.render(scene, camera);
}

animate();