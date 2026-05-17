// 3D Галактика - Собери кубики
// Игра на Three.js

let scene, camera, renderer;
let player, enemies = [], collectibles = [];
let score = 0;
let health = 3;
let gameActive = true;

// Клавиши
const keys = {};

// Инициализация
function init() {
    // Сцена
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000011);
    scene.fog = new THREE.Fog(0x000011, 500, 1000);

    // Камера
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
    camera.position.set(0, 15, 30);
    camera.lookAt(0, 0, 0);

    // Рендерер
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    document.body.appendChild(renderer.domElement);

    // Освещение
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 50, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Звезды
    createStars();

    // Плоскость
    const planeGeometry = new THREE.PlaneGeometry(200, 200);
    const planeMaterial = new THREE.MeshLambertMaterial({ color: 0x001a00 });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    scene.add(plane);

    // Игрок
    createPlayer();

    // Враги
    for (let i = 0; i < 5; i++) {
        createEnemy();
    }

    // Предметы для сбора
    for (let i = 0; i < 10; i++) {
        createCollectible();
    }

    // События
    window.addEventListener('keydown', (e) => keys[e.key.toLowerCase()] = true);
    window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('resize', onWindowResize);

    animate();
}

// Создание игрока
function createPlayer() {
    const geometry = new THREE.BoxGeometry(2, 3, 2);
    const material = new THREE.MeshStandardMaterial({ color: 0x0099ff });
    player = new THREE.Mesh(geometry, material);
    player.position.y = 2;
    player.castShadow = true;
    player.receiveShadow = true;
    player.velocity = new THREE.Vector3();
    scene.add(player);
}

// Создание врага
function createEnemy() {
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const enemy = new THREE.Mesh(geometry, material);
    enemy.position.set(
        (Math.random() - 0.5) * 150,
        2,
        (Math.random() - 0.5) * 150
    );
    enemy.castShadow = true;
    enemy.receiveShadow = true;
    enemy.velocity = new THREE.Vector3();
    scene.add(enemy);
    enemies.push(enemy);
}

// Создание предмета для сбора
function createCollectible() {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ 
        color: 0xffff00,
        emissive: 0xffff00,
        emissiveIntensity: 0.5
    });
    const collectible = new THREE.Mesh(geometry, material);
    collectible.position.set(
        (Math.random() - 0.5) * 150,
        1,
        (Math.random() - 0.5) * 150
    );
    collectible.castShadow = true;
    collectible.receiveShadow = true;
    collectible.rotation.x = Math.random();
    collectible.rotation.y = Math.random();
    scene.add(collectible);
    collectibles.push(collectible);
}

// Создание звезд
function createStars() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 1 });

    const starsVertices = [];
    for (let i = 0; i < 1000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starsVertices.push(x, y, z);
    }

    starsGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(starsVertices), 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

// Движение игрока
function updatePlayer() {
    const speed = 0.5;
    const direction = new THREE.Vector3();

    if (keys['w'] || keys['arrowup']) direction.z -= 1;
    if (keys['s'] || keys['arrowdown']) direction.z += 1;
    if (keys['a'] || keys['arrowleft']) direction.x -= 1;
    if (keys['d'] || keys['arrowright']) direction.x += 1;

    if (direction.length() > 0) {
        direction.normalize();
        player.position.add(direction.multiplyScalar(speed));
    }

    // Границы
    player.position.x = Math.max(-95, Math.min(95, player.position.x));
    player.position.z = Math.max(-95, Math.min(95, player.position.z));

    // Обновление камеры
    const cameraDistance = 30;
    const cameraHeight = 20;
    camera.position.x = player.position.x;
    camera.position.y = player.position.y + cameraHeight;
    camera.position.z = player.position.z + cameraDistance;
    camera.lookAt(player.position.x, player.position.y + 1, player.position.z);
}

// Движение врагов
function updateEnemies() {
    enemies.forEach(enemy => {
        const direction = new THREE.Vector3().subVectors(player.position, enemy.position);
        direction.normalize();
        enemy.position.add(direction.multiplyScalar(0.2));

        // Проверка столкновения с игроком
        if (player.position.distanceTo(enemy.position) < 3) {
            health--;
            updateUI();
            enemy.position.set(
                (Math.random() - 0.5) * 150,
                2,
                (Math.random() - 0.5) * 150
            );

            if (health <= 0) {
                endGame();
            }
        }

        // Вращение
        enemy.rotation.x += 0.01;
        enemy.rotation.y += 0.01;
    });
}

// Проверка сбора предметов
function checkCollectibles() {
    for (let i = collectibles.length - 1; i >= 0; i--) {
        if (player.position.distanceTo(collectibles[i].position) < 2) {
            scene.remove(collectibles[i]);
            collectibles.splice(i, 1);
            score += 10;
            updateUI();
            createCollectible();
        }
    }
}

// Вращение предметов
function updateCollectibles() {
    collectibles.forEach(collectible => {
        collectible.rotation.x += 0.02;
        collectible.rotation.y += 0.02;
        collectible.position.y += Math.sin(Date.now() * 0.001) * 0.01;
    });
}

// Обновление UI
function updateUI() {
    document.getElementById('score').textContent = `Очки: ${score}`;
    document.getElementById('health').textContent = `❤️ Здоровье: ${health}`;
}

// Конец игры
function endGame() {
    gameActive = false;
    document.getElementById('gameOver').style.display = 'block';
    document.getElementById('finalScore').textContent = `Ваш счет: ${score}`;
}

// Обработка размера окна
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Обработка движения мыши (для будущей реализации)
function onMouseMove(event) {
    // Можно добавить поворот камеры по мыши
}

// Анимация
function animate() {
    requestAnimationFrame(animate);

    if (gameActive) {
        updatePlayer();
        updateEnemies();
        checkCollectibles();
        updateCollectibles();
    }

    renderer.render(scene, camera);
}

// Запуск игры при загрузке
window.addEventListener('load', init);
