/**
 * Thư viện động vật THẬT (quy tắc R5) — không tự nặn con vật nữa.
 * Nguồn: Objaverse (chỉ giấy phép "by" = CC BY 4.0 hoặc "cc0") và
 * BarramundiFish CC0 của Khronos. Mỗi con: giảm lưới ~8–20k tam giác,
 * texture 512–1024 webp, nén meshopt, < 600 KB, để dạng .glb.b64
 * (kênh đẩy code chỉ nhận UTF-8), tải lười khi mở bài, cache một lần.
 * Tác giả/đường dẫn/giấy phép từng mô hình: REAL_ANIMAL_SOURCES dưới
 * đây + public/models/animals/README.md + trang Nguồn mô hình 3D.
 *
 * Cách dùng:
 *   <RealAnimal id="frog" size={2.2} position={[0,0,0]} rotation={[0,0.4,0]} partId="frog" />
 * - size: chiều dài nhất của hộp bao sau chuẩn hoá (đơn vị cảnh).
 * - ground: true = đáy hộp bao chạm mặt phẳng y = position[1].
 * - opacity < 1: thân bán trong (vd chim thấy phổi/túi khí bên trong).
 * - flip: lật gương trục x (đổi hướng đầu) khi mô hình gốc quay ngược.
 */
import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Part } from '../engine';

export interface RealAnimalSource {
  id: string;
  nameVi: string;
  /** Tên mô hình gốc */
  title: string;
  author: string;
  /** Trang mô hình gốc (Sketchfab/Khronos) */
  url: string;
  license: 'CC BY 4.0' | 'CC0 1.0';
  /** File trong public/models/animals/ */
  file: string;
  triangles: number;
  bytes: number;
  /** Xoay mặc định để con vật đứng thẳng, đầu hướng +x (radian) */
  rotation: [number, number, number];
  note?: string;
}

