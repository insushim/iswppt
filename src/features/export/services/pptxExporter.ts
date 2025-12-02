import PptxGenJS from 'pptxgenjs';
import type { Presentation, Slide, SlideElement } from '@/types';

// Convert pixels to inches (assuming 96 DPI)
const toInches = (px: number): number => px / 96;

// Map shape types to PptxGenJS shape types
const mapShapeType = (shapeType: string): string => {
  const shapeMap: Record<string, string> = {
    rectangle: 'rect',
    'rounded-rectangle': 'roundRect',
    circle: 'ellipse',
    triangle: 'triangle',
    star: 'star5',
    arrow: 'rightArrow',
    line: 'line',
    diamond: 'diamond',
    hexagon: 'hexagon',
    pentagon: 'pentagon',
    cloud: 'cloud',
    heart: 'heart',
    callout: 'wedgeRoundRectCallout',
  };
  return shapeMap[shapeType] || 'rect';
};

export async function exportToPptx(
  presentation: Presentation,
  options: {
    includeNotes?: boolean;
    includeHiddenSlides?: boolean;
  } = {}
): Promise<void> {
  const pptx = new PptxGenJS();

  // Set presentation properties
  pptx.title = presentation.title;
  pptx.subject = presentation.metadata.subject || '';
  pptx.author = 'EduSlide Creator';
  pptx.company = '';

  // Set layout based on aspect ratio
  if (presentation.settings.aspectRatio === '16:9') {
    pptx.layout = 'LAYOUT_16x9';
  } else if (presentation.settings.aspectRatio === '4:3') {
    pptx.layout = 'LAYOUT_4x3';
  }

  // Define slide master for consistent styling
  pptx.defineSlideMaster({
    title: 'MAIN_MASTER',
    background: { color: presentation.theme.colors.background.replace('#', '') },
  });

  // Process each slide
  for (const slide of presentation.slides) {
    // Skip hidden slides if option is set
    if (slide.hidden && !options.includeHiddenSlides) {
      continue;
    }

    const pptSlide = pptx.addSlide({ masterName: 'MAIN_MASTER' });

    // Set slide background
    if (slide.background.type === 'color') {
      pptSlide.background = {
        color: (slide.background.value as string).replace('#', ''),
      };
    } else if (slide.background.type === 'image' && slide.background.imageUrl) {
      pptSlide.background = {
        path: slide.background.imageUrl,
      };
    }

    // Process elements
    for (const element of slide.elements) {
      if (!element.visible) continue;

      await addElementToSlide(pptSlide, element);
    }

    // Add speaker notes
    if (options.includeNotes && slide.notes) {
      pptSlide.addNotes(slide.notes);
    }
  }

  // Generate and download the file
  await pptx.writeFile({ fileName: `${presentation.title}.pptx` });
}

async function addElementToSlide(
  pptSlide: PptxGenJS.Slide,
  element: SlideElement
): Promise<void> {
  const x = toInches(element.position.x);
  const y = toInches(element.position.y);
  const w = toInches(element.size.width);
  const h = toInches(element.size.height);

  switch (element.type) {
    case 'text':
    case 'heading':
      if (element.textProps) {
        const textOptions: PptxGenJS.TextPropsOptions = {
          x,
          y,
          w,
          h,
          fontSize: element.textProps.fontSize * 0.75, // Convert px to pt
          fontFace: mapFontFamily(element.textProps.fontFamily),
          color: element.textProps.color.replace('#', ''),
          bold: element.textProps.fontWeight === '700' || element.textProps.fontWeight === 'bold',
          italic: element.textProps.fontStyle === 'italic',
          underline: element.textProps.textDecoration === 'underline' ? { style: 'sng' } : undefined,
          strike: element.textProps.textDecoration === 'line-through',
          align: element.textProps.textAlign as 'left' | 'center' | 'right' | 'justify',
          valign: mapVerticalAlign(element.textProps.verticalAlign),
          lineSpacingMultiple: element.textProps.lineHeight,
          rotate: element.rotation,
        };

        if (element.textProps.backgroundColor) {
          textOptions.fill = {
            color: element.textProps.backgroundColor.replace('#', ''),
          };
        }

        pptSlide.addText(element.textProps.content, textOptions);
      }
      break;

    case 'shape':
      if (element.shapeProps) {
        const shapeOptions: PptxGenJS.ShapeProps = {
          x,
          y,
          w,
          h,
          fill: {
            color:
              typeof element.shapeProps.fill === 'string'
                ? element.shapeProps.fill.replace('#', '')
                : '4F46E5',
          },
          line:
            element.shapeProps.strokeWidth > 0
              ? {
                  color: element.shapeProps.stroke.replace('#', ''),
                  width: element.shapeProps.strokeWidth,
                  dashType:
                    element.shapeProps.strokeStyle === 'dashed'
                      ? 'dash'
                      : element.shapeProps.strokeStyle === 'dotted'
                      ? 'dot'
                      : 'solid',
                }
              : undefined,
          rotate: element.rotation,
        };

        const shapeType = mapShapeType(element.shapeProps.shapeType);
        pptSlide.addShape(shapeType as any, shapeOptions);
      }
      break;

    case 'image':
      if (element.imageProps?.src) {
        try {
          // Handle both data URLs and regular URLs
          const imageData = element.imageProps.src;

          const imageOptions: PptxGenJS.ImageProps = {
            x,
            y,
            w,
            h,
            rotate: element.rotation,
          };

          if (imageData.startsWith('data:')) {
            imageOptions.data = imageData;
          } else {
            imageOptions.path = imageData;
          }

          pptSlide.addImage(imageOptions);
        } catch (error) {
          console.error('Failed to add image:', error);
          // Add placeholder rectangle if image fails
          pptSlide.addShape('rect', {
            x,
            y,
            w,
            h,
            fill: { color: 'E2E8F0' },
            line: { color: 'CBD5E1', width: 1, dashType: 'dash' },
          });
        }
      }
      break;

    case 'table':
      if (element.tableProps) {
        const tableData = element.tableProps.data.map((row) =>
          row.map((cell) => ({ text: cell }))
        );

        pptSlide.addTable(tableData, {
          x,
          y,
          w,
          h,
          fontSize: 12,
          color: '374151',
          border: { type: 'solid', pt: 1, color: 'E5E7EB' },
        });
      }
      break;
  }
}

// Map font families to PPT-compatible fonts
function mapFontFamily(fontFamily: string): string {
  const fontMap: Record<string, string> = {
    Pretendard: 'Malgun Gothic',
    'Noto Sans KR': 'Malgun Gothic',
    'Noto Serif KR': 'Batang',
    'Black Han Sans': 'Malgun Gothic',
    Jua: 'Malgun Gothic',
    'Do Hyeon': 'Malgun Gothic',
    Gaegu: 'Malgun Gothic',
    'Nanum Pen Script': 'Malgun Gothic',
    'Hi Melody': 'Malgun Gothic',
    'Gamja Flower': 'Malgun Gothic',
  };

  return fontMap[fontFamily] || fontFamily;
}

// Map vertical alignment
function mapVerticalAlign(
  align: 'top' | 'middle' | 'bottom'
): 'top' | 'middle' | 'bottom' {
  return align;
}

export default exportToPptx;
