import { jsPDF } from 'jspdf';
import type { Presentation, Slide, SlideElement } from '@/types';
import { getCanvasDimensions } from '@/utils/defaults';

export async function exportToPdf(
  presentation: Presentation,
  options: {
    includeNotes?: boolean;
    includeHiddenSlides?: boolean;
    quality?: 'low' | 'medium' | 'high';
  } = {}
): Promise<void> {
  const dimensions = getCanvasDimensions(presentation.settings.aspectRatio);

  // Calculate PDF dimensions (convert pixels to mm at 96 DPI)
  // A4 is 210x297mm, we'll use a custom size based on aspect ratio
  const pdfWidth = 297; // mm
  const pdfHeight = (dimensions.height / dimensions.width) * pdfWidth;

  const pdf = new jsPDF({
    orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [pdfWidth, pdfHeight],
  });

  // Set PDF metadata
  pdf.setProperties({
    title: presentation.title,
    subject: presentation.metadata.subject || '',
    author: 'EduSlide Creator',
    creator: 'EduSlide Creator',
  });

  let isFirstPage = true;

  for (const slide of presentation.slides) {
    // Skip hidden slides if option is set
    if (slide.hidden && !options.includeHiddenSlides) {
      continue;
    }

    if (!isFirstPage) {
      pdf.addPage([pdfWidth, pdfHeight]);
    }
    isFirstPage = false;

    // Render slide to PDF
    await renderSlideToPdf(pdf, slide, dimensions, { pdfWidth, pdfHeight });

    // Add notes page if requested
    if (options.includeNotes && slide.notes) {
      pdf.addPage([pdfWidth, pdfHeight]);

      // Add slide thumbnail (smaller version)
      // ... thumbnail rendering would go here

      // Add notes text
      pdf.setFontSize(12);
      pdf.setTextColor(55, 65, 81); // gray-700
      pdf.text('발표자 노트:', 20, 20);
      pdf.setFontSize(10);

      const lines = pdf.splitTextToSize(slide.notes, pdfWidth - 40);
      pdf.text(lines, 20, 30);
    }
  }

  // Save the PDF
  pdf.save(`${presentation.title}.pdf`);
}

