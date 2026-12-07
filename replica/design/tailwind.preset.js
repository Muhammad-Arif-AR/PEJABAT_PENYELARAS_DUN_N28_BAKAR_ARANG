// Generated from tokens.json by gen.py. Use: presets: [require('./replica/design/tailwind.preset.js')]
// Spacing uses the token scale: p-4 = 16px (index 4), not Tailwind's default 4 * 4px.
module.exports = {
  "theme": {
    "colors": {
      "bg": "var(--color-bg)",
      "surface": "var(--color-surface)",
      "surface-raised": "var(--color-surface-raised)",
      "border": "var(--color-border)",
      "border-input": "var(--color-border-input)",
      "text": "var(--color-text)",
      "text-muted": "var(--color-text-muted)",
      "text-subtle": "var(--color-text-subtle)",
      "accent": "var(--color-accent)",
      "accent-hover": "var(--color-accent-hover)",
      "on-accent": "var(--color-on-accent)",
      "focus": "var(--color-focus)",
      "danger": "var(--color-danger)",
      "on-danger": "var(--color-on-danger)",
      "success": "var(--color-success)",
      "warning": "var(--color-warning)",
      "score-high": "var(--color-score-high)",
      "score-mid": "var(--color-score-mid)",
      "score-low": "var(--color-score-low)",
      "on-score": "var(--color-on-score)",
      "overlay": "var(--color-overlay)",
      "word-unsure": "var(--color-word-unsure)",
      "word-deleted": "var(--color-word-deleted)",
      "transparent": "transparent",
      "current": "currentColor"
    },
    "fontFamily": {
      "sans": [
        "var(--font-sans)"
      ],
      "mono": [
        "var(--font-mono)"
      ],
      "caption": [
        "var(--font-caption)"
      ]
    },
    "fontSize": {
      "xs": [
        "var(--text-xs)",
        {
          "lineHeight": "var(--leading-xs)",
          "fontWeight": "var(--weight-xs)"
        }
      ],
      "sm": [
        "var(--text-sm)",
        {
          "lineHeight": "var(--leading-sm)",
          "fontWeight": "var(--weight-sm)"
        }
      ],
      "base": [
        "var(--text-base)",
        {
          "lineHeight": "var(--leading-base)",
          "fontWeight": "var(--weight-base)"
        }
      ],
      "lg": [
        "var(--text-lg)",
        {
          "lineHeight": "var(--leading-lg)",
          "fontWeight": "var(--weight-lg)"
        }
      ],
      "xl": [
        "var(--text-xl)",
        {
          "lineHeight": "var(--leading-xl)",
          "fontWeight": "var(--weight-xl)"
        }
      ],
      "display": [
        "var(--text-display)",
        {
          "lineHeight": "var(--leading-display)",
          "fontWeight": "var(--weight-display)"
        }
      ]
    },
    "spacing": {
      "0": "var(--space-0)",
      "1": "var(--space-1)",
      "2": "var(--space-2)",
      "3": "var(--space-3)",
      "4": "var(--space-4)",
      "5": "var(--space-5)",
      "6": "var(--space-6)",
      "7": "var(--space-7)",
      "8": "var(--space-8)",
      "9": "var(--space-9)",
      "px": "1px"
    },
    "borderRadius": {
      "sm": "var(--radius-sm)",
      "md": "var(--radius-md)",
      "lg": "var(--radius-lg)",
      "pill": "var(--radius-pill)",
      "none": "0"
    },
    "boxShadow": {
      "card": "var(--shadow-card)",
      "pop": "var(--shadow-pop)",
      "none": "none"
    },
    "screens": {
      "sm": "640px",
      "md": "768px",
      "lg": "1024px",
      "xl": "1280px"
    },
    "extend": {
      "transitionDuration": {
        "fast": "var(--motion-fast)",
        "base": "var(--motion-base)",
        "slow": "var(--motion-slow)"
      },
      "transitionTimingFunction": {
        "brand": "var(--motion-ease)"
      },
      "width": {
        "sidebar": "var(--layout-sidebar)",
        "editor-panel": "var(--layout-editor-panel)"
      },
      "height": {
        "header": "var(--layout-header)"
      },
      "maxWidth": {
        "content": "var(--layout-content-max)"
      }
    }
  }
};
