import * as THREE from 'three';

class SolarSystem {
    constructor() {
        this.EARTH_ORBIT_RADIUS = 20;
        this.CAMERA_DISTANCE = 30;
        this.earthAngle = Math.PI;
        this.earthOrbitSpeed = 0.5;

        this.init();
        this.animate();
    }
    init() {
        this.scene = new THREE.Scene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLights();
        this.createSun();
        this.loadEarth();
        this.createOrbit();
    }
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = this.CAMERA_DISTANCE;
        this.camera.position.y = 15;
        this.camera.lookAt(0, 0, 0);
    }
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(this.renderer.domElement);
        
        this.onResize = this.onResize.bind(this);
        window.addEventListener('resize', this.onResize);
    }
    setupLights() {
        this.scene.add(new THREE.AmbientLight(0x404040));
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 3, 5);
        this.scene.add(directionalLight);
    }
    createSun() {
        const geometry = new THREE.SphereGeometry(5, 32, 32);
        const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        this.sun = new THREE.Mesh(geometry, material);
        this.scene.add(this.sun);
    }

    loadEarth() {
        const geometry = new THREE.SphereGeometry(2, 32, 32);
        const textureLoader = new THREE.TextureLoader();
        
        textureLoader.load('./assets/img/image.png',
            (texture) => {
                const material = new THREE.MeshPhongMaterial({
                    map: texture,
                    specular: new THREE.Color(0x333333),
                    shininess: 30
                });
                this.earth = new THREE.Mesh(geometry, material);
                this.scene.add(this.earth);
            },
            undefined,
            (err) => {
                console.error('Ошибка загрузки текстуры:', err);
                const material = new THREE.MeshBasicMaterial({ color: 0x0000ff });
                this.earth = new THREE.Mesh(geometry, material);
                this.scene.add(this.earth);
            }
        );
    }

    createOrbit() {
        const geometry = new THREE.RingGeometry(this.EARTH_ORBIT_RADIUS - 0.1, this.EARTH_ORBIT_RADIUS + 0.1, 64);
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.3
        });
        this.orbit = new THREE.Mesh(geometry, material);
        this.orbit.rotation.x = Math.PI / 2;
        this.scene.add(this.orbit);
    }

    animate() {
        this.clock = new THREE.Clock();
        this.render();
    }

    render() {
        requestAnimationFrame(this.render.bind(this));
        const delta = this.clock.getDelta();
        if (this.earth) {
            this.earthAngle += this.earthOrbitSpeed * delta;
            this.earth.position.x = Math.cos(this.earthAngle) * this.EARTH_ORBIT_RADIUS;
            this.earth.position.z = Math.sin(this.earthAngle) * this.EARTH_ORBIT_RADIUS;
            this.earth.rotation.y += 0.01 * delta;
        }
        this.renderer.render(this.scene, this.camera);
    }
    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    dispose() {
        window.removeEventListener('resize', this.onResize);
    }
}
new SolarSystem();