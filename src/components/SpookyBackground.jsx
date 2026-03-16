export default function SpookyBackground() {
  const stars = [...Array(120)].map((_, i) => ({
    id: i,
    size: Math.random() * 2 + 0.3,
    top: Math.random() * 100,
    left: Math.random() * 100,
    opacity: Math.random() * 0.35 + 0.05,
    duration: Math.random() * 5 + 3,
    delay: Math.random() * 4,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>

      {/* Base */}
      <div className="absolute inset-0" style={{ background: '#080808' }}></div>

      {/* Purple orbs */}
      <div className="absolute" style={{
        top: '15%', left: '25%',
        width: '500px', height: '400px',
        background: 'radial-gradient(ellipse, rgba(60,20,100,0.3) 0%, transparent 70%)',
        filter: 'blur(80px)',
        animation: 'orbFloat 18s ease-in-out infinite',
      }} />
      <div className="absolute" style={{
        bottom: '20%', right: '20%',
        width: '400px', height: '350px',
        background: 'radial-gradient(ellipse, rgba(40,10,80,0.25) 0%, transparent 70%)',
        filter: 'blur(90px)',
        animation: 'orbFloat 22s ease-in-out infinite reverse',
      }} />

      {/* Spider web — top left */}
      <svg className="absolute top-0 left-0" width="350" height="350" viewBox="0 0 350 350">
        {[...Array(8)].map((_, i) => (
          <line key={i}
            x1="0" y1="0"
            x2={Math.cos(i * Math.PI / 4) * 350}
            y2={Math.sin(i * Math.PI / 4) * 350}
            stroke="rgba(200,200,220,0.2)" strokeWidth="0.6"
          />
        ))}
        {[50, 100, 150, 200, 250, 300].map((r, i) => (
          <polygon key={i}
            points={[...Array(8)].map((_, j) =>
              `${Math.cos(j * Math.PI / 4) * r},${Math.sin(j * Math.PI / 4) * r}`
            ).join(' ')}
            fill="none" stroke="rgba(200,200,220,0.15)" strokeWidth="0.5"
          />
        ))}
        {/* Spider */}
        <circle cx="160" cy="160" r="5" fill="rgba(220,200,255,0.35)" />
        <circle cx="160" cy="160" r="2.5" fill="rgba(240,220,255,0.5)" />
        {[...Array(8)].map((_, i) => (
          <line key={i}
            x1="160" y1="160"
            x2={160 + Math.cos(i * Math.PI / 4) * 14}
            y2={160 + Math.sin(i * Math.PI / 4) * 14}
            stroke="rgba(220,200,255,0.3)" strokeWidth="0.8"
          />
        ))}
      </svg>

      {/* Spider web — bottom right */}
      <svg className="absolute bottom-0 right-0" width="280" height="280" viewBox="0 0 280 280">
        {[...Array(8)].map((_, i) => (
          <line key={i}
            x1="280" y1="280"
            x2={280 - Math.cos(i * Math.PI / 4) * 280}
            y2={280 - Math.sin(i * Math.PI / 4) * 280}
            stroke="rgba(200,200,220,0.15)" strokeWidth="0.5"
          />
        ))}
        {[40, 80, 120, 160, 200].map((r, i) => (
          <polygon key={i}
            points={[...Array(8)].map((_, j) =>
              `${280 - Math.cos(j * Math.PI / 4) * r},${280 - Math.sin(j * Math.PI / 4) * r}`
            ).join(' ')}
            fill="none" stroke="rgba(200,200,220,0.1)" strokeWidth="0.5"
          />
        ))}
        {/* Spider */}
        <circle cx="130" cy="130" r="4" fill="rgba(220,200,255,0.25)" />
        {[...Array(8)].map((_, i) => (
          <line key={i}
            x1="130" y1="130"
            x2={130 + Math.cos(i * Math.PI / 4) * 11}
            y2={130 + Math.sin(i * Math.PI / 4) * 11}
            stroke="rgba(220,200,255,0.2)" strokeWidth="0.6"
          />
        ))}
      </svg>

      {/* Spider web — top right small */}
      <svg className="absolute top-0 right-0" width="180" height="180" viewBox="0 0 180 180">
        {[...Array(6)].map((_, i) => (
          <line key={i}
            x1="180" y1="0"
            x2={180 - Math.cos(i * Math.PI / 3) * 180}
            y2={Math.sin(i * Math.PI / 3) * 180}
            stroke="rgba(200,200,220,0.12)" strokeWidth="0.5"
          />
        ))}
        {[35, 70, 105, 140].map((r, i) => (
          <polygon key={i}
            points={[...Array(6)].map((_, j) =>
              `${180 - Math.cos(j * Math.PI / 3) * r},${Math.sin(j * Math.PI / 3) * r}`
            ).join(' ')}
            fill="none" stroke="rgba(200,200,220,0.08)" strokeWidth="0.4"
          />
        ))}
      </svg>

      {/* Stars */}
      {stars.map(star => (
        <div key={star.id} style={{
          position: 'absolute',
          width: `${star.size}px`,
          height: `${star.size}px`,
          top: `${star.top}%`,
          left: `${star.left}%`,
          opacity: star.opacity,
          borderRadius: '50%',
          backgroundColor: 'white',
          boxShadow: `0 0 ${star.size * 2}px rgba(255,255,255,0.2)`,
          animation: `glow ${star.duration}s ${star.delay}s ease-in-out infinite`,
        }} />
      ))}

      {/* Vignette */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.75) 100%)'
      }} />

      {/* Top + bottom fog */}
      <div className="absolute top-0 left-0 right-0 h-32" style={{
        background: 'linear-gradient(to bottom, rgba(5,0,15,0.7), transparent)'
      }} />
      <div className="absolute bottom-0 left-0 right-0 h-40" style={{
        background: 'linear-gradient(to top, rgba(5,0,15,0.85), transparent)'
      }} />

    </div>
  );
}