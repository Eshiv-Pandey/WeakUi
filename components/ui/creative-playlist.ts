import type { AudioTrack } from "./use-audio-player";
import { SAMPLE_COVERS } from "./creative-art";

/** Original synthesized recordings, dedicated to CC0. See public/audio/weakui/LICENSE.txt. */
export const CREATIVE_PLAYLIST: readonly AudioTrack[] = [
  { title: "Sunroom", artist: "Orange sessions", src: "/audio/weakui/sunroom.wav", cover: SAMPLE_COVERS[0] },
  { title: "Blue hour", artist: "Orange sessions", src: "/audio/weakui/blue-hour.wav", cover: SAMPLE_COVERS[1] },
  { title: "Pocket garden", artist: "Orange sessions", src: "/audio/weakui/pocket-garden.wav", cover: SAMPLE_COVERS[2] },
];
