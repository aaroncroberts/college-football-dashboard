import { Play } from "@/types";

interface PlayImageProps {
  play: Play;
}

export default function PlayImage({ play }: PlayImageProps) {
  if (!play) {
    return null;
  }

  return (
    <svg viewBox="0 0 120 53.3" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="120" height="53.3" fill="#4B5563" />
      <text x="10" y="20" fill="white" className="font-mono text-sm">
        {play.play_text}
      </text>
    </svg>
  );
}
