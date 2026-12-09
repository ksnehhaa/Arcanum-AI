import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { CSS2DRenderer, CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";

const WALL_HEIGHT = 70;
const OPEN_ANGLE = 1.3; // radians, ~75°
const CLICK_THRESHOLD = 5; // px of movement allowed to still count as a click

const toColor = (type) => {
  const palette = {
    "Living Room": 0xb5d4f4,
    "Dining Room": 0xb5d4f4,
    Kitchen: 0xc0dd97,
    "Home Office": 0xfac775,
    "Master Bedroom": 0xf0997b,
    Bedroom: 0xf0997b,
    "Guest Bedroom": 0xf0997b,
    Bathroom: 0xd3d1c7,
    Laundry: 0xd6d3c8,
    Garage: 0xcfcac0,
  };
  return palette[type] ?? 0xe7e5df;
};

const toFeet = (units) => Math.round(units / 10);

const makeLabel = (room) => {
  const el = document.createElement("div");
  el.style.cssText = `
    pointer-events: none;
    text-align: center;
    font-family: inherit;
    white-space: nowrap;
    transform: translate(-50%, -50%);
  `;
  el.innerHTML = `
    <div style="font-size:12px;font-weight:600;color:#111827;text-shadow:0 1px 2px rgba(255,255,255,0.8)">${room.type}</div>
    <div style="font-size:10px;color:#4B5563;text-shadow:0 1px 2px rgba(255,255,255,0.8)">${toFeet(room.width)}' × ${toFeet(room.height)}'</div>
  `;
  return el;
};

const box = (w, h, d, color) =>
  new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));

const cyl = (r, h, color, rotateFlat = false) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), new THREE.MeshLambertMaterial({ color }));
  if (rotateFlat) m.rotation.z = Math.PI / 2;
  return m;
};

const FURNITURE_BUILDERS = {
  bed: (size) => {
    const g = new THREE.Group();
    const mattress = box(size * 0.62, 9, size * 0.82, 0xdce3ea);
    mattress.position.y = 4.5;
    const pillow = box(size * 0.5, 4, size * 0.16, 0xffffff);
    pillow.position.set(0, 9, -size * 0.3);
    g.add(mattress, pillow);
    return g;
  },
  bathroom: (size) => {
    const g = new THREE.Group();
    const base = box(12, 12, 14, 0xf5f5f3);
    base.position.set(-size * 0.22, 6, size * 0.28);
    const bowl = cyl(6, 6, 0xffffff);
    bowl.position.set(-size * 0.22, 15, size * 0.28);
    const sink = box(16, 6, 10, 0xf5f5f3);
    sink.position.set(size * 0.26, 18, -size * 0.3);
    g.add(base, bowl, sink);
    return g;
  },
  kitchen: (size) => {
    const g = new THREE.Group();
    const island = box(size * 0.4, 20, size * 0.22, 0xb0824b);
    island.position.y = 10;
    const top = box(size * 0.42, 2, size * 0.24, 0xeceae4);
    top.position.y = 20.5;
    g.add(island, top);
    return g;
  },
  livingRoom: (size) => {
    const g = new THREE.Group();
    const seat = box(size * 0.55, 10, size * 0.22, 0x7c8ca0);
    seat.position.set(0, 5, size * 0.28);
    const back = box(size * 0.55, 16, 6, 0x7c8ca0);
    back.position.set(0, 10, size * 0.28 + size * 0.11 + 3);
    const table = box(size * 0.2, 7, size * 0.14, 0xa9784f);
    table.position.set(0, 3.5, -size * 0.1);
    g.add(seat, back, table);
    return g;
  },
  diningRoom: (size) => {
    const g = new THREE.Group();
    const top = box(size * 0.4, 3, size * 0.26, 0xa9784f);
    top.position.y = 16;
    g.add(top);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([lx, lz]) => {
      const leg = cyl(1.4, 16, 0x8a6240);
      leg.position.set(lx * size * 0.17, 8, lz * size * 0.1);
      g.add(leg);
    });
    return g;
  },
  office: (size) => {
    const g = new THREE.Group();
    const desk = box(size * 0.4, 16, size * 0.2, 0x8a6240);
    desk.position.set(0, 8, -size * 0.2);
    const chair = box(10, 14, 10, 0x4b5563);
    chair.position.set(0, 7, size * 0.1);
    g.add(desk, chair);
    return g;
  },
  garage: (size) => {
    const g = new THREE.Group();
    const body = box(size * 0.34, 14, size * 0.6, 0x7a2e2e);
    body.position.y = 9;
    const cabin = box(size * 0.3, 10, size * 0.28, 0x5a2222);
    cabin.position.set(0, 18, -size * 0.05);
    g.add(body, cabin);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([wx, wz]) => {
      const wheel = cyl(5, 4, 0x1f2937, true);
      wheel.position.set(wx * size * 0.16, 5, wz * size * 0.22);
      g.add(wheel);
    });
    return g;
  },
  laundry: (size) => {
    const g = new THREE.Group();
    const washer = box(size * 0.28, 18, size * 0.24, 0xf0f0ee);
    washer.position.set(-size * 0.17, 9, 0);
    const dryer = box(size * 0.28, 18, size * 0.24, 0xe5e5e2);
    dryer.position.set(size * 0.17, 9, 0);
    g.add(washer, dryer);
    return g;
  },
  staircase: (size) => {
    const g = new THREE.Group();
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const step = box(size * 0.7, 4, size * 0.9 * ((steps - i) / steps), 0xcdbfa8);
      step.position.set(0, i * 7 + 2, -size * 0.3 + i * (size * 0.08));
      g.add(step);
    }
    return g;
  },
};

