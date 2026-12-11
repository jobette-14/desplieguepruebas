import poster from '../../assets/images/repostera.jpg';
import video from '../../assets/videos/rosato.mp4';

export function VideoHero() {
  return (
    <section className="video-principal">
      <video
        autoPlay
        muted
        loop
        playsInline
        controls
        poster={poster}
        preload="metadata"
        aria-label="Video de presentación de Rosato Repostería"
      >
        <source src={video} type="video/mp4" />
        Tu navegador no puede reproducir este video.
      </video>

      <div className="video-overlay" />

      <div className="video-contenido">
        <h2>Bienvenidos a Rosato Repostería</h2>
        <p>Endulzamos tus momentos especiales.</p>
      </div>
    </section>
  );
}
