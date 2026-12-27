// packa.mjs in.glb ut.glb [texstorlek] : webp, sammanslagna hörn, kvantisering
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,quantize,prune,dedup,textureCompress} from '@gltf-transform/functions';import sharp from 'sharp';import fs from 'fs';
const [i,u,st='512']=process.argv.slice(2);const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const d=await io.read(i);
await d.transform(dedup(),weld(),prune({keepAttributes:true}),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12,quantizeColor:8}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[+st,+st],quality:82}));
await io.write(u,d);console.log(u,(fs.statSync(u).size/1024).toFixed(0)+' kB');
