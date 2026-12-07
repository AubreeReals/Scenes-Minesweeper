import { publicAssetUrl } from "@/lib/utils";

export function SkatingreaseProfile() {
  return (
    <div className="w-80 bg-black border-4 border-[#00ff00] p-4 overflow-y-auto max-h-screen" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Username */}
      <h1 className="text-white text-4xl font-bold mb-4" style={{ 
        textShadow: '0 0 10px #00ff00'
      }}>
        skatingrease
      </h1>
      
      {/* Profile Section */}
      <div className="mb-4">
        <div className="flex gap-4">
          {/* Profile Picture */}
          <div className="border-4 border-[#00ff00] w-32 h-32 flex-shrink-0" style={{
            boxShadow: '0 0 15px #00ff00'
          }}>
            <img 
              src={publicAssetUrl("/skatingrease-profile.png")}
              alt="skatingrease profile" 
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Status Info */}
          <div className="text-[#ff1493]" style={{ fontSize: '14px' }}>
            <p className="mb-1" style={{ textShadow: '0 0 5px #ff1493' }}>"rotting in bed"</p>
            <p style={{ textShadow: '0 0 5px #ff1493' }}>14</p>
          </div>
        </div>
        
        {/* Mood */}
        <p className="text-[#ff1493] mt-3" style={{ 
          fontSize: '14px',
          textShadow: '0 0 5px #ff1493'
        }}>
          Mood: terrible
        </p>
      </div>
      
      {/* Contacting Section */}
      <div className="border-2 border-[#00ff00] bg-black p-3 mb-4">
        <h2 className="text-white text-xl font-bold mb-3">Contacting skatingrease</h2>
        <div className="space-y-2 text-[#ff1493]" style={{ fontSize: '13px' }}>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">●</span>
            <span style={{ textShadow: '0 0 5px #ff1493' }}>Add to Friends</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">●</span>
            <span style={{ textShadow: '0 0 5px #ff1493' }}>Add to Favorites</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">●</span>
            <span style={{ textShadow: '0 0 5px #ff1493' }}>Send Message</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">●</span>
            <span style={{ textShadow: '0 0 5px #ff1493' }}>Forward to Friend</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">●</span>
            <span style={{ textShadow: '0 0 5px #ff1493' }}>Instant Message</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">●</span>
            <span style={{ textShadow: '0 0 5px #ff1493' }}>Block User</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">●</span>
            <span style={{ textShadow: '0 0 5px #ff1493' }}>Add to Group</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">●</span>
            <span style={{ textShadow: '0 0 5px #ff1493' }}>Report User</span>
          </div>
        </div>
      </div>
      
      {/* SpaceHey URL */}
      <div className="border-2 border-[#00ff00] bg-black p-2 mb-4">
        <p className="text-white text-xs font-bold mb-1">SpaceHey URL:</p>
        <p className="text-[#00ff00] text-xs" style={{ textShadow: '0 0 5px #00ff00' }}>
          https://spacehey.com/skatingrease
        </p>
      </div>
      
      {/* Interests Section */}
      <div className="border-2 border-[#00ff00] bg-black p-3 mb-4">
        <h2 className="text-white text-xl font-bold mb-3">skatingrease's Interests</h2>
        <div className="space-y-2 text-sm">
          <div>
            <p className="text-white font-bold">General</p>
            <p className="text-[#00ff00]" style={{ textShadow: '0 0 5px #00ff00' }}>valve games roblox etc</p>
          </div>
          <div>
            <p className="text-white font-bold">Music</p>
            <p className="text-[#00ff00]" style={{ textShadow: '0 0 5px #00ff00' }}>shoegaze stuff and rock i guess</p>
          </div>
          <div>
            <p className="text-white font-bold">Movies</p>
            <p className="text-[#00ff00]" style={{ textShadow: '0 0 5px #00ff00' }}>scary movie (the movie)</p>
          </div>
          <div>
            <p className="text-white font-bold">Television</p>
            <p className="text-[#00ff00]" style={{ textShadow: '0 0 5px #00ff00' }}>the big bang theory and some other stuff idk</p>
          </div>
          <div>
            <p className="text-white font-bold">Books</p>
            <p className="text-gray-500 text-xs"></p>
          </div>
          <div>
            <p className="text-white font-bold">Heroes</p>
            <p className="text-gray-500 text-xs"></p>
          </div>
        </div>
      </div>
      
      {/* Links Section */}
      <div className="border-2 border-[#00ff00] bg-black p-3">
        <h2 className="text-white text-xl font-bold mb-3">skatingrease's Links</h2>
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
          </svg>
          <a 
            href="https://youtube.com/@skatingrease" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[#ff1493] hover:underline"
            style={{ textShadow: '0 0 5px #ff1493' }}
          >
            youtube.com/@skatingrease
          </a>
        </div>
      </div>
    </div>
  );
}
