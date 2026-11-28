#!/usr/bin/env python3
"""Exact number-line / tangent geometry for the share card and favicon."""
from pathlib import Path

ROOT = Path("/workspace/.grok")

# f(x) = a (x - h)^2 + k, tangent at x0 is exact.
A, H, K = 0.155, 0.65, 0.42
X0 = 3.25


def f(x):
    return A * (x - H) ** 2 + K


def fp(x):
    return 2 * A * (x - H)


def card_map():
    xmin, xmax = -0.55, 5.55
    ymin, ymax = -0.15, 3.62
    left, right = 28, 872
    top, bottom = 18, 176

    def sx(x):
        return left + (x - xmin) / (xmax - xmin) * (right - left)

    def sy(y):
        return top + (ymax - y) / (ymax - ymin) * (bottom - top)

    return sx, sy


def icon_map():
    xmin, xmax = -0.15, 5.25
    ymin, ymax = -0.05, 3.55
    left, right = 4.5, 27.5
    top, bottom = 5.5, 23.2

    def sx(x):
        return left + (x - xmin) / (xmax - xmin) * (right - left)

    def sy(y):
        return top + (ymax - y) / (ymax - ymin) * (bottom - top)

    return sx, sy


def curve_path(sx, sy, x_start, x_end, step=0.025):
    pts = []
    x = x_start
    while x <= x_end + 1e-9:
        pts.append((sx(x), sy(f(x))))
        x += step
    d = "M {:.2f} {:.2f}".format(*pts[0])
    d += "".join(" L {:.2f} {:.2f}".format(px, py) for px, py in pts[1:])
    return d


def card_sketch():
    sx, sy = card_map()
    y0 = 0.0
    axis_y = sy(y0)
    x_axis0, x_axis1 = -0.28, 5.35
    ticks = [0, 1, 2, 3, 4, 5]
    y_tan = f(X0)
    slope = fp(X0)
    t0, t1 = 1.45, 4.95
    tan0 = (sx(t0), sy(y_tan + slope * (t0 - X0)))
    tan1 = (sx(t1), sy(y_tan + slope * (t1 - X0)))
    dot = (sx(X0), sy(y_tan))
    drop = (sx(X0), axis_y)

    parts = []
    parts.append(
        f'<line x1="{sx(x_axis0):.2f}" y1="{axis_y:.2f}" x2="{sx(x_axis1):.2f}" y2="{axis_y:.2f}" '
        f'stroke="#1b2a3a" stroke-width="1.75" stroke-linecap="round"/>'
    )
    for t in ticks:
        parts.append(
            f'<line x1="{sx(t):.2f}" y1="{axis_y - 6:.2f}" x2="{sx(t):.2f}" y2="{axis_y + 6:.2f}" '
            f'stroke="#1b2a3a" stroke-width="1.4" stroke-linecap="round"/>'
        )
        parts.append(
            f'<text x="{sx(t):.2f}" y="{axis_y + 26:.2f}" text-anchor="middle" '
            f'font-family="Lib Serif, Liberation Serif, serif" font-size="16" fill="#1b2a3a" '
            f'fill-opacity="0.78">{t}</text>'
        )
    parts.append(
        f'<text x="{sx(x_axis1) + 14:.2f}" y="{axis_y + 5:.2f}" '
        f'font-family="Lib Serif, Liberation Serif, serif" font-style="italic" font-size="18" '
        f'fill="#1b2a3a">x</text>'
    )
    parts.append(
        f'<line x1="{drop[0]:.2f}" y1="{dot[1]:.2f}" x2="{drop[0]:.2f}" y2="{drop[1] - 2:.2f}" '
        f'stroke="#1f6b45" stroke-width="1.25" stroke-dasharray="3 4" stroke-linecap="round" '
        f'opacity="0.7"/>'
    )
    parts.append(
        f'<line x1="{tan0[0]:.2f}" y1="{tan0[1]:.2f}" x2="{tan1[0]:.2f}" y2="{tan1[1]:.2f}" '
        f'stroke="#b26a1a" stroke-width="2.35" stroke-linecap="round"/>'
    )
    parts.append(
        f'<path d="{curve_path(sx, sy, 0.12, 5.08)}" stroke="#1d4e89" stroke-width="2.7" '
        f'stroke-linecap="round" stroke-linejoin="round"/>'
    )
    parts.append(
        f'<circle cx="{dot[0]:.2f}" cy="{dot[1]:.2f}" r="6.2" fill="#1f6b45" '
        f'stroke="#f3ecdf" stroke-width="2.4"/>'
    )
    return "\n      ".join(parts)


def icon_svg():
    sx, sy = icon_map()
    axis_y = sy(0.0)
    y_tan = f(X0)
    slope = fp(X0)
    t0, t1 = 1.15, 4.85
    tan0 = (sx(t0), sy(y_tan + slope * (t0 - X0)))
    tan1 = (sx(t1), sy(y_tan + slope * (t1 - X0)))
    dot = (sx(X0), sy(y_tan))
    ticks = [1, 3, 5]
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">',
        '  <rect width="32" height="32" rx="6" fill="#f3ecdf"/>',
        f'  <line x1="{sx(-0.05):.2f}" y1="{axis_y:.2f}" x2="{sx(5.15):.2f}" y2="{axis_y:.2f}" '
        f'stroke="#1b2a3a" stroke-width="1.7" stroke-linecap="round"/>',
    ]
    for t in ticks:
        lines.append(
            f'  <line x1="{sx(t):.2f}" y1="{axis_y - 1.5:.2f}" x2="{sx(t):.2f}" y2="{axis_y + 1.5:.2f}" '
            f'stroke="#1b2a3a" stroke-width="1.35" stroke-linecap="round"/>'
        )
    lines.append(
        f'  <line x1="{tan0[0]:.2f}" y1="{tan0[1]:.2f}" x2="{tan1[0]:.2f}" y2="{tan1[1]:.2f}" '
        f'stroke="#b26a1a" stroke-width="1.85" stroke-linecap="round"/>'
    )
    lines.append(
        f'  <path d="{curve_path(sx, sy, 0.25, 4.95, 0.08)}" stroke="#1d4e89" stroke-width="1.9" '
        f'fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    )
    lines.append(
        f'  <circle cx="{dot[0]:.2f}" cy="{dot[1]:.2f}" r="1.7" fill="#1f6b45"/>'
    )
    lines.append("</svg>")
    return "\n".join(lines) + "\n"


def main():
    html_path = ROOT / "og-card.html"
    html = html_path.read_text()
    sketch = card_sketch()
    html = html.replace('<g id="sketch"></g>', f'<g id="sketch">\n      {sketch}\n    </g>')
    html_path.write_text(html)
    (ROOT / "favicon.svg").write_text(icon_svg())
    print("wrote geometry")


if __name__ == "__main__":
    main()