export const REAL_ANIMAL_SOURCES: RealAnimalSource[] = [
  {
    id: 'fish', nameVi: 'Cá', title: 'Barramundi Fish', author: 'Microsoft',
    url: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/BarramundiFish',
    license: 'CC0 1.0', file: 'fish.glb.b64', triangles: 3864, bytes: 355350,
    rotation: [0, -Math.PI / 2, 0], note: 'Đầu hướng -z trong file gốc (đuôi +z, suy từ mặt cắt thân); xoay để đầu hướng +x.',
  },
  {
    id: "frog", nameVi: "Ếch", title: "Frog", author: "Bogdan_Lapitsky",
    url: "https://sketchfab.com/3d-models/eb219212147f4d84b88f8e103af8ea10",
    license: "CC BY 4.0", file: "frog.glb.b64", triangles: 1958, bytes: 73824,
    rotation: [0, Math.PI / 2, 0],
  },
  {
    id: "tadpole", nameVi: "Nòng nọc", title: "ツチガエル おたまじゃくし Tadpole, Glandirana rugosa", author: "ffish.asia / floraZia.com",
    url: "https://sketchfab.com/3d-models/af5f1d0dd4854759aefa122520714a52",
    license: "CC BY 4.0", file: "tadpole.glb.b64", triangles: 13160, bytes: 325644,
    rotation: [0, Math.PI, 0],
  },
  {
    id: "chicken", nameVi: "Gà mái", title: "Chicken", author: "pooiloui2",
    url: "https://sketchfab.com/3d-models/98830a78e8c54354a7fbe5ca8346fbf9",
    license: "CC BY 4.0", file: "chicken.glb.b64", triangles: 14999, bytes: 299928,
    rotation: [0, 0, 0],
  },
  {
    id: "chick", nameVi: "Gà con", title: "Animated Chick", author: "FourthGreen",
    url: "https://sketchfab.com/3d-models/8fffaef7902c4823834dd783a99c4316",
    license: "CC BY 4.0", file: "chick.glb.b64", triangles: 1778, bytes: 239700,
    rotation: [0, Math.PI / 2, 0],
  },
  {
    id: "egg", nameVi: "Trứng chim", title: "Red-breasted Merganser's Mergus serrator Egg", author: "Turku Museum Centre - Turun museokeskus",
    url: "https://sketchfab.com/3d-models/d42867abdf0a48dfa4f938addeef5178",
    license: "CC BY 4.0", file: "egg.glb.b64", triangles: 14999, bytes: 176928,
    rotation: [0, 0, 0],
  },
  {
    id: "dog", nameVi: "Chó", title: "Dog", author: "Yury Misiyuk",
    url: "https://sketchfab.com/3d-models/a89b49b3d9c647a8805d8d5287f47f48",
    license: "CC BY 4.0", file: "dog.glb.b64", triangles: 14999, bytes: 181812,
    rotation: [0, Math.PI, 0],
  },
  {
    id: "duck", nameVi: "Vịt trời", title: "Mallard Duck - Male", author: "EvieMarie",
    url: "https://sketchfab.com/3d-models/8e460c98b5364c55b5ac4260ece97114",
    license: "CC BY 4.0", file: "duck.glb.b64", triangles: 2358, bytes: 57117,
    rotation: [0, Math.PI / 2, 0],
  },
  {
    id: "duckling", nameVi: "Vịt con", title: "Taxidermy Duckling", author: "Kevin N. Murphy",
    url: "https://sketchfab.com/3d-models/644f39cf68eb4e8f9ecb8eaff78dd7e7",
    license: "CC BY 4.0", file: "duckling.glb.b64", triangles: 12356, bytes: 521505,
    rotation: [0, 0, 0],
    note: "Mẫu vật trên đế gỗ (taxidermy).",
  },
  {
    id: "grasshopper", nameVi: "Châu chấu", title: "Grasshopper", author: "University Libraries at Virginia Tech",
    url: "https://sketchfab.com/3d-models/7ec38e3f2a45496295efa41bd65ed975",
    license: "CC BY 4.0", file: "grasshopper.glb.b64", triangles: 18054, bytes: 687117,
    rotation: [0, 0.48, 0],
  },
  {
    id: "bee", nameVi: "Ong mật", title: "Animated Bee Flying Landing Loop", author: "LasquetiSpice",
    url: "https://sketchfab.com/3d-models/a39c45911dab421da0de51672c7a8f62",
    license: "CC BY 4.0", file: "bee.glb.b64", triangles: 14998, bytes: 510726,
    rotation: [0, Math.PI / 2, 0],
    note: "Đã bỏ animation/skin, giữ tư thế bay.",
  },
  {
    id: "butterfly", nameVi: "Bướm vua", title: "Monarch Butterfly", author: "University Libraries at Virginia Tech",
    url: "https://sketchfab.com/3d-models/3a5fc9a496cb402297ffdb6700d2ab60",
    license: "CC BY 4.0", file: "butterfly.glb.b64", triangles: 15580, bytes: 218610,
    rotation: [0, 0, 0],
  },
  {
    id: "caterpillar", nameVi: "Sâu bướm", title: "Black Swallowtail Caterpillar (Smoothie 3D)", author: "Thomas Flynn",
    url: "https://sketchfab.com/3d-models/96d8815fb82d4207beea3eeb069b8064",
    license: "CC BY 4.0", file: "caterpillar.glb.b64", triangles: 15000, bytes: 233865,
    rotation: [0, 0, 0],
    note: "Sâu bám thân cây trong mô hình gốc.",
  },
  {
    id: "chrysalis", nameVi: "Nhộng bướm", title: "Chrysalis", author: "Tribe3D",
    url: "https://sketchfab.com/3d-models/8e48b087671641aaa090f61f6d5fa9e7",
    license: "CC BY 4.0", file: "chrysalis.glb.b64", triangles: 14494, bytes: 206937,
    rotation: [0, 0, 0],
    note: "Không texture, màu vật liệu gốc.",
  },
  {
    id: "rabbit", nameVi: "Thỏ", title: "Bunny", author: "yellokab",
    url: "https://sketchfab.com/3d-models/4cc18d8e0552459b8897948b81cb20ad",
    license: "CC BY 4.0", file: "rabbit.glb.b64", triangles: 6590, bytes: 355902,
    rotation: [0, Math.PI, 0],
  },
  {
    id: "fox", nameVi: "Cáo", title: "Fox", author: "Alexei Ostapenko",
    url: "https://sketchfab.com/3d-models/4e37c303f8a241aaa2511bd9f3019273",
    license: "CC BY 4.0", file: "fox.glb.b64", triangles: 9274, bytes: 583536,
    rotation: [0, 0, 0],
    note: "Đã bỏ animation/skin, giữ tư thế nằm.",
  },
  {
    id: "owl", nameVi: "Cú", title: "My grandfather's owl", author: "Brendan Luu",
    url: "https://sketchfab.com/3d-models/6f7d7154ae0442a3b32d8fa694fc7838",
    license: "CC BY 4.0", file: "owl.glb.b64", triangles: 14999, bytes: 352602,
    rotation: [0, Math.PI / 2, 0],
    note: "Tượng cú trên cành/đá trong mô hình gốc.",
  },
  {
    id: "snake", nameVi: "Rắn", title: "Snake Model", author: "dercruz926",
    url: "https://sketchfab.com/3d-models/ce642db7a44b4cbb9bbae22b977df0ae",
    license: "CC BY 4.0", file: "snake.glb.b64", triangles: 15224, bytes: 323196,
    rotation: [0, 0, 0],
  },
  {
    id: "starfish", nameVi: "Sao biển", title: "Starfish", author: "kodai100",
    url: "https://sketchfab.com/3d-models/10d31cb05a1844bb89e83ec0827196d9",
    license: "CC BY 4.0", file: "starfish.glb.b64", triangles: 15000, bytes: 325686,
    rotation: [0, 0, 0],
  },
  {
    id: "mushroom", nameVi: "Nấm mũ đỏ", title: "Fly Agaric Mushroom", author: "Timothy Hsu",
    url: "https://sketchfab.com/3d-models/d6c3876f091b4de49a38553a177bab0f",
    license: "CC BY 4.0", file: "mushroom.glb.b64", triangles: 5209, bytes: 388296,
    rotation: [0, 0, 0],
  },
  {
    id: "spider", nameVi: "Nhện nhảy", title: "Model 63A - Jumping Spider - Resting Pose", author: "DigitalLife3D",
    url: "https://sketchfab.com/3d-models/debe664635724078aaacd05e2dbf15f6",
    license: "CC BY 4.0", file: "spider.glb.b64", triangles: 16840, bytes: 343821,
    rotation: [0, 0, 0],
    note: "Đã bỏ các lưới lông phụ, giữ thân + mắt.",
  },
  {
    id: "finch", nameVi: "Chim sẻ", title: "Sparrow (laser scanned 20)", author: "bcds",
    url: "https://sketchfab.com/3d-models/03914484b1354a08826983be2596d87d",
    license: "CC BY 4.0", file: "finch.glb.b64", triangles: 15138, bytes: 926154,
    rotation: [0, -Math.PI / 2, 0],
    note: "Quét laser mẫu chim sẻ.",
  },
  {
    id: "cow", nameVi: "Bò", title: "Cow", author: "Josué Boisvert",
    url: "https://sketchfab.com/3d-models/99d333e3b4e4470a8d7d38436489c001",
    license: "CC BY 4.0", file: "cow.glb.b64", triangles: 4898, bytes: 449682,
    rotation: [0, Math.PI / 2, 0],
  },
  {
    id: "bat", nameVi: "Dơi", title: "Bat", author: "Dzimge",
    url: "https://sketchfab.com/3d-models/8719886cf8f645ca9d53d766976baf9c",
    license: "CC BY 4.0", file: "bat.glb.b64", triangles: 15025, bytes: 224370,
    rotation: [0, 0, 0],
  },
  {
    id: "whale", nameVi: "Cá voi xanh", title: "Blue Whale - Textured", author: "Bohdan Lvov",
    url: "https://sketchfab.com/3d-models/d24d19021c724c3a9134eebcb76b0e0f",
    license: "CC BY 4.0", file: "whale.glb.b64", triangles: 2424, bytes: 428268,
    rotation: [0, 0, 0],
  },
  {
    id: "dinosaur", nameVi: "Khủng long", title: "Dinosaur", author: "MrTomas",
    url: "https://sketchfab.com/3d-models/38e1ae4d19cb417eb78a034ee7786e06",
    license: "CC BY 4.0", file: "dinosaur.glb.b64", triangles: 14996, bytes: 377808,
    rotation: [0, 0, 0],
  },
  {
    id: "mouse", nameVi: "Chuột", title: "Rat", author: "rhcreations",
    url: "https://sketchfab.com/3d-models/847629266c0f442da74fb132f46f3baf",
    license: "CC BY 4.0", file: "mouse.glb.b64", triangles: 15008, bytes: 249753,
    rotation: [0, -Math.PI / 2, 0],
  },
  {
    id: "snail", nameVi: "Ốc sên", title: "Snail", author: "radiator",
    url: "https://sketchfab.com/3d-models/654484ba9d024c068e3ae16157aa8f28",
    license: "CC BY 4.0", file: "snail.glb.b64", triangles: 13383, bytes: 573858,
    rotation: [0, Math.PI / 2, 0],
  },
  {
    id: "crow", nameVi: "Quạ", title: "Crow", author: "zixisun02",
    url: "https://sketchfab.com/3d-models/45a169ef98804f06a9b7a4af1a04d6f9",
    license: "CC BY 4.0", file: "crow.glb.b64", triangles: 5690, bytes: 283524,
    rotation: [0, Math.PI / 2, 0],
  },
  {
    id: "deer", nameVi: "Tuần lộc", title: "deer", author: "konstaintin",
    url: "https://sketchfab.com/3d-models/555cb2de36f54e80a588ddd461dab91b",
    license: "CC BY 4.0", file: "deer.glb.b64", triangles: 15000, bytes: 136365,
    rotation: [0, Math.PI / 2, 0],
  },
  {
    id: "grasshopper_nymph", nameVi: "Châu chấu non", title: "Grasshopper", author: "University Libraries at Virginia Tech",
    url: "https://sketchfab.com/3d-models/7ec38e3f2a45496295efa41bd65ed975",
    license: "CC BY 4.0", file: "grasshopper_nymph.glb.b64", triangles: 20055, bytes: 409344,
    rotation: [0, 0.48, 0], note: "Chỉnh từ mẫu quét con trưởng thành: cắt ngắn cánh thành mầm cánh, vá kín lưng bụng.",
  },
  {
    id: "swallowtail", nameVi: "Bướm phượng đen", title: "Black swallowtail (Papilio polyxenes)", author: "THPT Bình Sơn",
    url: "https://github.com/vannamthptbs-web/Sinhhoc3dnew",
    license: "CC BY 4.0", file: "swallowtail.glb.b64", triangles: 18776, bytes: 443764,
    rotation: [0, 0, 0], note: "Dựng riêng cho ứng dụng; hoa văn cánh vẽ theo loài.",
  },
];

