const CHAPTERS = [
  { name: 'ACM', full: 'Association for Computing Machinery', src: '/assets/stud_chapterLogos/acm.webp' },
  { name: 'CSI', full: 'Computer Society of India', src: '/assets/stud_chapterLogos/csi.webp' },
  { name: 'IIChE', full: 'Indian Institute of Chemical Engineers', src: '/assets/stud_chapterLogos/iiche.webp' },
  { name: 'SAEINDIA', full: 'Society of Automotive Engineers India', src: '/assets/stud_chapterLogos/saeindia.webp' },
  { name: 'ACM-W', full: 'ACM Women Chapter', src: '/assets/stud_chapterLogos/acm-w.webp' },
  { name: 'ISTE', full: 'Indian Society for Technical Education', src: '/assets/stud_chapterLogos/iste.webp' },
  { name: 'IETE', full: 'Institution of Electronics & Telecom Engineers', src: '/assets/stud_chapterLogos/iete.webp' },
  { name: 'IIC', full: "Institution's Innovation Council", src: '/assets/stud_chapterLogos/iic.webp' },
  { name: 'IEI', full: 'Institution of Engineers (India)', src: '/assets/stud_chapterLogos/ie.webp' },
  { name: 'IGBC', full: 'Indian Green Building Council', src: '/assets/stud_chapterLogos/igbc.webp' },
];

export function StudentChapters() {
  const doubled = [...CHAPTERS, ...CHAPTERS];

  return (
    <section className="bodies-main" aria-labelledby="chapters-heading">
      <div className="sx-in">
        <div className="sx-head">
          <span className="sx-chip">Professional Student Bodies</span>
          <h2 id="chapters-heading">Powered by 10 Active Campus Chapters</h2>
          <p>
            Technical societies and professional chapters at GMRIT Rajam collaborate to curate problem statements,
            workshops, and peer evaluations across every engineering discipline.
          </p>
        </div>
      </div>

      <div className="sb-row">
        <div className="sb-track">
          {doubled.map((ch, idx) => (
            <div key={`${ch.name}-${idx}`} className="circle-item" title={ch.full}>
              <div className="circle">
                <img src={ch.src} alt={`${ch.name} — ${ch.full}`} width={76} height={76} />
              </div>
              <span className="circle-label">{ch.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
