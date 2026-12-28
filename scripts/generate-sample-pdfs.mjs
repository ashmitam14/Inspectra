import fs from "node:fs";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const OUT_DIR = path.resolve(process.cwd(), "public", "sample-docs");
fs.mkdirSync(OUT_DIR, { recursive: true });

const NAVY = rgb(0.078, 0.129, 0.239); // #14213D
const SLATE = rgb(0.28, 0.33, 0.41);
const LIGHT_RULE = rgb(0.84, 0.87, 0.9);
const GREEN = rgb(0.106, 0.498, 0.357);
const RED = rgb(0.753, 0.212, 0.173);
const AMBER = rgb(0.718, 0.475, 0.122);
const TINT = rgb(0.95, 0.96, 0.97);
const GREEN_BG = rgb(0.918, 0.961, 0.941);
const AMBER_BG = rgb(0.992, 0.961, 0.902);

// Helper: PDF y-axis is bottom-up, whereas normalized UI highlight `top` is top-down
function yFromTop(pageHeight, topRatio) {
  return pageHeight * (1 - topRatio);
}

function wrapText(text, maxChars) {
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const w of words) {
    if ((current + " " + w).trim().length > maxChars) {
      lines.push(current.trim());
      current = w;
    } else {
      current = (current + " " + w).trim();
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines;
}

async function generatePolicyPdf() {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]); // A4
  const { width, height } = page.getSize();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  // Header band
  page.drawRectangle({ x: 0, y: height - 92, width, height: 92, color: NAVY });
  page.drawText("SAFECLAIM GENERAL INSURANCE CO. LTD.", {
    x: 46,
    y: height - 42,
    size: 14,
    font: bold,
    color: rgb(1, 1, 1),
  });
  page.drawText("MOTOR PACKAGE POLICY SCHEDULE — PRIVATE CAR (SAMPLE DATA)", {
    x: 46,
    y: height - 62,
    size: 9.5,
    font,
    color: rgb(0.82, 0.87, 0.93),
  });
  page.drawText("IRDAI Reg. No. 142 | Form PC-2026", {
    x: 46,
    y: height - 76,
    size: 8,
    font,
    color: rgb(0.7, 0.76, 0.85),
  });

  // Policy meta block (matches top ~0.19)
  page.drawRectangle({ x: 46, y: yFromTop(height, 0.235), width: width - 92, height: 38, color: TINT, borderColor: LIGHT_RULE, borderWidth: 0.7 });
  page.drawText("Policy No.: POL-TN-2026-884120", { x: 56, y: yFromTop(height, 0.208), size: 10, font: bold, color: NAVY });
  page.drawText("Period: 15 Mar 2026 – 14 Mar 2027", { x: 300, y: yFromTop(height, 0.208), size: 10, font, color: SLATE });
  page.drawText("Insured: Rajeshwari Subramanian  |  Vehicle: TN07BX4821 — Toyota Corolla Altis 1.8G (2021)", {
    x: 56,
    y: yFromTop(height, 0.226),
    size: 8.5,
    font,
    color: SLATE,
  });

  // Coverage line (matches top ~0.25)
  page.drawRectangle({ x: 46, y: yFromTop(height, 0.295), width: width - 92, height: 38, color: GREEN_BG, borderColor: GREEN, borderWidth: 0.7 });
  page.drawText("Plan Type: Comprehensive Motor Package (Own Damage + Third Party)", {
    x: 56,
    y: yFromTop(height, 0.273),
    size: 10,
    font: bold,
    color: GREEN,
  });
  page.drawText("Sum Insured (IDV): INR 9,45,000  |  Compulsory Deductible: INR 1,000  |  Nil-Dep Add-on: Not active", {
    x: 56,
    y: yFromTop(height, 0.289),
    size: 8.3,
    font,
    color: NAVY,
  });

  // Vehicle details summary table
  page.drawText("SCHEDULE OF ENDORSEMENTS & APPLICABLE CLAUSES", {
    x: 46,
    y: yFromTop(height, 0.345),
    size: 9.5,
    font: bold,
    color: NAVY,
  });
  page.drawLine({ start: { x: 46, y: yFromTop(height, 0.354) }, end: { x: width - 46, y: yFromTop(height, 0.354) }, thickness: 0.8, color: NAVY });
  page.drawText("Chassis No.: MBJ53RE4200187429   |   Color: Silver Metallic   |   Cubic Capacity: 1798 cc", {
    x: 46,
    y: yFromTop(height, 0.376),
    size: 8.5,
    font,
    color: SLATE,
  });
  page.drawText("Aftermarket Parts Endorsement: Not found in policy schedule. Standard OEM rules apply.", {
    x: 46,
    y: yFromTop(height, 0.396),
    size: 8.5,
    font: bold,
    color: AMBER,
  });

  // Clause 12.3 box (top 0.43..0.55)
  page.drawRectangle({ x: 46, y: yFromTop(height, 0.55), width: width - 92, height: height * 0.12, color: GREEN_BG, borderColor: GREEN, borderWidth: 0.8 });
  page.drawText("CLAUSE 12.3 – ACCIDENTAL DAMAGE (OWN DAMAGE SECTION I)", {
    x: 56,
    y: yFromTop(height, 0.453),
    size: 9.8,
    font: bold,
    color: GREEN,
  });
  const c12 = wrapText(
    "The Company will indemnify the Insured against loss or damage to the vehicle insured hereunder by accidental external means. Standard OEM-equivalent replacement parts are covered subject to policy limits, while aftermarket upgrades require prior written endorsement. Coverage excludes normal wear and tear or gradual deterioration.",
    82
  );
  c12.forEach((line, idx) => {
    page.drawText(line, { x: 56, y: yFromTop(height, 0.474 + idx * 0.019), size: 8.6, font, color: NAVY });
  });

  // Clause 14.1 box (top 0.58..0.69)
  page.drawRectangle({ x: 46, y: yFromTop(height, 0.69), width: width - 92, height: height * 0.11, color: TINT, borderColor: LIGHT_RULE, borderWidth: 0.8 });
  page.drawText("CLAUSE 14.1 – PARTIAL PAINT & DEPRECIATION", {
    x: 56,
    y: yFromTop(height, 0.602),
    size: 9.8,
    font: bold,
    color: NAVY,
  });
  const c14 = wrapText(
    "Complete panel repainting is admissible solely where impact photographs establish clear crease, fracture, or paint breach exceeding 25% of panel surface area. Mild surface scuffs qualify for spot correction only. Depreciation applies per statutory age slabs for rubber, plastic, and glass parts.",
    82
  );
  c14.forEach((line, idx) => {
    page.drawText(line, { x: 56, y: yFromTop(height, 0.623 + idx * 0.019), size: 8.6, font, color: SLATE });
  });

  // Clause 15.2 box (top 0.72..0.83)
  page.drawRectangle({ x: 46, y: yFromTop(height, 0.83), width: width - 92, height: height * 0.11, color: AMBER_BG, borderColor: AMBER, borderWidth: 0.8 });
  page.drawText("CLAUSE 15.2 – CONSUMABLES & GENERAL EXCLUSIONS", {
    x: 56,
    y: yFromTop(height, 0.742),
    size: 9.8,
    font: bold,
    color: AMBER,
  });
  const c15 = wrapText(
    "Unitemised garage consumables, non-essential trim accessories, and normal wear-and-tear items are excluded from settlement unless accompanied by an active Consumables Protect endorsement and part-level GST breakup from an authorised workshop.",
    82
  );
  c15.forEach((line, idx) => {
    page.drawText(line, { x: 56, y: yFromTop(height, 0.763 + idx * 0.019), size: 8.6, font, color: NAVY });
  });

  // Footer
  page.drawLine({ start: { x: 46, y: 54 }, end: { x: width - 46, y: 54 }, thickness: 0.5, color: LIGHT_RULE });
  page.drawText("Digitally generated sample policy for SafeClaim Investigator demo workspace. Not a legally binding contract.", {
    x: 46,
    y: 38,
    size: 7.5,
    font,
    color: SLATE,
  });

  fs.writeFileSync(path.join(OUT_DIR, "policy.pdf"), await pdf.save());
}

