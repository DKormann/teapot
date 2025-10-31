export {}




const link  = document.createElement("a")

link.href = "https://github.com/DKormann/teapot"
link.innerText = "github.com/DKormann/"

document.body.appendChild(h2("SRC:", link))


import * as THREE from "three";
// Import the teapot geometry from Three.js examples
import { TeapotGeometry } from "three/examples/jsm/geometries/TeapotGeometry.js";
import { h2 } from "./html";



const controlsDiv = document.createElement("div");
controlsDiv.style.cssText = "position: fixed; bottom: 20px; left: 20px; z-index: 100; color: white; font-size: 16px;";
document.body.appendChild(controlsDiv);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202020);

// Create canvas and renderer
const canvas = document.createElement("canvas");
canvas.width = 1024;
canvas.height = 1024;
document.body.appendChild(canvas);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(1024, 1024);

// Camera setup
const camera = new THREE.PerspectiveCamera(
  75,
  1024 / 1024,
  0.1,
  100
);
camera.position.z = 5;
scene.add(camera);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

// Create teapot mesh
const teapotGeometry = new TeapotGeometry(0.7, 12, true, true, true, false, true);

const teapotMaterial = new THREE.MeshStandardMaterial({
  color: 0x00ff88,
  metalness: 0.3,
  roughness: 0.4,
});

const teapot = new THREE.Mesh(teapotGeometry, teapotMaterial);
scene.add(teapot);

// Generate 10 images with random rotations
async function generateImages() {
  const numImages = 10;
  const images: { blob: Blob; rotation: { x: number; y: number; z: number } }[] = [];

  for (let i = 0; i < numImages; i++) {
    // Generate random rotations
    const rotationX = Math.random() * Math.PI * 2;
    const rotationY = Math.random() * Math.PI * 2;
    const rotationZ = Math.random() * Math.PI * 2;

    // Apply random shear to geometry for variation
    const shearXY = (Math.random() - 0.5) * 1.5;
    const shearXZ = (Math.random() - 0.5) * 1.5;
    const shearYZ = (Math.random() - 0.5) * 1.2;

    // Construct a shear matrix
    const shearMatrix = new THREE.Matrix4().set(
      1, shearXY, shearXZ, 0,
      0,     1, shearYZ, 0,
      0,     0,     1,   0,
      0,     0,     0,   1
    );

    // Clone geometry and apply shear
    const clonedGeometry = teapotGeometry.clone();
    clonedGeometry.applyMatrix4(shearMatrix);

    // Update teapot
    teapot.geometry = clonedGeometry;
    teapot.rotation.x = rotationX;
    teapot.rotation.y = rotationY;
    teapot.rotation.z = rotationZ;

    // Render
    renderer.render(scene, camera);

    // Convert canvas to blob
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob!);
      });
    });

    images.push({
      blob,
      rotation: { x: rotationX, y: rotationY, z: rotationZ },
    });

    // Update progress
    controlsDiv.innerHTML = `Generating images: ${i + 1}/${numImages}`;
  }

  // Create download buttons
  controlsDiv.innerHTML = "<h2 style='margin-top: 0;'>Download Images:</h2>";

  images.forEach((image, index) => {
    const button = document.createElement("button");
    button.innerText = `Download Image ${index + 1}`;
    button.style.cssText = `
      display: block;
      margin: 10px 0;
      padding: 10px 20px;
      background-color: #00ff88;
      color: #000;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 14px;
      font-weight: bold;
    `;

    button.onmouseover = () => {
      button.style.backgroundColor = "#00dd77";
    };

    button.onmouseout = () => {
      button.style.backgroundColor = "#00ff88";
    };

    button.onclick = () => {
      const url = URL.createObjectURL(image.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `teapot_${index + 1}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    controlsDiv.appendChild(button);
  });

  // Add a button to download all as a zip
  const downloadAllButton = document.createElement("button");
  downloadAllButton.innerText = "Download All as ZIP";
  downloadAllButton.style.cssText = `
    display: block;
    margin: 20px 0 10px 0;
    padding: 10px 20px;
    background-color: #ff8800;
    color: #fff;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
    font-weight: bold;
  `;

  downloadAllButton.onmouseover = () => {
    downloadAllButton.style.backgroundColor = "#dd7700";
  };

  downloadAllButton.onmouseout = () => {
    downloadAllButton.style.backgroundColor = "#ff8800";
  };

  downloadAllButton.onclick = async () => {
    // Dynamically import JSZip
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();

    images.forEach((image, index) => {
      zip.file(`teapot_${index + 1}.png`, image.blob);
    });

    const zipBlob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "teapot_images.zip";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  controlsDiv.appendChild(downloadAllButton);
}

// Start generating images
generateImages();





