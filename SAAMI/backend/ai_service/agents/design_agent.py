"""
SAAMI AI — Design Agent
Creates a clean, readable 1080x1080 branded social-media visual.

Design goals:
- Clear typography with proper contrast
- Brand colors from the user's onboarding profile
- Clean white content card instead of text directly on a gradient
- Better spacing and wrapping
- Readable trend keywords and insight cards
- Optional company logo
"""

import os
import textwrap
from datetime import datetime

from PIL import Image, ImageDraw, ImageFont

from config import IMAGE_SIZE, FONT_PATH, FONT_PATH_REGULAR, OUTPUT_DIR


# ============================================================
# HELPERS
# ============================================================

def _hex_to_rgb(hex_color: str) -> tuple:
    """Convert #RRGGBB to an RGB tuple safely."""
    value = str(hex_color or "").strip().lstrip("#")

    if len(value) != 6:
        return (108, 92, 231)

    try:
        return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))
    except ValueError:
        return (108, 92, 231)


def _load_font(path: str, size: int):
    """Load the configured font, with a safe fallback."""
    try:
        if path and os.path.exists(path):
            return ImageFont.truetype(path, size)
    except (IOError, OSError):
        pass

    # Try a few common Windows fonts if the configured path is unavailable.
    fallback_fonts = [
        r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arial.ttf",
        r"C:\Windows\Fonts\calibri.ttf",
    ]

    for fallback in fallback_fonts:
        try:
            if os.path.exists(fallback):
                return ImageFont.truetype(fallback, size)
        except (IOError, OSError):
            continue

    return ImageFont.load_default()


def _rounded_card(
    draw,
    box,
    fill,
    radius=24,
    outline=None,
    width=1,
):
    """Draw a rounded card."""
    draw.rounded_rectangle(
        box,
        radius=radius,
        fill=fill,
        outline=outline,
        width=width,
    )


def _fit_text(
    draw,
    text,
    font,
    max_width,
    max_lines=2,
    suffix="…",
):
    """
    Wrap text so it fits a maximum pixel width and line count.
    Returns a list of lines.
    """
    text = str(text or "").strip()

    if not text:
        return [""]

    words = text.split()
    lines = []
    current = ""

    for word in words:
        candidate = word if not current else f"{current} {word}"

        bbox = draw.textbbox((0, 0), candidate, font=font)
        candidate_width = bbox[2] - bbox[0]

        if candidate_width <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)

            current = word

            if len(lines) >= max_lines:
                break

    if len(lines) < max_lines and current:
        lines.append(current)

    # If there is remaining text, add an ellipsis to the last line.
    consumed = " ".join(lines).split()
    if len(consumed) < len(words) and lines:
        last = lines[-1]

        while last:
            candidate = last.rstrip(" .") + suffix
            bbox = draw.textbbox((0, 0), candidate, font=font)

            if bbox[2] - bbox[0] <= max_width:
                lines[-1] = candidate
                break

            last = last[:-1]

    return lines[:max_lines]


def _draw_wrapped(
    draw,
    lines,
    xy,
    font,
    fill,
    line_gap=8,
):
    """Draw a list of wrapped lines and return the final y-position."""
    x, y = xy

    bbox = draw.textbbox((0, 0), "Ag", font=font)
    line_height = bbox[3] - bbox[1]

    for line in lines:
        draw.text((x, y), line, font=font, fill=fill)
        y += line_height + line_gap

    return y


# ============================================================
# DESIGN AGENT
# ============================================================

