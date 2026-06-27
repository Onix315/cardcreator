export async function exportElementAsPng(element, filename, scale = 2) {
  if (typeof html2canvas !== "function") {
    throw new Error("html2canvas не загружен");
  }

  const canvas = await html2canvas(element, {
    scale,
    backgroundColor: null,
    useCORS: true,
    logging: false,
  });

  downloadDataUrl(canvas.toDataURL("image/png"), filename);
}

export async function exportElementAsPdf(element, filename, scale = 2) {
  if (typeof html2canvas !== "function") {
    throw new Error("html2canvas не загружен");
  }
  if (!window.jspdf?.jsPDF) {
    throw new Error("jsPDF не загружен");
  }

  const canvas = await html2canvas(element, {
    scale,
    backgroundColor: "#ffffff",
    useCORS: true,
    logging: false,
  });

  const { jsPDF } = window.jspdf;
  const imgData = canvas.toDataURL("image/png");
  const pdfWidth = element.dataset.pdfWidth
    ? Number(element.dataset.pdfWidth)
    : canvas.width / scale * 0.264583;
  const pdfHeight = element.dataset.pdfHeight
    ? Number(element.dataset.pdfHeight)
    : canvas.height / scale * 0.264583;

  const orientation = pdfWidth > pdfHeight ? "landscape" : "portrait";
  const pdf = new jsPDF({
    orientation,
    unit: "mm",
    format: [pdfWidth, pdfHeight],
  });

  pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
  pdf.save(filename);
}

export async function exportMultiplePagesAsPdf(pages, filename, scale = 2) {
  if (typeof html2canvas !== "function") {
    throw new Error("html2canvas не загружен");
  }
  if (!window.jspdf?.jsPDF) {
    throw new Error("jsPDF не загружен");
  }

  const { jsPDF } = window.jspdf;
  const pdfWidth = 210;
  const pdfHeight = 297;
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  for (let i = 0; i < pages.length; i += 1) {
    const canvas = await html2canvas(pages[i], {
      scale,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
    });
    const imgData = canvas.toDataURL("image/png");
    if (i > 0) pdf.addPage();
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
  }

  pdf.save(filename);
}

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export function sanitizeFilename(name) {
  return (
    String(name || "export")
      .trim()
      .replace(/[<>:"/\\|?*]+/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 80) || "export"
  );
}