async function generatePoliceReportPdf() {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const { width, height } = page.getSize();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  page.drawRectangle({ x: 0, y: height - 86, width, height: 86, color: NAVY });
  page.drawText("GREATER CHENNAI TRAFFIC POLICE — MOTOR ACCIDENT ENTRY", {
    x: 46,
    y: height - 40,
    size: 13,
    font: bold,
    color: rgb(1, 1, 1),
  });
  page.drawText("General Diary (GD) Extract /CSR Ref.: CSR-THP-2026-1194 (SAMPLE DATA)", {
    x: 46,
    y: height - 59,
    size: 9.2,
    font,
    color: rgb(0.82, 0.87, 0.93),
  });

  page.drawText("Station: Thoraipakkam Traffic Wing (J-9), Chennai, Tamil Nadu", {
    x: 46,
    y: yFromTop(height, 0.145),
    size: 9.5,
    font: bold,
    color: NAVY,
  });
  page.drawText("Filing Officer: SI K. Murugan  |  GD Entry Logged: 12 Dec 2026, 17:10 IST", {
    x: 46,
    y: yFromTop(height, 0.168),
    size: 8.6,
    font,
    color: SLATE,
  });
  page.drawLine({ start: { x: 46, y: yFromTop(height, 0.185) }, end: { x: width - 46, y: yFromTop(height, 0.185) }, thickness: 0.9, color: NAVY });

  page.drawText("INCIDENT PARTICULARS (EXTRACTED SOURCE FIELDS)", {
    x: 46,
    y: yFromTop(height, 0.23),
    size: 9.5,
    font: bold,
    color: NAVY,
  });

  const rows = [
    { top: 0.30, h: 0.048, label: "Date of Occurrence: 12 December 2026 (12-12-2026)" },
    { top: 0.355, h: 0.048, label: "Approximate Time Reported: 14:30 hrs IST" },
    { top: 0.41, h: 0.062, label: "Place of Incident: Old Mahabalipuram Road (OMR) Junction,\nnear Thoraipakkam signal, Chennai — Northbound lane" },
    { top: 0.48, h: 0.048, label: "Involved Vehicle Reg. No.: TN07BX4821 (Silver Toyota Corolla)" },
    { top: 0.56, h: 0.05, label: "DL No. TN07-20110042819  |  Valid till: 08/11/2029 (faint stamp)" },
  ];

  for (const r of rows) {
    page.drawRectangle({
      x: 46,
      y: yFromTop(height, r.top + r.h),
      width: width - 92,
      height: height * r.h,
      color: TINT,
      borderColor: LIGHT_RULE,
      borderWidth: 0.7,
    });
    const parts = r.label.split("\n");
    parts.forEach((p, idx) => {
      page.drawText(p, {
        x: 56,
        y: yFromTop(height, r.top + 0.025 + idx * 0.019),
        size: 9.4,
        font: idx === 0 ? bold : font,
        color: NAVY,
      });
    });
  }

  page.drawText("BRIEF NARRATIVE OF OCCURRENCE", {
    x: 46,
    y: yFromTop(height, 0.665),
    size: 9.5,
    font: bold,
    color: NAVY,
  });
  const narrative = wrapText(
    "Complainant Rajeshwari Subramanian reported a low-speed side-front collision at OMR Junction while turning across the northbound signal. Front right headlamp lens cracked and front bumper sustained scrape and minor denting against a slow-moving goods carrier bumper. No bodily injuries reported. Vehicle was drivable after clearing traffic lane. Odometer reading was not recorded at the site.",
    82
  );
  narrative.forEach((line, idx) => {
    page.drawText(line, { x: 46, y: yFromTop(height, 0.692 + idx * 0.021), size: 9, font, color: SLATE });
  });

  page.drawText("No third-party FIR registered. Issued solely for motor insurance claim verification.", {
    x: 46,
    y: yFromTop(height, 0.845),
    size: 8.5,
    font: bold,
    color: GREEN,
  });

  page.drawLine({ start: { x: 46, y: 54 }, end: { x: width - 46, y: 54 }, thickness: 0.5, color: LIGHT_RULE });
  page.drawText("Sample Police Report PDF generated for SafeClaim Investigator demo.", { x: 46, y: 38, size: 7.5, font, color: SLATE });

  fs.writeFileSync(path.join(OUT_DIR, "report.pdf"), await pdf.save());
}

