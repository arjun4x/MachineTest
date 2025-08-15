import { useState, useEffect } from "react";

function Header() {

      const [isLight, setIsLight] = useState(false);
      const handleTheme = (e) =>{
    setIsLight(e.target.checked)
      }

  useEffect(() => {
    document.body.classList.toggle("theme--light", isLight);
  }, [isLight]);

  return (
    <header className="topbar card full-width-header">
      <div className="brand">
        <div className="logo">vc</div>
        <div>PeerCall</div>
      </div>
      {/* Pure CSS theme toggle */}
      <label className="mode-toggle" title="Toggle light/dark">
        <span className="label">Theme</span>
        <span className="switch">
          <input
            id="mode"
            type="checkbox"
            aria-label="Toggle light mode"

                  onChange={handleTheme}
          />
          <span className="slider" />
        </span>
      </label>
    </header>
  )
}

export default Header