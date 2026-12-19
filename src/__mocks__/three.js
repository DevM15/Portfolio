// Lightweight Three.js manual mock for Jest/jsdom test runs (WebGL is unavailable in jsdom).
const noop = () => {};

class Vector2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  set(x, y) { this.x = x; this.y = y; return this; }
  lerp() { return this; }
}

class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
}

class Color {
  constructor() {}
  set() { return this; }
  getHex() { return 0; }
}

class Object3D {
  constructor() {
    this.position = new Vector3();
    this.rotation = new Vector3();
    this.userData = {};
    this.children = [];
    this.visible = true;
  }
  add(...objs) { this.children.push(...objs); }
}

class Group extends Object3D {}
class Mesh extends Object3D {
  constructor(geo, mat) {
    super();
    this.geometry = geo;
    this.material = mat;
  }
}
class Scene extends Object3D {}
class PerspectiveCamera extends Object3D {
  lookAt() {}
  updateProjectionMatrix() {}
}
class Material { dispose() {} }
class ShaderMaterial extends Material {
  constructor(opts = {}) { super(); this.uniforms = opts.uniforms || {}; }
}
class MeshStandardMaterial extends Material {}
class MeshPhysicalMaterial extends Material {}
class MeshBasicMaterial extends Material {}
class Geometry {
  rotateX() { return this; }
  dispose() {}
}
class Texture {
  constructor() { this.needsUpdate = false; }
  dispose() {}
}
class CanvasTexture extends Texture {
  constructor() { super(); this.wrapS = 0; this.wrapT = 0; this.repeat = { set: noop }; }
}
class Light extends Object3D {
  constructor() { super(); this.shadow = { mapSize: { set: noop } }; }
}
class Raycaster {
  setFromCamera() {}
  intersectObjects() { return []; }
}
class WebGLRenderer {
  constructor() {
    this.domElement = document.createElement('canvas');
    this.shadowMap = {};
  }
  setPixelRatio() {}
  setSize() {}
  render() {}
  dispose() {}
}

module.exports = {
  Vector2,
  Vector3,
  Color,
  Group,
  Mesh,
  Scene,
  PerspectiveCamera,
  ShaderMaterial,
  MeshStandardMaterial,
  MeshPhysicalMaterial,
  MeshBasicMaterial,
  BoxGeometry: Geometry,
  PlaneGeometry: Geometry,
  CylinderGeometry: Geometry,
  CircleGeometry: Geometry,
  RingGeometry: Geometry,
  CanvasTexture,
  AmbientLight: Light,
  DirectionalLight: Light,
  PointLight: Light,
  Raycaster,
  WebGLRenderer,
  RepeatWrapping: 1,
  SRGBColorSpace: 'srgb',
  ACESFilmicToneMapping: 1,
  PCFSoftShadowMap: 1,
  FrontSide: 0,
};
