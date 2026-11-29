const RESUME_PDF = "/resume.pdf";
const RESUME_IMAGE = "/resume.png";
const DOWNLOAD_NAME = "Anton_Florendo_Resume.pdf";

export default function ResumePage() {
  return (
    <div className="ink-prose">
      <h2 className="ink-label ink-label--first">Resume</h2>
      <p className="ink-recruiter-sub">
        Data science at SFU, software engineer intern at SAP, and the projects in between. One page.
      </p>
      <div className="ink-resume-actions">
        <a href={RESUME_PDF} download={DOWNLOAD_NAME}>
          download pdf
        </a>
        <a href={RESUME_PDF} target="_blank" rel="noopener noreferrer">
          open in a new tab
        </a>
      </div>
      <div className="ink-resume-sheet">
        <img src={RESUME_IMAGE} alt="Resume of Anton Florendo" width={1700} height={2200} />
      </div>
    </div>
  );
}
