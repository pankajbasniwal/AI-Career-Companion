import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { jsPDF } from 'jspdf';
import { CareerIQState, CareerRoleMatch, ReadinessBreakdown } from '../types/career';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

export async function extractTextFromPDF(file: File): Promise<string> {
  if (!file) {
    throw new Error('No file provided.');
  }
  const isPdfType =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdfType) {
    throw new Error('Only PDF files (.pdf) are supported for upload.');
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new Error('PDF file exceeds the 5 MB size limit.');
  }
  if (file.size === 0) {
    throw new Error('The uploaded PDF file is empty.');
  }

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  if (pdf.numPages === 0) {
    throw new Error('The PDF contains zero pages.');
  }

  const pageTexts: string[] = [];
  const maxPages = Math.min(pdf.numPages, 12);

  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pageTexts.push(strings.join(' '));
  }

  const combined = pageTexts.join('\n\n').trim();
  if (!combined || combined.length < 30) {
    throw new Error(
      'Could not extract readable text from this PDF. If it is a scanned image PDF, please paste your resume text manually.'
    );
  }
  return combined;
}

export function downloadImprovedResumePDF(
  candidateName: string,
  email: string,
  phone: string,
  location: string,
  skills: string[],
  improvedSections: Array<{ title: string; lines: string[] }>,
  educationLines: string[]
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxLineWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 48) {
      doc.addPage();
      y = 52;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(candidateName || 'Candidate Resume', margin, y);
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const contactLine = [email, phone, location].filter(Boolean).join('  |  ');
  if (contactLine) {
    doc.text(contactLine, margin, y);
    y += 20;
  }

  doc.setDrawColor(200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  if (skills.length > 0) {
    ensureSpace(45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('TECHNICAL SKILLS', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const wrappedSkills = doc.splitTextToSize(skills.join(', '), maxLineWidth);
    doc.text(wrappedSkills, margin, y);
    y += wrappedSkills.length * 13 + 12;
  }

  if (educationLines.length > 0) {
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('EDUCATION', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    for (const line of educationLines) {
      const wrapped = doc.splitTextToSize(line, maxLineWidth);
      ensureSpace(wrapped.length * 13 + 6);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 13 + 4;
    }
    y += 8;
  }

  for (const sec of improvedSections) {
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(sec.title.toUpperCase(), margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    for (const line of sec.lines) {
      const wrapped = doc.splitTextToSize(`• ${line}`, maxLineWidth);
      ensureSpace(wrapped.length * 13 + 6);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 13 + 4;
    }
    y += 10;
  }

  const safeFile = (candidateName || 'CareerIQ_Resume').replace(/[^a-z0-9_-]+/gi, '_');
  doc.save(`${safeFile}_Improved.pdf`);
}

export function downloadCareerReportPDF(
  state: CareerIQState,
  topMatches: CareerRoleMatch[],
  readiness: ReadinessBreakdown
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
  let y = 52;

  const addLine = (text: string, bold = false, size = 10, gap = 14) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    const wrapped = doc.splitTextToSize(text, maxWidth);
    if (y + wrapped.length * (size + 3) > doc.internal.pageSize.getHeight() - 48) {
      doc.addPage();
      y = 52;
    }
    doc.text(wrapped, margin, y);
    y += wrapped.length * (size + 3) + gap - 10;
  };

  addLine('CareerIQ – Career Readiness & Analysis Report', true, 16, 20);
  addLine(
    `Candidate: ${state.onboarding.fullName || state.resume?.personal.name || 'Candidate'} | Generated: ${new Date().toLocaleDateString()}`,
    false,
    10,
    18
  );

  addLine('1. Career Readiness Index', true, 12, 14);
  addLine(
    `Overall Readiness: ${readiness.overallScore !== null ? `${readiness.overallScore}/100` : 'Not assessed'}`,
    false,
    10,
    12
  );
  for (const cat of readiness.categories) {
    addLine(
      `- ${cat.label} (${cat.weight}%): ${cat.score !== null ? `${cat.score}/100` : 'Not assessed'} — ${cat.statusLabel}`,
      false,
      9,
      10
    );
  }

  y += 8;
  addLine('2. Top Career Role Compatibility (Deterministic Skill Match)', true, 12, 14);
  for (const match of topMatches.slice(0, 5)) {
    addLine(
      `- ${match.roleTitle}: ${match.matchPercentage}% | Matched: ${match.matchedRequired.join(', ') || 'None'} | Gaps: ${match.missingCritical.join(', ') || 'None'}`,
      false,
      9,
      10
    );
  }

  if (state.atsAnalysis) {
    y += 8;
    addLine('3. ATS Resume Evaluation', true, 12, 14);
    addLine(`ATS Score: ${state.atsAnalysis.overallScore}/100`, false, 10, 12);
    for (const sug of state.atsAnalysis.improvementSuggestions.slice(0, 4)) {
      addLine(`- ${sug}`, false, 9, 10);
    }
  }

  doc.save('CareerIQ_Profile_Report.pdf');
}
