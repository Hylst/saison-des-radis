import type { CropId } from "../game/garden";

interface CropIconProps {
  crop: CropId;
  scale?: number;
  ready?: boolean;
}

export function CropIcon({ crop, scale = 1, ready = false }: CropIconProps) {
  const group = `translate(50 94) scale(${Math.max(0.2, scale).toFixed(3)}) translate(-50 -94)`;
  return (
    <svg className={`sr-crop-icon ${ready ? "ready" : ""}`} viewBox="0 0 100 100" aria-hidden focusable="false">
      <ellipse cx="50" cy="92" rx="27" ry="6" fill="rgba(61, 38, 18, 0.28)" />
      <g transform={group}>
        {crop === "radis" && (
          <>
            <path d="M48 48 C36 34 32 24 35 17 C43 21 48 30 50 42 C52 29 58 20 66 16 C68 25 63 36 52 48 Z" fill="#4f8a3d" />
            <path d="M50 43 C55 26 68 18 79 18 C76 30 65 40 51 46 Z" fill="#6ba94f" />
            <circle cx="50" cy="61" r="22" fill="#d6475c" />
            <path d="M50 61 m-22 0 a22 22 0 0 0 22 22 a22 22 0 0 0 8 -1.5 C50 76 42 70 42 61 Z" fill="#f6b8c1" opacity="0.85" />
            <path d="M50 82 C50 89 49 94 47 98" stroke="#f7efe2" strokeWidth="4" strokeLinecap="round" fill="none" />
            <ellipse cx="43" cy="53" rx="6" ry="4" fill="#ffffff" opacity="0.35" />
          </>
        )}
        {crop === "laitue" && (
          <>
            <ellipse cx="50" cy="63" rx="29" ry="25" fill="#78b355" />
            <ellipse cx="37" cy="63" rx="17" ry="21" fill="#8ec868" />
            <ellipse cx="64" cy="62" rx="17" ry="20" fill="#8ec868" />
            <ellipse cx="50" cy="52" rx="20" ry="18" fill="#a5d87d" />
            <path d="M50 46 C44 56 43 68 50 82 C57 68 56 56 50 46 Z" fill="#5b9641" opacity="0.55" />
            <path d="M35 58 C39 63 44 66 50 67 M65 58 C61 63 56 66 50 67" stroke="#4f8a3d" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </>
        )}
        {crop === "carotte" && (
          <>
            <path d="M40 42 C30 28 30 17 36 12 C43 20 45 30 46 40 Z" fill="#4f8a3d" />
            <path d="M48 40 C48 25 53 15 60 11 C63 21 58 32 51 41 Z" fill="#6ba94f" />
            <path d="M55 43 C60 31 69 24 77 23 C74 33 66 41 57 46 Z" fill="#4f8a3d" />
            <path d="M37 44 C62 40 72 48 50 97 C31 68 28 50 37 44 Z" fill="#e1842e" />
            <path d="M40 53 L58 51 M44 64 L56 63 M46 77 L53 76" stroke="#b95f18" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
            <path d="M38 48 C42 47 46 46 49 46" stroke="#f6b36d" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7" />
          </>
        )}
        {crop === "tomate" && (
          <>
            <path d="M50 44 C48 31 52 23 56 16" stroke="#3f7a33" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M52 32 C62 24 72 24 79 28 C70 35 60 36 52 34 Z" fill="#5f9c47" />
            <path d="M40 57 C25 52 26 35 42 39 C47 40 50 44 50 47 C50 44 54 40 59 39 C75 35 76 52 61 57 C54 60 47 60 40 57 Z" fill="#5f9c47" />
            <circle cx="40" cy="67" r="17" fill="#d9473d" />
            <circle cx="62" cy="68" r="19" fill="#e25a4b" />
            <path d="M50 51 C52 57 56 61 62 62 C68 61 72 57 74 52" stroke="#3f7a33" strokeWidth="3" fill="none" strokeLinecap="round" />
            <ellipse cx="34" cy="61" rx="5" ry="3.5" fill="#ffffff" opacity="0.35" />
            <ellipse cx="55" cy="60" rx="5" ry="3.5" fill="#ffffff" opacity="0.3" />
          </>
        )}
        {crop === "courge" && (
          <>
            <path d="M46 40 C48 28 54 24 58 22 C60 30 56 37 52 42 Z" fill="#4f8a3d" />
            <path d="M50 41 C60 44 76 55 82 72 C74 83 60 89 50 88 C40 89 26 83 18 72 C24 55 40 44 50 41 Z" fill="#e08b2d" />
            <path d="M50 42 C46 55 46 75 50 88 M38 44 C30 57 28 74 32 85 M62 44 C70 57 72 74 68 85" stroke="#b96a18" strokeWidth="2.6" fill="none" opacity="0.65" />
            <path d="M50 42 C52 36 58 32 64 31" stroke="#3f7a33" strokeWidth="4" fill="none" strokeLinecap="round" />
            <ellipse cx="34" cy="57" rx="6" ry="4" fill="#ffffff" opacity="0.26" />
          </>
        )}
        {crop === "poireau" && (
          <>
            <path d="M44 50 C40 38 38 24 40 12 C46 20 49 34 50 48 Z" fill="#4f8a3d" />
            <path d="M50 48 C50 32 54 18 62 10 C62 22 58 36 54 48 Z" fill="#6ba94f" />
            <path d="M48 49 C45 38 45 28 47 20 C52 28 52 38 52 49 Z" fill="#5f9c47" />
            <path d="M41 52 C36 60 34 72 36 84 C38 93 62 93 64 84 C66 72 64 60 59 52 C54 48 46 48 41 52 Z" fill="#f4f1e0" />
            <path d="M41 60 C46 57 54 57 59 60 M39 72 C46 69 54 69 61 72" stroke="#d8d2b4" strokeWidth="1.8" fill="none" opacity="0.8" />
            <path d="M36 84 C42 88 58 88 64 84" stroke="#cfc9a8" strokeWidth="1.5" fill="none" />
            <path d="M47 14 C49 26 50 38 50 48" stroke="#3f7a33" strokeWidth="1.6" fill="none" opacity="0.6" />
          </>
        )}
        {crop === "concombre" && (
          <>
            <path d="M62 22 C72 15 82 19 84 27 C74 31 67 29 62 26 Z" fill="#4f8a3d" />
            <path d="M36 32 C52 26 68 36 72 52 C76 70 66 84 52 85 C38 86 28 74 29 58 C30 46 32 36 36 32 Z" fill="#5f9c47" />
            <path d="M40 38 C50 34 60 40 63 52 C66 64 60 76 50 78 C40 80 34 70 34 58 C34 48 36 41 40 38 Z" fill="#8cc162" opacity="0.75" />
            <g fill="#3f7a33" opacity="0.7">
              <circle cx="38" cy="46" r="1.8" />
              <circle cx="35" cy="58" r="1.8" />
              <circle cx="38" cy="70" r="1.8" />
              <circle cx="62" cy="44" r="1.8" />
              <circle cx="67" cy="58" r="1.8" />
              <circle cx="63" cy="72" r="1.8" />
            </g>
            <path d="M44 34 C40 26 44 18 52 14" stroke="#4f8a3d" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        )}
        {crop === "aubergine" && (
          <>
            <path d="M50 30 C48 18 54 10 62 8 C64 16 60 26 54 32 Z" fill="#4f8a3d" />
            <path d="M56 30 C62 24 72 24 78 30 C72 38 62 38 56 34 Z" fill="#6ba94f" />
            <path d="M38 44 C28 56 32 74 44 82 C56 90 70 84 74 70 C78 56 70 42 58 38 C50 35 43 38 38 44 Z" fill="#6d3f8f" />
            <path d="M42 50 C36 60 38 72 46 78 C52 82 60 80 64 74 C56 76 48 70 45 62 C43 56 42 53 42 50 Z" fill="#a678c4" opacity="0.7" />
            <path d="M40 40 C46 36 54 36 58 40 C54 44 46 44 40 44 Z" fill="#4f8a3d" />
            <ellipse cx="46" cy="54" rx="5" ry="3.4" fill="#ffffff" opacity="0.3" />
          </>
        )}
      </g>
      {ready && (
        <g fill="#fff3b0">
          <path d="M82 20 l2.2 5 5 2.2 -5 2.2 -2.2 5 -2.2 -5 -5 -2.2 5 -2.2 Z" />
          <path d="M17 30 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6 Z" opacity="0.8" />
        </g>
      )}
    </svg>
  );
}
