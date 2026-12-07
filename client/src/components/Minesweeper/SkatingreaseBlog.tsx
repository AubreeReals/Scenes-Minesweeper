import { publicAssetUrl } from "@/lib/utils";

export function SkatingreaseBlog() {
  return (
    <div className="w-80 bg-black border-4 border-[#00ff00] p-4 overflow-y-auto max-h-screen" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Blog Entries */}
      <div className="border-2 border-[#00ff00] bg-black p-3 mb-4">
        <h2 className="text-white text-xl font-bold mb-3">skatingrease's Blog</h2>
        <div className="space-y-3">
          <div className="border-b border-[#00ff00] pb-2">
            <p className="text-[#ff1493] font-bold mb-1" style={{ textShadow: '0 0 5px #ff1493' }}>
              stupid stuff
            </p>
            <p className="text-gray-400 text-xs">Posted recently</p>
          </div>
          <div className="border-b border-[#00ff00] pb-2">
            <p className="text-[#ff1493] font-bold mb-1" style={{ textShadow: '0 0 5px #ff1493' }}>
              nothing on my pc will fucking open
            </p>
            <p className="text-gray-400 text-xs">Posted recently</p>
          </div>
          <div>
            <p className="text-[#ff1493] font-bold mb-1" style={{ textShadow: '0 0 5px #ff1493' }}>
              Why.wont. this. UPLOAD
            </p>
            <p className="text-gray-400 text-xs">Posted recently</p>
          </div>
        </div>
      </div>
      
      {/* About Me Section */}
      <div className="border-2 border-[#00ff00] bg-black p-3 mb-4">
        <h2 className="text-white text-xl font-bold mb-3">About me:</h2>
        <div className="text-[#00ff00] text-sm mb-3" style={{ textShadow: '0 0 5px #00ff00' }}>
          <p className="mb-2">some people call me skatin, but i prefer grease! im a time traveler from the year 2055! i dont know how to use this site please help</p>
        </div>
        <div className="mt-3">
          <p className="text-white font-bold mb-2">Who I'd like to meet:</p>
          <p className="text-[#00ff00] text-sm" style={{ textShadow: '0 0 5px #00ff00' }}>
            some new friends and some people 2 talk to
          </p>
        </div>
      </div>
      
      {/* Friends List */}
      <div className="border-2 border-[#00ff00] bg-black p-3">
        <h2 className="text-white text-xl font-bold mb-3">skatingrease's Friends</h2>
        <p className="text-gray-400 text-xs mb-3">skatingrease has 1 friend</p>
        
        <div className="flex flex-col items-center">
          <div className="border-2 border-[#00ff00] p-2 bg-black">
            <img 
              src={publicAssetUrl("/confectorium-profile.png")}
              alt="Confectorium" 
              className="w-24 h-24 object-cover mb-2"
              style={{
                boxShadow: '0 0 10px #00ff00'
              }}
            />
            <p className="text-[#ff1493] text-center font-bold text-sm" style={{ textShadow: '0 0 5px #ff1493' }}>
              Confectorium
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
