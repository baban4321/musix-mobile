// Musix Mobile — useDominantColor Hook
// Uses react-native-image-colors for color extraction (replaces fast-average-color)
import { useState, useEffect } from 'react';
import { getColors } from 'react-native-image-colors';

export const useDominantColor = (imageUrl, defaultColor = '#0b0b12') => {
  const [color, setColor] = useState(defaultColor);

  useEffect(() => {
    if (!imageUrl) {
      setColor(defaultColor);
      return;
    }

    let cancelled = false;

    const fetchColor = async () => {
      try {
        const result = await getColors(imageUrl, {
          fallback: defaultColor,
          cache: true,
          key: imageUrl,
        });

        if (cancelled) return;

        // Result format differs by platform
        if (result.platform === 'android') {
          setColor(result.dominant || result.average || defaultColor);
        } else if (result.platform === 'ios') {
          setColor(result.background || result.primary || defaultColor);
        } else {
          setColor(result.dominant || defaultColor);
        }
      } catch (error) {
        if (!cancelled) {
          setColor(defaultColor);
        }
      }
    };

    fetchColor();

    return () => {
      cancelled = true;
    };
  }, [imageUrl, defaultColor]);

  return color;
};
