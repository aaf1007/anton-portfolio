import { ArrowUpRight, Download, FileText } from "lucide-react";

const RESUME_PDF = "/resume.pdf";
const RESUME_IMAGE = "/resume.png";
const DOWNLOAD_NAME = "Anton_Florendo_Resume.pdf";

export default function ResumePage() {
  return (
    <div className="ink-prose">
      <p className="page-intro">
        Data science at SFU, software engineer intern at SAP, and the projects in between. One page.
      </p>
      <div className="ink-resume-actions">
        <a href={RESUME_PDF} target="_blank" rel="noopener noreferrer">
          <FileText size={18} />
          Anton Florendo.pdf <ArrowUpRight size={14} />
        </a>
        <a href={RESUME_PDF} download={DOWNLOAD_NAME} aria-label="Download résumé PDF">
          <Download size={16} /> Download
        </a>
      </div>
      <a className="ink-resume-sheet" href={RESUME_PDF} target="_blank" rel="noopener noreferrer">
        <img src={RESUME_IMAGE} alt="Open Anton Florendo’s résumé in a new tab" width={1700} height={2200} />
      </a>
    </div>
  );
}