const FURNITURE_FOR_TYPE = {
  "Master Bedroom": "bed",
  Bedroom: "bed",
  "Guest Bedroom": "bed",
  Bathroom: "bathroom",
  Washroom: "bathroom",
  Kitchen: "kitchen",
  "Living Room": "livingRoom",
  "Dining Room": "diningRoom",
  "Home Office": "office",
  Office: "office",
  "Manager Cabin": "office",
  Garage: "garage",
  Laundry: "laundry",
  Staircase: "staircase",
};

const buildFurniture = (room) => {
  const key = FURNITURE_FOR_TYPE[room.type];
  const builder = key && FURNITURE_BUILDERS[key];
  if (!builder) return null;
  return builder(Math.min(room.width, room.height));
};

// ---- Door leaf: a hinge Group containing the leaf mesh, offset so it
//      rotates around one edge instead of its own center ----
const buildDoorLeaf = (door, room, cx, cz) => {
  const horizontalSpan = door.side === "top" || door.side === "bottom";
  const leafHeight = WALL_HEIGHT * 0.78;
  const leafThickness = 3;

  const spanStart = horizontalSpan ? door.x : door.y;
  const spanEnd = spanStart + door.width;
  const hingeAtStart = door.swing !== "right";
  const hingeCoord = hingeAtStart ? spanStart : spanEnd;

  const hingeWorldX = (horizontalSpan ? hingeCoord : door.x) - cx;
  const hingeWorldZ = (horizontalSpan ? door.y : hingeCoord) - cz;

  const leafMesh = horizontalSpan
    ? box(door.width, leafHeight, leafThickness, 0x8b5e34)
    : box(leafThickness, leafHeight, door.width, 0x8b5e34);

  const offset = (hingeAtStart ? 1 : -1) * (door.width / 2);
  if (horizontalSpan) leafMesh.position.x = offset;
  else leafMesh.position.z = offset;
  leafMesh.position.y = leafHeight / 2;

  // Pick swing direction so the leaf opens toward the owning room's center,
  // not outward through the wall.
  const closedTip = horizontalSpan
    ? new THREE.Vector3(hingeWorldX + offset * 2, 0, hingeWorldZ)
    : new THREE.Vector3(hingeWorldX, 0, hingeWorldZ + offset * 2);

  const roomCenter = new THREE.Vector3(
    room.x + room.width / 2 - cx,
    0,
    room.y + room.height / 2 - cz
  );

  const tryAngle = (angle) => {
    const rel = closedTip.clone().sub(new THREE.Vector3(hingeWorldX, 0, hingeWorldZ));
    rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    return rel.add(new THREE.Vector3(hingeWorldX, 0, hingeWorldZ));
  };

  const posTip = tryAngle(OPEN_ANGLE);
  const negTip = tryAngle(-OPEN_ANGLE);
  const swingSign =
    posTip.distanceTo(roomCenter) < negTip.distanceTo(roomCenter) ? 1 : -1;

  const hingeGroup = new THREE.Group();
  hingeGroup.position.set(hingeWorldX, 0, hingeWorldZ);
  hingeGroup.add(leafMesh);
  hingeGroup.userData = { isDoor: true, swingSign, open: false, angle: 0 };
  leafMesh.userData = { hingeGroup };

  return { hingeGroup, leafMesh };
};

