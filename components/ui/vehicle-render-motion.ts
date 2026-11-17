import type { VehicleMotionFrame } from "./vehicle-motion";
import { bikeRiderArmPath, bikeRiderSuitPath, bikeRiderTorsoPath } from "./superbike-art";

type CarLink = { node: SVGPathElement; x: number; y: number; axle: number };
type CarJoints = { links: CarLink[]; pitch?: number; bodyY?: number };
type BikeJoints = { shock: SVGGElement | null; torso: SVGPathElement | null; suit: SVGPathElement | null; arm: SVGPathElement | null; outline: SVGPathElement | null; torsoPath?: string; suitPath?: string; armPath?: string; shockTransform?: string };
const carJoints = new WeakMap<SVGSVGElement, CarJoints>();
const bikeJoints = new WeakMap<SVGSVGElement, BikeJoints>();

function carBodyPoint(x: number, y: number, frame: VehicleMotionFrame): [number, number] {
  const angle = frame.pitch * Math.PI / 180, dx = x - 321, dy = y - 190;
  return [321 + dx * Math.cos(angle) - dy * Math.sin(angle), 190 + dx * Math.sin(angle) + dy * Math.cos(angle) + frame.bodyY];
}

/** Wishbone wheel ends stay on fixed axles while body ends follow spring/pitch. */
export function updateCarJoints(root: SVGSVGElement, frame: VehicleMotionFrame): void {
  let joints = carJoints.get(root);
  // A livery change replaces the SVG body. Refresh references only then.
  if (!joints || joints.links[0]?.node.ownerSVGElement !== root) {
    const links: CarLink[] = [];
    for (const [name, x, y, axle] of [["front-upper", 425, 174, 491], ["front-lower", 412, 204, 491], ["rear-upper", 211, 166, 151], ["rear-lower", 215, 204, 151]] as const) {
      const node = root.querySelector<SVGPathElement>(`.car-${name}-link`);
      if (node) links.push({ node, x, y, axle });
    }
    joints = { links };
    carJoints.set(root, joints);
  }
  if (joints.pitch === frame.pitch && joints.bodyY === frame.bodyY) return;
  for (const { node, x, y, axle } of joints.links) {
    const point = carBodyPoint(x, y, frame);
    node.setAttribute("d", `M${point[0].toFixed(3)} ${point[1].toFixed(3)}L${axle} 190`);
  }
  joints.pitch = frame.pitch;
  joints.bodyY = frame.bodyY;
}

/** Only joint geometry changes here; the shared hook owns the sole frame loop. */
export function updateBikeJoints(root: SVGSVGElement, frame: VehicleMotionFrame): void {
  let joints = bikeJoints.get(root);
  if (!joints || joints.shock?.ownerSVGElement !== root) {
    joints = { shock: root.querySelector<SVGGElement>(".bike-rear-shock"), torso: root.querySelector<SVGPathElement>(".bike-rider-torso"), suit: root.querySelector<SVGPathElement>(".bike-rider-torso-accent"), arm: root.querySelector<SVGPathElement>(".bike-rider-arm"), outline: root.querySelector<SVGPathElement>(".bike-rider-arm-outline") };
    bikeJoints.set(root, joints);
  }
  if (joints.torso) {
    const torso = bikeRiderTorsoPath(frame.riderTuck), suit = bikeRiderSuitPath(frame.riderTuck);
    if (joints.torsoPath !== torso) { joints.torso.setAttribute("d", torso); joints.torsoPath = torso; }
    if (joints.suitPath !== suit) { joints.suit?.setAttribute("d", suit); joints.suitPath = suit; }
  }
  if (joints.arm || joints.outline) {
    const arm = bikeRiderArmPath(frame.riderTuck);
    if (joints.armPath !== arm) { joints.arm?.setAttribute("d", arm); joints.outline?.setAttribute("d", arm); joints.armPath = arm; }
  }
  const scale = Math.max(.45, 1 - frame.rearSquat / 28);
  const transform = `translate(265 111) scale(1 ${scale.toFixed(4)}) translate(-265 -111)`;
  if (joints.shockTransform !== transform) { joints.shock?.setAttribute("transform", transform); joints.shockTransform = transform; }
}
