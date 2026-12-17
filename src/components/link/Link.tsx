import React, { useCallback } from 'react';
import { Linking, Platform, Pressable, StyleProp, ViewStyle } from 'react-native';

export interface Ux4gLinkProps {
  /** Child widget rendered inside the link wrapper. */
  child: React.ReactNode;
  /** URL opened when the wrapper is tapped. */
  url: string;
  /** Optional style override for wrapper container. */
  style?: StyleProp<ViewStyle>;
  /** Accessibility label for screen readers. */
  accessibilityLabel?: string;
  /** Disables link interactions when true. */
  disabled?: boolean;
  /** Optional test identifier for automation. */
  testID?: string;
  /**
   * Allow cleartext `http://` URLs. Off by default: only `https:`, `mailto:`,
   * `tel:` and relative paths are opened unless this is set to true.
   */
  allowInsecureHttp?: boolean;
}

/**
 * Ux4gLink wraps any child and opens the given URL when tapped.
 * Behavior mirrors Flutter Ux4gLink by delegating launch to platform URL handling.
 */
const ALLOWED_SCHEMES = ['https:', 'mailto:', 'tel:'];

/** Logs only in development builds; `__DEV__` is undefined on some web bundlers. */
function devWarn(message: string): void {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.warn(message);
  }
}

function isSafeUrl(rawUrl: string, allowInsecureHttp = false): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim().toLowerCase();
  if (
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('file:') ||
    trimmed.startsWith('intent:')
  ) {
    return false;
  }
  try {
    const parsed = new URL(rawUrl);
    const protocol = parsed.protocol.toLowerCase();
    return ALLOWED_SCHEMES.includes(protocol) || (allowInsecureHttp && protocol === 'http:');
  } catch {
    return (
      trimmed.startsWith('mailto:') ||
      trimmed.startsWith('tel:') ||
      trimmed.startsWith('/') ||
      trimmed.startsWith('https://') ||
      (allowInsecureHttp && trimmed.startsWith('http://'))
    );
  }
}

export const Ux4gLink: React.FC<Ux4gLinkProps> = ({
  child,
  url,
  style,
  accessibilityLabel,
  disabled = false,
  testID,
  allowInsecureHttp = false,
}) => {
  const handlePress = useCallback(async () => {
    if (disabled) return;
    if (!isSafeUrl(url, allowInsecureHttp)) {
      devWarn(`Blocked navigation to unsafe or unsupported URL: ${url}`);
      return;
    }

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        devWarn(`Could not launch ${url}`);
        return;
      }
      await Linking.openURL(url);
    } catch {
      devWarn(`Could not launch ${url}`);
    }
  }, [disabled, url, allowInsecureHttp]);

  return (
    <Pressable
      testID={testID}
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole='link'
      accessibilityLabel={accessibilityLabel ?? url}
      style={({ pressed }) => [
        style,
        pressed && !disabled ? { opacity: 0.7 } : null,
        Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : null,
      ]}
      hitSlop={4}
    >
      {child}
    </Pressable>
  );
};

export default Ux4gLink;
