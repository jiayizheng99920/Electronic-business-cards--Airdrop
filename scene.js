import * as THREE from './vendor/three.module.min.js'

const vertexShader = `
varying vec3 surfaceNormal;
varying vec3 viewer;
void main() {
    vec4 point = modelViewMatrix * vec4(position, 1.0);
    surfaceNormal = normalize(normalMatrix * normal);
    viewer = -point.xyz;
    gl_Position = projectionMatrix * point;
}
`

const fragmentShader = `
uniform vec3 tint;
varying vec3 surfaceNormal;
varying vec3 viewer;
void main() {
    vec3 normal = normalize(surfaceNormal);
    vec3 eye = normalize(viewer);
    vec3 reflected = reflect(-eye, normal);
    float rim = pow(1.0 - max(dot(normal, eye), 0.0), 2.7);
    float broad = pow(max(dot(normal, normalize(vec3(-0.6, 0.7, 0.6))), 0.0), 1.7);
    float strip = exp(-44.0 * abs(reflected.y - 0.62)) * smoothstep(-0.7, 0.35, reflected.x);
    float accent = pow(max(dot(reflected, normalize(vec3(0.4, -0.2, 0.85))), 0.0), 40.0);
    vec3 glass = tint * (0.06 + broad * 0.43 + rim * 0.59);
    glass += vec3(0.92, 0.98, 1.0) * (strip * 0.80 + accent * 0.65);
    gl_FragColor = vec4(glass, 0.74 + rim * 0.25);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
`

function sculptureGeometry(shape) {
    if (shape === 'gem') return new THREE.IcosahedronGeometry(1.20, 0)
    if (shape === 'rings') return new THREE.TorusGeometry(0.92, 0.29, 26, 100)
    return new THREE.TorusKnotGeometry(0.81, 0.27, 144, 28, 2, 3)
}

export function mountScene(surface, initial) {
    const renderer = new THREE.WebGLRenderer({
        canvas: surface.querySelector('canvas'),
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
    })
    renderer.setClearColor(0, 0)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40)
    camera.position.set(0, 0.25, 5.8)
    camera.lookAt(0, 0, 0)
    const pivot = new THREE.Group()
    scene.add(pivot)
    const material = new THREE.ShaderMaterial({
        uniforms: {tint: {value: new THREE.Color(initial.color)}},
        vertexShader,
        fragmentShader,
        transparent: true
    })
    const shape = new THREE.Mesh(sculptureGeometry(initial.shape), material)
    pivot.add(shape)
    const outline = new THREE.Mesh(
        new THREE.TorusGeometry(1.53, 0.007, 8, 128),
        new THREE.MeshBasicMaterial({color: 0xaed6cb, opacity: 0.47, transparent: true})
    )
    outline.rotation.set(-0.9, 0.46, -0.4)
    scene.add(outline)

    const target = new THREE.Vector2()
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = true
    let pressed = false
    let frame = 0
    let phase = 0
    let last = 0

    function draw(now) {
        frame = 0
        const delta = last ? Math.min((now - last) / 1000, 0.05) : 0
        last = now
        if (!motion.matches) phase += delta
        const follow = 1 - Math.exp(-11 * delta)
        pivot.rotation.x = THREE.MathUtils.lerp(pivot.rotation.x, motion.matches ? 0.22 : 0.22 + target.y * 0.38, follow)
        pivot.rotation.y = THREE.MathUtils.lerp(pivot.rotation.y, motion.matches ? -0.48 : -0.48 + target.x * 0.56, follow)
        shape.rotation.z = 0.25 + phase * 0.21
        const scale = THREE.MathUtils.lerp(pivot.scale.x, pressed && !motion.matches ? 0.88 : 1, follow)
        pivot.scale.setScalar(scale)
        renderer.render(scene, camera)
        if (!motion.matches && visible && !document.hidden) wake()
    }

    function wake() {
        if (!frame) frame = requestAnimationFrame(draw)
    }
    function resize() {
        const {clientWidth: width, clientHeight: height} = surface
        if (!width || !height) return
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        camera.position.z = Math.max(5.3, 5.3 / camera.aspect)
        camera.updateProjectionMatrix()
        wake()
    }
    function aim(event) {
        const rect = surface.getBoundingClientRect()
        target.set((event.clientX - rect.left) / rect.width * 2 - 1, (event.clientY - rect.top) / rect.height * 2 - 1)
    }

    new ResizeObserver(resize).observe(surface)
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible) wake()
    }).observe(surface)
    motion.addEventListener('change', wake)
    document.addEventListener('visibilitychange', wake)
    surface.addEventListener('pointermove', aim)
    surface.addEventListener('pointerdown', aim)
    surface.addEventListener('pointerdown', () => { pressed = true })
    function release() {
        pressed = false
        target.set(0, 0)
    }
    surface.addEventListener('pointerleave', release)
    surface.addEventListener('pointercancel', release)
    window.addEventListener('pointerup', release)
    surface.querySelector('canvas').addEventListener('webglcontextrestored', wake)
    pivot.rotation.set(0.22, -0.48, 0)
    resize()

    let current = initial
    return project => {
        if (project === current) return
        shape.geometry.dispose()
        shape.geometry = sculptureGeometry(project.shape)
        material.uniforms.tint.value.set(project.color)
        current = project
        wake()
    }
}
