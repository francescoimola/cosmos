// Crops the Find support Link card background from the Figma exports, one crop per size, at 2x.
// Usage: node scripts/find-support-images.mjs <dir of Figma exports> src/assets/find-support
// Desktop: the card is 1240 x 256 at 1700 wide. Mobile: 332 wide, image flipped vertically.
import sharp from "sharp";

const A = `${process.argv[2]}/`;
const OUT = `${process.argv[3]}/`;
await sharp(`${A}9a061fa225ba52c72d17c700cd86633a70e3574d.png`)
	.extract({ left: 144, top: 622, width: 2480, height: 512 })
	.webp({ quality: 82 })
	.toFile(`${OUT}desktop.webp`);
await sharp(`${A}4ffef4cb4608a6dc7bc19baeaa5a39404698560d.png`)
	.flip()
	.extract({ left: 279, top: 242, width: 664, height: 740 })
	.webp({ quality: 82 })
	.toFile(`${OUT}mobile.webp`);
console.log("done");
