import React from "react";
import Hologram from "./Hologram";
import { useState, useEffect } from "react";
import { FaHeart } from "react-icons/fa6";

const dedicatie = 't~`i}}s`p` `om`q`q`v`~`q` `xq`~`q` `n{v` `~`v`~`z`xq`q~`xq` `q`~`v` `~`r`y`~`q` `o`~`q`x`q`y`~`q`v`~`v`q`~`xq` `w`~`o` `t`~`v`~`q` `u`~`q` `t`~`v`~`q` `v`~`xq` `p`~`xq` `~`q` `o`~`xq` `v`~`p` `~`q` `v`~`n` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `v`~`xq` `p`~`xq` `~`q` `o`~`xq` `v`~`p` `~`q` `v`~`n` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `v`~`xq` `p`~`xq` `~`q` `o`~`xq` `v`~`p` `~`q` `v`~`n` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `v`~`xq` `p`~`xq` `~`q` `o`~`xq` `v`~`p` `~`q` `v`~`n` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `v`~`xq` `p`~`xq` `~`q` `o`~`xq` `v`~`p` `~`q` `v`~`n` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `t`~`v` `w`~`p` `t`~`v` `p`~`xq` `q`~`v` `v`~`p` `t`~`v` `t`~`v` `v`~`xq`';



const gradientStyle = {
  background: "linear-gradient(45deg, #ff0000, #ff66cc, #ff9900)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  filter: "drop-shadow(0 0 10px #ff4d6d) drop-shadow(0 0 20px #ff4d6d)",
};

export default function App() {
  const [showInfo, setShowInfo] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 800);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 800);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div style={{ width: "100vw", minHeight: "100vh", overflow: "hidden", background: "#000", display:"flex", justifyContent:"left", alignItems:"left" }}>
      <Hologram />

      {/* Data noastră în hex */}
      <div style={{
        ...gradientStyle,
        position:"fixed",
        top:isMobile ? '1rem' : '2rem',
        left:isMobile ? '1rem' : '2rem',
        fontSize: isMobile ? '2rem' : '3rem',
      }}>
        0B 07 7E9
      </div>

      {/* Dedicație ASCII */}
      <div style={{
        ...gradientStyle,
        position:"fixed",
        bottom:isMobile ? '1rem' : '2rem',
        left:isMobile ? '1rem' : '2rem',
        boxSizing:"border-box",
        width:isMobile ? '14rem' : '20rem',
        fontSize:isMobile ? '0.6rem' : '0.8rem',
        height:'auto',
        color: isMobile ? "white" : "",
      }}>
        {dedicatie}
      </div>

      {/* Inimă gradient cu click */}
      <div 
        style={{
          position: "fixed",
          right:isMobile ? '1rem' : '2rem',
          bottom:isMobile ? '1rem' : '2rem',
          width: isMobile ? "70px" : "100px",
          height: isMobile ? "70px" : "100px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          cursor: "pointer",
          ...gradientStyle
        }}
        onClick={() => setShowInfo(!showInfo)}
      >
        <FaHeart size={isMobile ? 70 : 100} />
      </div>

      {/* Casetă info */}
      {showInfo && (
        <div style={{
          position: "fixed",
          right: isMobile ? '1rem' : '2rem',
          bottom: isMobile ? '6rem' : '8rem',
          width: isMobile ? '200px' : '250px',
          padding: '0.8rem',
          borderRadius: "12px",
          fontSize: isMobile ? "0.7rem" : "0.85rem",
          zIndex: 10,
          background: "linear-gradient(135deg, rgba(255,0,50,0.9), rgba(255,102,204,0.9), rgba(255,153,0,0.9))",
          color: "white",
          boxShadow: "0 0 20px #ff4d6d, 0 0 40px #ff66cc"
        }}>
          <strong>Data noastră:</strong> 11.07.2025 (hex: 0B 07 7E9)<br/>
          <strong>Mesajul:</strong> Te iubesc. Am ales un joc de lumini pentru că lumina înseamnă puritate, căldură, energie,
          siguranță, viziune, cunoaștere, evoluție, într-un cuvânt iubire. 
          Îți mulțumesc dragostea mea că mă iubești și că ai făcut lumina în viața mea. Dadu te iubește și te va iubi mereu[aici se termina ce e criptat].
          Am codat în hexa data și mesajul în ASCII + 32 :P, pentru că suntem ingineri și ne place codingul. Te iubește Dadu
        </div>
      )}
    </div>
  );
}