async function generateInvoicePdf() {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const { width, height } = page.getSize();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  page.drawRectangle({ x: 0, y: height - 86, width, height: 86, color: NAVY });
  page.drawText("SOUTHERN MOTORS BODYWORKS PVT. LTD.", {
    x: 46,
    y: height - 40,
    size: 13.5,
    font: bold,
    color: rgb(1, 1, 1),
  });
  page.drawText("TAX INVOICE / REPAIR ESTIMATE — GSTIN: 33AABCS1429B1Z5 (SAMPLE DATA)", {
    x: 46,
    y: height - 59,
    size: 9,
    font,
    color: rgb(0.82, 0.87, 0.93),
  });

  page.drawText("Invoice No.: INV-2026-4419", { x: 46, y: yFromTop(height, 0.145), size: 10, font: bold, color: NAVY });
  page.drawText("Invoice Date: 13-12-2026 · 10:15 IST", { x: 350, y: yFromTop(height, 0.145), size: 10, font: bold, color: RED });
  page.drawText("Vehicle: TN07BX4821 — Toyota Corolla Altis 1.8G  |  Claim Ref: CLM-2026-78432", {
    x: 46,
    y: yFromTop(height, 0.172),
    size: 8.6,
    font,
    color: SLATE,
  });
  page.drawText("Address: Plot 14, Industrial Estate, Perungudi, Chennai 600096", {
    x: 46,
    y: yFromTop(height, 0.194),
    size: 8.4,
    font,
    color: SLATE,
  });

  // Table Header
  page.drawRectangle({ x: 46, y: yFromTop(height, 0.328), width: width - 92, height: 26, color: NAVY });
  page.drawText("ITEM DESCRIPTION", { x: 56, y: yFromTop(height, 0.318), size: 8.5, font: bold, color: rgb(1, 1, 1) });
  page.drawText("PART CODE", { x: 280, y: yFromTop(height, 0.318), size: 8.5, font: bold, color: rgb(1, 1, 1) });
  page.drawText("STATUS", { x: 380, y: yFromTop(height, 0.318), size: 8.5, font: bold, color: rgb(1, 1, 1) });
  page.drawText("AMOUNT (INR)", { x: 468, y: yFromTop(height, 0.318), size: 8.5, font: bold, color: rgb(1, 1, 1) });

  const items = [
    { top: 0.34, desc: "Headlight Assembly (RH)", code: "TY-81130-02L20", status: "Review", amt: "18,500", color: RED },
    { top: 0.40, desc: "Front Bumper Repair", code: "TY-52119-02995", status: "Verified", amt: "22,000", color: GREEN },
    { top: 0.46, desc: "Right Fender Painting", code: "PNT-RF-02", status: "Deducted", amt: "8,500", color: AMBER },
    { top: 0.52, desc: "Labour Charges", code: "LAB-MECH-01", status: "Verified", amt: "10,000", color: GREEN },
    { top: 0.58, desc: "Radiator Support Panel", code: "TY-53201-02310", status: "Verified", amt: "28,800", color: GREEN },
    { top: 0.64, desc: "Aftermarket Trim & Consumables", code: "Not found", status: "Excluded", amt: "10,700", color: RED },
  ];

  for (const row of items) {
    page.drawRectangle({
      x: 46,
      y: yFromTop(height, row.top + 0.055),
      width: width - 92,
      height: height * 0.055,
      color: rgb(1, 1, 1),
      borderColor: LIGHT_RULE,
      borderWidth: 0.6,
    });
    page.drawText(row.desc, { x: 56, y: yFromTop(height, row.top + 0.032), size: 9, font: bold, color: NAVY });
    page.drawText(row.code, { x: 280, y: yFromTop(height, row.top + 0.032), size: 8.2, font, color: SLATE });
    page.drawText(row.status, { x: 380, y: yFromTop(height, row.top + 0.032), size: 8.2, font: bold, color: row.color });
    page.drawText(row.amt, { x: 492, y: yFromTop(height, row.top + 0.032), size: 9.2, font: bold, color: NAVY });
  }

  // Totals
  page.drawRectangle({ x: 46, y: yFromTop(height, 0.775), width: width - 92, height: 52, color: TINT, borderColor: NAVY, borderWidth: 0.8 });
  page.drawText("TOTAL GARAGE QUOTATION (BILLED):", { x: 56, y: yFromTop(height, 0.739), size: 10, font: bold, color: NAVY });
  page.drawText("INR 98,500", { x: 472, y: yFromTop(height, 0.739), size: 11, font: bold, color: NAVY });
  page.drawText("Note: Aftermarket part provenance not attached for Headlight Assembly (RH). GST inclusive.", {
    x: 56,
    y: yFromTop(height, 0.761),
    size: 8,
    font,
    color: SLATE,
  });

  page.drawText("Net Reconciled Payable (Post-Deductions): INR 60,800 (Deductions: INR 37,700)", {
    x: 56,
    y: yFromTop(height, 0.818),
    size: 9.2,
    font: bold,
    color: GREEN,
  });

  page.drawLine({ start: { x: 46, y: 54 }, end: { x: width - 46, y: 54 }, thickness: 0.5, color: LIGHT_RULE });
  page.drawText("Sample Repair Invoice PDF generated for SafeClaim Investigator demo.", { x: 46, y: 38, size: 7.5, font, color: SLATE });

  fs.writeFileSync(path.join(OUT_DIR, "invoice.pdf"), await pdf.save());
}

await Promise.all([
  generatePolicyPdf(),
  generatePoliceReportPdf(),
  generateInvoicePdf(),
]);

console.log("Generated sample PDFs in", OUT_DIR);
