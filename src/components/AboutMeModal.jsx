import { ownerInfo } from '../data/portfolioData';

export default function AboutMeModal({ onClose }) {
  return (
    <div className="about-modal-backdrop" onClick={onClose}>
      <div className="about-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="about-modal-inner">
          {/* Close Button */}
          <button className="about-close-btn" onClick={onClose}>✕</button>

          {/* Profile Avatar */}
          <div className="about-avatar-container anim-avatar">
            <div className="about-avatar-ring"></div>
            <div className="about-avatar-pulse"></div>
            <div className="about-avatar">{ownerInfo.initials}</div>
          </div>

          {/* Name and Subtitle */}
          <h2 className="about-name anim-name">{ownerInfo.name}</h2>
          <div className="about-subtitle anim-subtitle">{ownerInfo.title}</div>

          {/* Bio */}
          <p className="about-bio anim-bio">
            I'm Hadia Masood, a Full Stack Developer and BS Computer Science student at NUML. I specialize in building responsive, scalable, and user-friendly web applications using React.js, Node.js, Laravel, and PostgreSQL. I enjoy solving real-world problems through clean code and continuously improving my skills by working on practical projects and exploring modern web technologies.
          </p>

          {/* GitHub Button */}
          <div className="about-btn-row">
            <a
              href={ownerInfo.github}
              target="_blank"
              rel="noreferrer"
              className="about-btn-github anim-btn"
            >
              ⬡ GitHub Profile
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
