const canvas = document.getElementById("bg");

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
75,
window.innerWidth / window.innerHeight,
0.1,
1000
);

const renderer = new THREE.WebGLRenderer({
canvas,
alpha:true,
antialias:true
});

renderer.setSize(window.innerWidth,window.innerHeight);

renderer.setPixelRatio(window.devicePixelRatio);

camera.position.z = 30;

const geometry = new THREE.TorusGeometry(10,3,16,100);

const material = new THREE.MeshStandardMaterial({
color:0x3b82f6,
wireframe:true
});

const torus = new THREE.Mesh(geometry,material);

scene.add(torus);

const light = new THREE.PointLight(0xffffff,2);
light.position.set(20,20,20);
scene.add(light);

function animate(){

requestAnimationFrame(animate);

torus.rotation.x += 0.003;
torus.rotation.y += 0.004;
torus.rotation.z += 0.002;

renderer.render(scene,camera);

}

animate();

window.addEventListener("resize",()=>{

camera.aspect = window.innerWidth/window.innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(window.innerWidth,window.innerHeight);

});