async function renderSlideToPdf(
  pdf: jsPDF,
  slide: Slide,
  canvasDimensions: { width: number; height: number },
  pdfDimensions: { pdfWidth: number; pdfHeight: number }
): Promise<void> {
  const scaleX = pdfDimensions.pdfWidth / canvasDimensions.width;
  const scaleY = pdfDimensions.pdfHeight / canvasDimensions.height;

  // Draw background
  if (slide.background.type === 'color') {
    const bgColor = slide.background.value as string;
    pdf.setFillColor(bgColor);
    pdf.rect(0, 0, pdfDimensions.pdfWidth, pdfDimensions.pdfHeight, 'F');
  }

  // Sort elements by zIndex
  const sortedElements = [...slide.elements].sort((a, b) => a.zIndex - b.zIndex);

  // Render each element
  for (const element of sortedElements) {
    if (!element.visible) continue;

    const x = element.position.x * scaleX;
    const y = element.position.y * scaleY;
    const w = element.size.width * scaleX;
    const h = element.size.height * scaleY;

    switch (element.type) {
      case 'text':
      case 'heading':
        if (element.textProps) {
          // Set font properties
          const fontSize = element.textProps.fontSize * scaleX * 0.75; // Convert px to pt
          pdf.setFontSize(fontSize);

          const color = hexToRgb(element.textProps.color);
          if (color) {
            pdf.setTextColor(color.r, color.g, color.b);
          }

          // Set font style
          let fontStyle = 'normal';
          if (
            element.textProps.fontWeight === '700' ||
            element.textProps.fontWeight === 'bold'
          ) {
            fontStyle = element.textProps.fontStyle === 'italic' ? 'bolditalic' : 'bold';
          } else if (element.textProps.fontStyle === 'italic') {
            fontStyle = 'italic';
          }

          pdf.setFont('helvetica', fontStyle);

          // Handle text wrapping
          const maxWidth = w - 4; // Small padding
          const lines = pdf.splitTextToSize(element.textProps.content, maxWidth);

          // Calculate vertical position based on alignment
          let textY = y + fontSize * 0.35; // Baseline adjustment
          if (element.textProps.verticalAlign === 'middle') {
            const totalHeight = lines.length * fontSize * element.textProps.lineHeight;
            textY = y + (h - totalHeight) / 2 + fontSize * 0.35;
          } else if (element.textProps.verticalAlign === 'bottom') {
            const totalHeight = lines.length * fontSize * element.textProps.lineHeight;
            textY = y + h - totalHeight + fontSize * 0.35;
          }

          // Set text alignment
          let textX = x;
          let align: 'left' | 'center' | 'right' | 'justify' = 'left';
          if (element.textProps.textAlign === 'center') {
            textX = x + w / 2;
            align = 'center';
          } else if (element.textProps.textAlign === 'right') {
            textX = x + w;
            align = 'right';
          }

          pdf.text(lines, textX, textY, { align, maxWidth });
        }
        break;

      case 'shape':
        if (element.shapeProps) {
          // Set fill color
          if (typeof element.shapeProps.fill === 'string') {
            const fillColor = hexToRgb(element.shapeProps.fill);
            if (fillColor) {
              pdf.setFillColor(fillColor.r, fillColor.g, fillColor.b);
            }
          }

          // Set stroke
          if (element.shapeProps.strokeWidth > 0) {
            const strokeColor = hexToRgb(element.shapeProps.stroke);
            if (strokeColor) {
              pdf.setDrawColor(strokeColor.r, strokeColor.g, strokeColor.b);
            }
            pdf.setLineWidth(element.shapeProps.strokeWidth * scaleX);
          }

          const drawStyle =
            element.shapeProps.strokeWidth > 0 ? 'FD' : 'F'; // Fill and Draw or just Fill

          switch (element.shapeProps.shapeType) {
            case 'rectangle':
            case 'rounded-rectangle':
              if (
                element.shapeProps.shapeType === 'rounded-rectangle' &&
                element.shapeProps.cornerRadius
              ) {
                pdf.roundedRect(
                  x,
                  y,
                  w,
                  h,
                  element.shapeProps.cornerRadius * scaleX,
                  element.shapeProps.cornerRadius * scaleY,
                  drawStyle
                );
              } else {
                pdf.rect(x, y, w, h, drawStyle);
              }
              break;

            case 'circle':
              pdf.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, drawStyle);
              break;

            case 'triangle':
              pdf.triangle(
                x + w / 2,
                y,
                x,
                y + h,
                x + w,
                y + h,
                drawStyle
              );
              break;

            case 'line':
              pdf.line(x, y + h / 2, x + w, y + h / 2);
              break;

            default:
              pdf.rect(x, y, w, h, drawStyle);
          }
        }
        break;

      case 'image':
        if (element.imageProps?.src) {
          try {
            // Add image to PDF
            pdf.addImage(
              element.imageProps.src,
              'PNG',
              x,
              y,
              w,
              h
            );
          } catch (error) {
            console.error('Failed to add image to PDF:', error);
            // Draw placeholder
            pdf.setFillColor(226, 232, 240);
            pdf.rect(x, y, w, h, 'F');
            pdf.setFontSize(10);
            pdf.setTextColor(148, 163, 184);
            pdf.text('Image', x + w / 2, y + h / 2, { align: 'center' });
          }
        }
        break;
    }
  }
}

// Helper function to convert hex to RGB
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

// Export slides as images
export async function exportToImages(
  presentation: Presentation,
  format: 'png' | 'jpg' = 'png'
): Promise<void> {
  // This would require rendering each slide to a canvas and then exporting
  // For now, we'll just log a message
  console.log('Image export not yet implemented');
}

export default {
  exportToPdf,
  exportToImages,
};
