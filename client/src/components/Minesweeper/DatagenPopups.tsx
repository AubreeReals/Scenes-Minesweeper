import React from "react";
import { useDatagen } from "../../lib/stores/useDatagen";
import { publicAssetUrl } from "@/lib/utils";

// Self-Coding's pop-up images: 4 common images plus 1 ultra-rare (1/100) one.
const POPUP_IMAGES = [
  "/datagen_intro1.png",
  "/datagen_popup3.png",
  "/datagen_popup4.png",
  "/datagen_popup5.png",
  "/datagen_popup6.png", // rare (1/100), selected in Datagen.tsx's executeSelfCoding
];

const DatagenPopups: React.FC = () => {
  const { popups, removePopup } = useDatagen();

  const handleClose = (id: number, canClose: boolean) => {
    if (canClose) {
      removePopup(id);
    }
  };

  return (
    <>
      {popups.map((popup) => (
        <div
          key={popup.id}
          className="fixed shadow-2xl z-[9998] select-none"
          style={{
            left: `${popup.x}px`,
            top: `${popup.y}px`,
            width: '220px',
            cursor: popup.canClose ? 'pointer' : 'not-allowed',
            opacity: popup.canClose ? 1 : 0.85,
            border: '1px solid #0831d9',
            boxShadow: '0 0 18px rgba(30,95,255,0.5), 0 6px 16px rgba(0,0,0,0.6)',
          }}
          onClick={() => handleClose(popup.id, popup.canClose)}
        >
          <div
            className="flex items-center justify-between px-2 py-1 text-white text-xs font-bold"
            style={{
              background: 'linear-gradient(to bottom, #3a7bde 0%, #1c4fc9 45%, #0a3ab8 55%, #0033a0 100%)',
              fontFamily: 'Tahoma, sans-serif',
            }}
          >
            <span>fdatagen.dll</span>
            <span
              className="w-4 h-4 rounded-sm bg-[#c02020] border border-[#e08080] flex items-center justify-center text-[10px]"
              style={{ opacity: popup.canClose ? 1 : 0.4 }}
            >
              ×
            </span>
          </div>
          <div className="bg-black p-1">
            <img
              src={publicAssetUrl(POPUP_IMAGES[popup.image] || POPUP_IMAGES[0])}
              alt="Datagen Popup"
              className="w-full h-auto"
            />
          </div>
        </div>
      ))}
    </>
  );
};

export default DatagenPopups;