const Scene3D = ({ rooms, walls }) => {
  const containerRef = useRef(null);
  const [roofMode, setRoofMode] = useState("flat"); // 'none' | 'flat' | 'pitched'

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !rooms?.length || !walls?.length) return;

    const W = container.clientWidth;
    const H = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, W / H, 1, 5000);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.top = "0";
    renderer.domElement.style.left = "0";
    container.appendChild(renderer.domElement);

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(W, H);
    labelRenderer.domElement.style.position = "absolute";
    labelRenderer.domElement.style.top = "0";
    labelRenderer.domElement.style.left = "0";
    labelRenderer.domElement.style.pointerEvents = "none";
    container.appendChild(labelRenderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 0.5);
    dl.position.set(200, 400, 300);
    scene.add(dl);

    const minX = Math.min(...rooms.map((r) => r.x));
    const minY = Math.min(...rooms.map((r) => r.y));
    const maxX = Math.max(...rooms.map((r) => r.x + r.width));
    const maxY = Math.max(...rooms.map((r) => r.y + r.height));
    const cx = (minX + maxX) / 2;
    const cz = (minY + maxY) / 2;
    const span = Math.max(maxX - minX, maxY - minY);

    const group = new THREE.Group();
    const doorGroups = [];

    rooms.forEach((r) => {
      const geo = new THREE.BoxGeometry(r.width, 3, r.height);
      const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: toColor(r.type) }));
      const roomCenterX = r.x + r.width / 2 - cx;
      const roomCenterZ = r.y + r.height / 2 - cz;
      mesh.position.set(roomCenterX, -1.5, roomCenterZ);
      group.add(mesh);

      const furniture = buildFurniture(r);
      if (furniture) {
        furniture.position.set(roomCenterX, 0, roomCenterZ);
        group.add(furniture);
      }

      const label = new CSS2DObject(makeLabel(r));
      label.position.set(roomCenterX, 3, roomCenterZ);
      group.add(label);

      (r.doors || []).forEach((door) => {
        const { hingeGroup } = buildDoorLeaf(door, r, cx, cz);
        group.add(hingeGroup);
        doorGroups.push(hingeGroup);
      });
    });

    walls.forEach((w) => {
      const len = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
      if (len <= 0) return;
      const geo = new THREE.BoxGeometry(len, WALL_HEIGHT, w.thickness || 6);
      const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xfafaf7 }));
      const midx = (w.x1 + w.x2) / 2;
      const midz = (w.y1 + w.y2) / 2;
      mesh.position.set(midx - cx, WALL_HEIGHT / 2, midz - cz);
      mesh.rotation.y = -Math.atan2(w.y2 - w.y1, w.x2 - w.x1);
      group.add(mesh);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: 0xd3d1c7 })
      );
      edges.position.copy(mesh.position);
      edges.rotation.copy(mesh.rotation);
      group.add(edges);
    });

    // ---- Roof ----
    let roofMeshes = [];
    const buildRoof = (mode) => {
      roofMeshes.forEach((m) => group.remove(m));
      roofMeshes = [];
      if (mode === "none") return;

      const w = maxX - minX + 30;
      const d = maxY - minY + 30;
      const rcx = (minX + maxX) / 2 - cx;
      const rcz = (minY + maxY) / 2 - cz;

      if (mode === "flat") {
        const roof = box(w, 3, d, 0x8b7e6e);
        roof.position.set(rcx, WALL_HEIGHT + 2, rcz);
        group.add(roof);
        roofMeshes.push(roof);
        return;
      }

      // pitched: two sloped panels meeting at a ridge along the longer axis
      const ridgeHeight = WALL_HEIGHT + 45;
      const alongX = w >= d;
      const panelLen = alongX ? w : d;
      const halfSpan = (alongX ? d : w) / 2;
      const slopeLen = Math.hypot(halfSpan, ridgeHeight - WALL_HEIGHT);
      const tilt = Math.atan2(ridgeHeight - WALL_HEIGHT, halfSpan);

      [1, -1].forEach((side) => {
        const panel = new THREE.Mesh(
          new THREE.PlaneGeometry(panelLen, slopeLen),
          new THREE.MeshLambertMaterial({ color: 0x8b5a4a, side: THREE.DoubleSide })
        );
        if (alongX) {
          panel.rotation.x = -Math.PI / 2 + side * tilt;
          panel.rotation.z = 0;
          panel.position.set(rcx, WALL_HEIGHT + (ridgeHeight - WALL_HEIGHT) / 2, rcz + (side * halfSpan) / 2);
        } else {
          panel.rotation.x = -Math.PI / 2;
          panel.rotation.y = Math.PI / 2;
          panel.rotation.z = side * tilt;
          panel.position.set(rcx + (side * halfSpan) / 2, WALL_HEIGHT + (ridgeHeight - WALL_HEIGHT) / 2, rcz);
        }
        group.add(panel);
        roofMeshes.push(panel);
      });
    };
    buildRoof(roofMode);

    scene.add(group);

    const dist = Math.max(span * 1.4, 400);
    camera.position.set(0, dist * 0.85, dist);
    camera.lookAt(0, 0, 0);

    // ---- Interaction: drag to rotate, click (minimal movement) to toggle a door ----
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let downX = 0;
    let downY = 0;
    let moved = 0;

    const setPointerFromEvent = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const leafMeshes = () =>
      doorGroups.flatMap((g) => g.children.filter((c) => c.isMesh));

    const onDown = (e) => {
      dragging = true;
      downX = e.clientX;
      downY = e.clientY;
      moved = 0;
      container.style.cursor = "grabbing";
    };
    const onUp = (e) => {
      dragging = false;
      container.style.cursor = "grab";

      if (moved <= CLICK_THRESHOLD) {
        setPointerFromEvent(e);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(leafMeshes());
        if (hits.length > 0) {
          const hingeGroup = hits[0].object.userData.hingeGroup;
          hingeGroup.userData.open = !hingeGroup.userData.open;
        }
      }
    };
    const onMove = (e) => {
      if (dragging) {
        const dx = e.clientX - downX;
        moved = Math.max(moved, Math.abs(dx));
        group.rotation.y += (e.clientX - downX) * 0.006;
        downX = e.clientX;
        return;
      }
      setPointerFromEvent(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(leafMeshes());
      container.style.cursor = hits.length > 0 ? "pointer" : "grab";
    };

    container.style.cursor = "grab";
    container.style.position = "relative";
    container.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onMove);

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);

      doorGroups.forEach((g) => {
        const target = g.userData.open ? g.userData.swingSign * OPEN_ANGLE : 0;
        g.userData.angle += (target - g.userData.angle) * 0.18;
        g.rotation.y = g.userData.angle;
      });

      renderer.render(scene, camera);
      labelRenderer.render(scene, camera);
    };
    animate();

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      labelRenderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onMove);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      renderer.dispose();
      container.removeChild(renderer.domElement);
      container.removeChild(labelRenderer.domElement);
    };
  }, [rooms, walls, roofMode]);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

      <div
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          display: "flex",
          gap: 6,
          zIndex: 2,
        }}
      >
        {["none", "flat", "pitched"].map((mode) => (
          <button
            key={mode}
            onClick={() => setRoofMode(mode)}
            style={{
              padding: "6px 10px",
              fontSize: 12,
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,0.15)",
              background: roofMode === mode ? "#10B981" : "rgba(20,20,20,0.5)",
              color: roofMode === mode ? "#000" : "#fff",
              cursor: "pointer",
              textTransform: "capitalize",
            }}
          >
            {mode === "none" ? "No roof" : mode}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Scene3D;