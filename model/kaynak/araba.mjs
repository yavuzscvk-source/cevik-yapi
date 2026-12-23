// Araç modellerini tek dosyada toplar: node model/kaynak/araba.mjs <klasör> → public/model/araba.glb
// Klasördeki <ad>-yakin.glb / <ad>-uzak.glb: Objaverse arşivinden (Sketchfab, CC BY 4.0) indirilip görünmeyen parçaları atılmış, sadeleştirilmiş, parça sınıfı _AR ile yazılmış gövdeler
// (0 boya, 1 cam, 2 lastik/plastik, 3 far, 4 stop, 5 krom/jant, 6 parlak siyah, 7 plaka). Kaynak ve lisanslar: README.
import { Document, NodeIO } from '@gltf-transform/core'; import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'; import { quantize, reorder } from '@gltf-transform/functions'; import { MeshoptEncoder } from 'meshoptimizer'; import fs from 'node:fs';
await MeshoptEncoder.ready; const W = process.argv[2], io = new NodeIO().registerExtensions([KHRMeshQuantization, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = new Document(), buf = doc.createBuffer(), sc = doc.createScene();
for (const ad of ['sedan', 'suv', 'luks', 'mercedes']) for (const l of ['yakin', 'uzak']) {
  const d = await io.read(`${W}/${ad}-${l}.glb`), n = d.getRoot().listNodes().find(q => q.getMesh()), m = n.getWorldMatrix(), p = n.getMesh().listPrimitives()[0], P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), C = p.getAttribute('_AR'), k = P.getCount(), v = new Float32Array(k * 3), w = new Float32Array(k * 3), c = new Uint8Array(k), e = [];
  for (let i = 0; i < k; i++) { P.getElement(i, e); for (let a = 0; a < 3; a++) v[i * 3 + a] = m[a] * e[0] + m[4 + a] * e[1] + m[8 + a] * e[2] + m[12 + a]; N.getElement(i, e); const L = Math.hypot(...e.slice(0, 3)) || 1; for (let a = 0; a < 3; a++) w[i * 3 + a] = e[a] / L; c[i] = C.getScalar(i); }
  const ac = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf); sc.addChild(doc.createNode(`${ad}-${l}`).setMesh(doc.createMesh(`${ad}-${l}`).addPrimitive(doc.createPrimitive().setAttribute('POSITION', ac('VEC3', v)).setAttribute('NORMAL', ac('VEC3', w)).setAttribute('_AR', ac('SCALAR', c)).setIndices(ac('SCALAR', k > 65535 ? new Uint32Array(p.getIndices().getArray()) : new Uint16Array(p.getIndices().getArray()))))));
}
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'performance' }), quantize({ pattern: /^(POSITION|NORMAL)$/, quantizePosition: 14, quantizeNormal: 10 })); await io.write('public/model/araba.glb', doc); console.log((fs.statSync('public/model/araba.glb').size / 1024 | 0) + ' KB');