class DesignAgent:
    """
    Agent 5 — Branded visual builder.

    Layout:
        1. Brand header
        2. Trending-topic section
        3. Key-insight cards
        4. Trend signal
        5. Brand footer

    All company-specific information and colors come from
    ClientProfileAgent's brand context.
    """

    def run(self, trend: dict, brand: dict, caption: str) -> str:
        """
        Build and save a 1080x1080 PNG.

        Args:
            trend: Top trend dictionary from AnalystAgent.
            brand: Brand context from ClientProfileAgent.
            caption: Generated caption from ContentAgent.

        Returns:
            Absolute path to the saved PNG.
        """
        try:
            width, height = IMAGE_SIZE

            # ----------------------------------------------------
            # BRAND COLORS
            # ----------------------------------------------------

            primary = _hex_to_rgb(brand.get("primary_color", "#6C5CE7"))
            secondary = _hex_to_rgb(brand.get("secondary_color", "#F5F3FF"))
            accent = _hex_to_rgb(brand.get("accent_color", "#D946EF"))
            text = _hex_to_rgb(brand.get("text_color", "#24213D"))

            white = (255, 255, 255)
            muted = (92, 96, 115)
            soft_border = (228, 225, 240)
            soft_background = (248, 247, 252)

            # ----------------------------------------------------
            # CANVAS
            # ----------------------------------------------------

            img = Image.new("RGB", (width, height), secondary)
            draw = ImageDraw.Draw(img)

            self._draw_background(
                draw,
                width,
                height,
                secondary,
                accent,
            )

            self._draw_header(
                img,
                draw,
                brand,
                primary,
                accent,
                white,
            )

            self._draw_topic(
                draw,
                trend,
                brand,
                text,
                accent,
                white,
                soft_border,
            )

            self._draw_insights(
                draw,
                trend,
                text,
                muted,
                accent,
                white,
                soft_border,
                soft_background,
            )

            self._draw_footer(
                draw,
                brand,
                trend,
                primary,
                white,
                muted,
            )

            return self._save(img, brand)
        except Exception as e:
            print(f"Design Agent error: {e}. Returning placeholder.")
            return ""

    # ========================================================
    # BACKGROUND
    # ========================================================

    def _draw_background(
        self,
        draw,
        width,
        height,
        secondary,
        accent,
    ):
        """Create a subtle, non-distracting background."""

        # Soft vertical gradient.
        top = tuple(min(255, c + 8) for c in secondary)
        bottom = secondary

        for y in range(height):
            ratio = y / max(1, height - 1)

            color = tuple(
                int(top[i] * (1 - ratio) + bottom[i] * ratio)
                for i in range(3)
            )

            draw.line(
                [(0, y), (width, y)],
                fill=color,
            )

        # Very subtle decorative shapes.
        light_accent = tuple(
            int((accent[i] + 255) / 2)
            for i in range(3)
        )

        draw.ellipse(
            [850, -170, 1160, 140],
            fill=light_accent,
        )

        draw.ellipse(
            [-150, 900, 160, 1210],
            fill=light_accent,
        )

    # ========================================================
    # HEADER
    # ========================================================

    def _draw_header(
        self,
        img,
        draw,
        brand,
        primary,
        accent,
        white,
    ):
        width = IMAGE_SIZE[0]

        # Main header.
        draw.rectangle(
            [0, 0, width, 150],
            fill=primary,
        )

        # Accent strip.
        draw.rectangle(
            [0, 146, width, 150],
            fill=accent,
        )

        font_name = _load_font(FONT_PATH, 42)
        font_industry = _load_font(FONT_PATH_REGULAR, 22)

        company_name = str(
            brand.get("name", "SAAMI")
        ).strip() or "SAAMI"

        industry = str(
            brand.get("industry", "")
        ).strip()

        # Company name.
        draw.text(
            (58, 32),
            company_name,
            font=font_name,
            fill=white,
        )

        # Industry.
        if industry:
            draw.text(
                (60, 92),
                industry.upper(),
                font=font_industry,
                fill=(235, 232, 255),
            )

        # Small SAAMI badge.
        badge_font = _load_font(FONT_PATH, 18)

        _rounded_card(
            draw,
            [width - 185, 40, width - 55, 100],
            fill=accent,
            radius=30,
        )

        draw.text(
            (width - 156, 57),
            "SAAMI AI",
            font=badge_font,
            fill=white,
        )

        # Optional client logo.
        logo_path = brand.get("logo_path", "")

        if logo_path:
            possible_paths = [
                logo_path,
                os.path.join(
                    os.path.dirname(
                        os.path.dirname(__file__)
                    ),
                    logo_path,
                ),
            ]

            for candidate in possible_paths:
                if os.path.exists(candidate):
                    try:
                        logo = Image.open(candidate).convert("RGBA")
                        logo.thumbnail((62, 62), Image.LANCZOS)

                        # Put logo near the right side if possible.
                        logo_x = width - 255
                        logo_y = 39

                        img.paste(
                            logo,
                            (logo_x, logo_y),
                            logo,
                        )
                        break
                    except Exception:
                        pass

    # ========================================================
    # TRENDING TOPIC
    # ========================================================

    def _draw_topic(
        self,
        draw,
        trend,
        brand,
        text,
        accent,
        white,
        soft_border,
    ):
        width = IMAGE_SIZE[0]

        # Main white content card.
        card = [55, 185, width - 55, 510]

        _rounded_card(
            draw,
            card,
            fill=white,
            radius=30,
            outline=soft_border,
            width=2,
        )

        # Small label.
        label_font = _load_font(
            FONT_PATH,
            22,
        )

        draw.text(
            (90, 220),
            "🔥  TRENDING TOPIC",
            font=label_font,
            fill=accent,
        )

        # Topic.
        label = str(
            trend.get("label", "Social Media Trend")
        ).strip()

        # Remove the old middle-dot formatting from the visual.
        label = label.replace(" · ", "  •  ")

        topic_font = _load_font(
            FONT_PATH,
            54,
        )

        topic_lines = _fit_text(
            draw,
            label,
            topic_font,
            max_width=width - 190,
            max_lines=2,
        )

        _draw_wrapped(
            draw,
            topic_lines,
            (90, 270),
            topic_font,
            text,
            line_gap=8,
        )

        # Keywords.
        keywords = trend.get("keywords", [])

        if isinstance(keywords, str):
            keywords = [
                item.strip()
                for item in keywords.split(",")
                if item.strip()
            ]

        keywords = list(keywords or [])[:5]

        pill_font = _load_font(
            FONT_PATH_REGULAR,
            18,
        )

        x = 90
        y = 390

        for keyword in keywords:
            keyword = str(keyword).strip()

            if not keyword:
                continue

            display = f"#{keyword}"

            bbox = draw.textbbox(
                (0, 0),
                display,
                font=pill_font,
            )

            pill_width = (
                bbox[2] - bbox[0] + 30
            )

            # Start a new row if needed.
            if x + pill_width > width - 90:
                x = 90
                y += 48

            _rounded_card(
                draw,
                [x, y, x + pill_width, y + 38],
                fill=(248, 246, 255),
                radius=19,
                outline=soft_border,
                width=1,
            )

            draw.text(
                (x + 15, y + 9),
                display,
                font=pill_font,
                fill=accent,
            )

            x += pill_width + 10

        # Thin divider.
        draw.line(
            [(90, 470), (width - 90, 470)],
            fill=soft_border,
            width=2,
        )

        # Trend score.
        score = trend.get("total_score", 0)

        score_label_font = _load_font(
            FONT_PATH_REGULAR,
            17,
        )

        score_font = _load_font(
            FONT_PATH,
            23,
        )

        draw.text(
            (90, 480),
            "TREND SIGNAL",
            font=score_label_font,
            fill=(120, 123, 140),
        )

        draw.text(
            (235, 476),
            f"{score:,}",
            font=score_font,
            fill=accent,
        )

    # ========================================================
    # KEY INSIGHTS
    # ========================================================

    def _draw_insights(
        self,
        draw,
        trend,
        text,
        muted,
        accent,
        white,
        soft_border,
        soft_background,
    ):
        width = IMAGE_SIZE[0]

        heading_font = _load_font(
            FONT_PATH,
            28,
        )

        body_font = _load_font(
            FONT_PATH_REGULAR,
            21,
        )

        small_font = _load_font(
            FONT_PATH_REGULAR,
            17,
        )

        draw.text(
            (58, 545),
            "KEY INSIGHTS",
            font=heading_font,
            fill=text,
        )

        draw.text(
            (58, 582),
            "What high-performing content is talking about",
            font=small_font,
            fill=muted,
        )

        samples = trend.get("sample_posts", [])

        if not isinstance(samples, list):
            samples = []

        samples = [
            str(item).strip()
            for item in samples
            if str(item).strip()
        ][:3]

        # Fallback if the trend has no sample posts.
        if not samples:
            samples = [
                "This topic is gaining attention across social media.",
                "High-performing posts focus on practical and useful insights.",
                "Clear, relevant messaging can improve audience engagement.",
            ]

        card_y = 625
        card_height = 78
        gap = 12

        for index, post in enumerate(samples):
            card = [
                58,
                card_y,
                width - 58,
                card_y + card_height,
            ]

            _rounded_card(
                draw,
                card,
                fill=white,
                radius=18,
                outline=soft_border,
                width=1,
            )

            # Number badge.
            badge = [
                76,
                card_y + 19,
                112,
                card_y + 55,
            ]

            _rounded_card(
                draw,
                badge,
                fill=accent,
                radius=18,
            )

            number_font = _load_font(
                FONT_PATH,
                17,
            )

            draw.text(
                (89, card_y + 27),
                str(index + 1),
                font=number_font,
                fill=white,
            )

            lines = _fit_text(
                draw,
                post,
                body_font,
                max_width=width - 210,
                max_lines=2,
            )

            _draw_wrapped(
                draw,
                lines,
                (132, card_y + 15),
                body_font,
                text,
                line_gap=4,
            )

            card_y += card_height + gap

    # ========================================================
    # FOOTER
    # ========================================================

    def _draw_footer(
        self,
        draw,
        brand,
        trend,
        primary,
        white,
        muted,
    ):
        width, height = IMAGE_SIZE

        footer_top = height - 105

        draw.rectangle(
            [0, footer_top, width, height],
            fill=primary,
        )

        font_brand = _load_font(
            FONT_PATH,
            24,
        )

        font_info = _load_font(
            FONT_PATH_REGULAR,
            16,
        )

        company_name = str(
            brand.get("name", "")
        ).strip()

        tagline = str(
            brand.get("tagline", "")
        ).strip()

        website = str(
            brand.get("website", "")
        ).strip()

        linkedin = str(
            brand.get("linkedin_handle", "")
        ).strip()

        # Left side.
        footer_title = (
            tagline
            if tagline
            else company_name
        )

        footer_lines = _fit_text(
            draw,
            footer_title,
            font_brand,
            max_width=650,
            max_lines=1,
        )

        draw.text(
            (58, footer_top + 20),
            footer_lines[0],
            font=font_brand,
            fill=white,
        )

        contact_parts = [
            item
            for item in [website, linkedin]
            if item
        ]

        if contact_parts:
            draw.text(
                (60, footer_top + 61),
                "  |  ".join(contact_parts),
                font=font_info,
                fill=(230, 228, 250),
            )

        # Right-side signal.
        score = trend.get(
            "total_score",
            0,
        )

        signal_font = _load_font(
            FONT_PATH,
            20,
        )

        draw.text(
            (width - 250, footer_top + 29),
            f"Signal  {score:,}",
            font=signal_font,
            fill=white,
        )

    # ========================================================
    # SAVE
    # ========================================================

    def _save(
        self,
        img: Image.Image,
        brand: dict,
    ) -> str:
        os.makedirs(
            OUTPUT_DIR,
            exist_ok=True,
        )

        timestamp = datetime.now().strftime(
            "%Y%m%d_%H%M%S"
        )

        safe_name = (
            str(
                brand.get(
                    "name",
                    "saami",
                )
            )
            .strip()
            .replace(" ", "_")
            or "saami"
        )

        filename = (
            f"{safe_name}_{timestamp}.png"
        )

        path = os.path.join(
            OUTPUT_DIR,
            filename,
        )

        # High-quality PNG.
        img.save(
            path,
            "PNG",
            optimize=True,
        )

        return path