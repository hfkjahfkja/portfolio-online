import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");

const expectedHero = 'imageSrc: "/works/robot-vacuum-creative-hero.jpg"';

if (!source.includes(expectedHero)) {
  throw new Error("Creative Visual hero is not using the robot vacuum hero image.");
}

console.log("Creative Visual hero image binding verified.");