const byId = new Map(REAL_ANIMAL_SOURCES.map(s => [s.id, s]));
export const realAnimalSource = (id: string) => byId.get(id);

const _cache = new Map<string, Promise<THREE.Group>>();
function loadAnimal(file: string): Promise<THREE.Group> {
  let p = _cache.get(file);
  if (!p) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const url = `${import.meta.env.BASE_URL}models/animals/${file}`;
    p = fetch(url)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .then(b64 => {
        const bin = atob(b64.replace(/\s/g, ''));
        const buf = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        return loader.parseAsync(buf.buffer, '');
      })
      .then(g => g.scene);
    p.catch(() => _cache.delete(file));
    _cache.set(file, p);
  }
  return p;
}

export interface RealAnimalProps {
  id: string;
  /** Chiều dài nhất sau chuẩn hoá (đơn vị cảnh), mặc định 2 */
  size?: number;
  position?: [number, number, number];
  /** Xoay thêm sau xoay mặc định của mô hình (radian) */
  rotation?: [number, number, number];
  /** Đáy chạm y của position (mặc định true) */
  ground?: boolean;
  opacity?: number;
  flip?: boolean;
  partId?: string;
}

export const RealAnimal: React.FC<RealAnimalProps> = ({
  id, size = 2, position = [0, 0, 0], rotation = [0, 0, 0],
  ground = true, opacity = 1, flip = false, partId,
}) => {
  const src = byId.get(id);
  const [scene, setScene] = useState<THREE.Group | null>(null);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    loadAnimal(src.file).then(s => alive && setScene(s))
      .catch(err => console.warn('[animals-real] Không tải được', id, err));
    return () => { alive = false; };
  }, [src, id]);

  const node = useMemo(() => {
    if (!scene || !src) return null;
    const root = scene.clone(true);
    // Bỏ xương/animation phụ trợ giữ nguyên hình; giữ texture gốc.
    root.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = opacity >= 0.9;
      mesh.receiveShadow = opacity >= 0.9;
      if (opacity < 1) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const cloned = mats.map(m => {
          const c = (m as THREE.Material).clone();
          c.transparent = true;
          c.opacity = opacity;
          c.depthWrite = false;
          return c;
        });
        mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
        mesh.renderOrder = 6;
      }
    });
    const inner = new THREE.Group();
    inner.rotation.set(...src.rotation);
    inner.add(root);
    const wrap = new THREE.Group();
    wrap.add(inner);
    // Chuẩn hoá: tâm hộp bao về gốc, chiều dài nhất = size, đáy về 0.
    const box = new THREE.Box3().setFromObject(wrap);
    const dims = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(dims.x, dims.y, dims.z) || 1;
    const s = size / maxDim;
    const center = box.getCenter(new THREE.Vector3());
    inner.position.set(-center.x, ground ? -box.min.y : -center.y, -center.z);
    wrap.scale.setScalar(s);
    if (flip) wrap.scale.x = -s;
    return wrap;
  }, [scene, src, size, ground, opacity, flip]);

  if (!src || !node) return null;
  const el = (
    <group position={position} rotation={rotation}>
      <primitive object={node} />
    </group>
  );
  return partId ? <Part id={partId}>{el}</Part> : el;
};
