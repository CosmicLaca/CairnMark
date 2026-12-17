"""Render one assistant response into downloadable document formats."""

from __future__ import annotations

import re


class ResponseExportError(RuntimeError):
    """Raised when a requested response format cannot be generated."""


class ResponseExportService:
    """Render plain markdown/text response content as TXT, MD, PDF, or RTF."""

    FORMATS = {
        "txt": ("response.txt", "text/plain; charset=utf-8"),
        "md": ("response.md", "text/markdown; charset=utf-8"),
        "pdf": ("response.pdf", "application/pdf"),
        "rtf": ("response.rtf", "application/rtf"),
    }

    def render(self, format_name, content):
        """Return filename, MIME type, and bytes for one response export."""
        fmt = str(format_name or "").strip().lower()
        if fmt not in self.FORMATS:
            raise ValueError("Unsupported export format.")
        text = str(content or "").replace("\r\n", "\n").replace("\r", "\n")
        renderer = getattr(self, f"_{fmt}")
        payload = renderer(text)
        if isinstance(payload, str):
            payload = payload.encode("utf-8")
        filename, mime_type = self.FORMATS[fmt]
        return filename, mime_type, payload

    @staticmethod
    def _strip_inline_markdown(value):
        text = str(value or "")
        text = re.sub(r"`([^`]+)`", r"\1", text)
        text = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", r"\1", text)
        text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", text)
        text = re.sub(r"<https?://[^>]+>", lambda m: m.group(0)[1:-1], text)
        text = re.sub(r"<[^>\n]+>", "", text)
        text = re.sub(r"(\*\*|__)(.+?)\1", r"\2", text)
        text = re.sub(r"(\*|_)(.+?)\1", r"\2", text)
        text = re.sub(r"~~(.+?)~~", r"\1", text)
        text = re.sub(r"^>\s?", "", text, flags=re.MULTILINE)
        text = re.sub(r"\s+", " ", text).strip()
        return text

    @classmethod
    def _plain_text(cls, text):
        lines = []
        in_code = False
        for raw in str(text or "").split("\n"):
            line = raw.rstrip()
            if line.strip().startswith("```"):
                in_code = not in_code
                if not in_code:
                    lines.append("")
                continue
            if in_code:
                lines.append(line)
                continue
            if not line.strip():
                lines.append("")
                continue
            heading = re.match(r"^(#{1,6})\s+(.*)$", line)
            if heading:
                lines.append(cls._strip_inline_markdown(heading.group(2)))
                continue
            bullet = re.match(r"^\s*[-*+]\s+(.*)$", line)
            if bullet:
                lines.append("- " + cls._strip_inline_markdown(bullet.group(1)))
                continue
            number = re.match(r"^\s*(\d+)[.)]\s+(.*)$", line)
            if number:
                lines.append(f"{number.group(1)}. {cls._strip_inline_markdown(number.group(2))}")
                continue
            quote = re.match(r"^\s*>\s?(.*)$", line)
            if quote:
                lines.append(cls._strip_inline_markdown(quote.group(1)))
                continue
            lines.append(cls._strip_inline_markdown(line))
        out = []
        blank = False
        for line in lines:
            if not line.strip():
                if not blank:
                    out.append("")
                blank = True
            else:
                out.append(line)
                blank = False
        return "\n".join(out).strip() + ("\n" if out else "")

    @staticmethod
    def _txt(text):
        return ResponseExportService._plain_text(text)

    @staticmethod
    def _md(text):
        return text

    @staticmethod
    def _rtf(text):
        def esc(value):
            result = []
            for ch in str(value or ""):
                if ch == "\\":
                    result.append(r"\\")
                elif ch == "{":
                    result.append(r"\{")
                elif ch == "}":
                    result.append(r"\}")
                elif ch == "\n":
                    result.append(r"\line ")
                else:
                    code = ord(ch)
                    if code <= 127:
                        result.append(ch)
                    elif code <= 0xFFFF:
                        signed = code if code < 32768 else code - 65536
                        result.append(r"\u" + str(signed) + "?")
                    else:
                        result.append("?")
            return "".join(result)

        source = str(text or "").replace("\r\n", "\n").replace("\r", "\n")
        lines = source.split("\n")
        blocks = []
        in_code = False
        code_lines = []
        i = 0
        while i < len(lines):
            line = lines[i]
            if line.strip().startswith("```"):
                if in_code:
                    for cl in code_lines:
                        blocks.append(r"{\f1\fs20 " + esc(cl) + r"\par}")
                    blocks.append(r"\par")
                    code_lines = []
                    in_code = False
                else:
                    in_code = True
                i += 1
                continue
            if in_code:
                code_lines.append(line)
                i += 1
                continue
            if not line.strip():
                blocks.append(r"\par")
                i += 1
                continue
            heading = re.match(r"^(#{1,6})\s+(.*)$", line)
            if heading:
                level = len(heading.group(1))
                size = {1: 32, 2: 28, 3: 26, 4: 24, 5: 22, 6: 22}.get(level, 22)
                value = ResponseExportService._strip_inline_markdown(heading.group(2))
                blocks.append(r"{\b\fs" + str(size) + " " + esc(value) + r"\par}")
                i += 1
                continue
            bullet = re.match(r"^\s*[-*+]\s+(.*)$", line)
            if bullet:
                value = ResponseExportService._strip_inline_markdown(bullet.group(1))
                blocks.append(r"{\pard\fi-360\li720\f0\fs22 \bullet\tab " + esc(value) + r"\par}")
                i += 1
                continue
            number = re.match(r"^\s*(\d+)[.)]\s+(.*)$", line)
            if number:
                value = ResponseExportService._strip_inline_markdown(number.group(2))
                blocks.append(r"{\pard\fi-360\li720\f0\fs22 " + esc(number.group(1) + ".") + r"\tab " + esc(value) + r"\par}")
                i += 1
                continue
            if re.match(r"^\s*([-*_])\1{2,}\s*$", line):
                blocks.append(r"{\pard\brdrb\brdrs\brdrw10\brsp20 {\fs4\~}\par}")
                i += 1
                continue

            quote = re.match(r"^\s*>\s?(.*)$", line)
            if quote:
                value = ResponseExportService._strip_inline_markdown(quote.group(1))
                blocks.append(r"{\pard\li720\f0\fs22\i " + esc(value) + r"\i0\par}")
                i += 1
                continue
            para = [line.strip()]
            j = i + 1
            while j < len(lines):
                nxt = lines[j]
                if (
                    not nxt.strip()
                    or nxt.strip().startswith("```")
                    or re.match(r"^(#{1,6})\s+", nxt)
                    or re.match(r"^\s*[-*+]\s+", nxt)
                    or re.match(r"^\s*\d+[.)]\s+", nxt)
                    or re.match(r"^\s*>\s?", nxt)
                ):
                    break
                para.append(nxt.strip())
                j += 1
            value = ResponseExportService._strip_inline_markdown(" ".join(para))
            blocks.append(r"{\pard\f0\fs22 " + esc(value) + r"\par}")
            i = j

        if in_code:
            for cl in code_lines:
                blocks.append(r"{\f1\fs20 " + esc(cl) + r"\par}")

        body = "\n".join(blocks)
        return (
            r"{\rtf1\ansi\deff0"
            r"{\fonttbl{\f0\fswiss Helvetica;}{\f1\fmodern Consolas;}}"
            r"\viewkind4\uc1\pard\f0\fs22 "
            + body
            + "}"
        )

    @staticmethod
    def _pdf(text):
        try:
            from fpdf import FPDF
        except Exception as error:
            raise ResponseExportError(
                "PDF export requires the fpdf2 package. Install requirements.txt."
            ) from error

        pdf = FPDF(orientation="P", unit="mm", format="A4")
        pdf.set_auto_page_break(auto=True, margin=15)
        pdf.set_margins(15, 15, 15)
        pdf.add_page()

        font_name = "Helvetica"
        unicode_font = False
        for candidate, path in (
            ("DejaVu", r"C:\Windows\Fonts\DejaVuSans.ttf"),
            ("DejaVu", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
            ("Arial", r"C:\Windows\Fonts\arial.ttf"),
            ("ArialUnicode", r"C:\Windows\Fonts\ARIALUNI.TTF"),
        ):
            try:
                if path and __import__("os").path.exists(path):
                    pdf.add_font(candidate, "", path, uni=True)
                    font_name = candidate
                    unicode_font = True
                    break
            except Exception:
                continue

        def out(value):
            value = str(value or "")
            if unicode_font:
                return value
            return value.encode("latin-1", "replace").decode("latin-1")

        def set_font(size=10, style=""):
            try:
                pdf.set_font(font_name, style=style, size=size)
            except Exception:
                pdf.set_font(font_name, style="", size=size)

        def write_block(value, size=10, style="", indent=0, line_height=5.4, bullet="", gap_after=1.2):
            text_value = out(value)
            left = pdf.l_margin + indent
            pdf.set_x(left)
            set_font(size=size, style=style)
            if bullet:
                bullet_width = 6
                pdf.cell(bullet_width, line_height, out(bullet), new_x="END", new_y="LAST")
                pdf.set_x(left + bullet_width)
                pdf.multi_cell(w=pdf.w - pdf.r_margin - (left + bullet_width), h=line_height, text=text_value)
            else:
                pdf.multi_cell(w=pdf.w - pdf.r_margin - left, h=line_height, text=text_value)
            if gap_after:
                pdf.ln(gap_after)

        source = str(text or "").replace("\r\n", "\n").replace("\r", "\n")
        lines = source.split("\n")
        in_code = False
        code_lines = []
        i = 0
        while i < len(lines):
            line = lines[i]
            if line.strip().startswith("```"):
                if in_code:
                    code_text = "\n".join(code_lines).rstrip()
                    if code_text.strip():
                        pdf.set_fill_color(245, 245, 245)
                        set_font(size=9)
                        pdf.set_x(pdf.l_margin)
                        pdf.multi_cell(w=0, h=4.8, text=out(code_text), fill=True)
                        pdf.ln(2)
                    code_lines = []
                    in_code = False
                else:
                    in_code = True
                    code_lines = []
                i += 1
                continue
            if in_code:
                code_lines.append(line)
                i += 1
                continue

            if not line.strip():
                pdf.ln(2)
                i += 1
                continue

            heading = re.match(r"^(#{1,6})\s+(.*)$", line)
            if heading:
                level = len(heading.group(1))
                size = {1: 17, 2: 15, 3: 13, 4: 12, 5: 11, 6: 11}.get(level, 11)
                write_block(
                    ResponseExportService._strip_inline_markdown(heading.group(2)),
                    size=size,
                    style="B",
                    gap_after=1.8,
                )
                i += 1
                continue

            bullet = re.match(r"^\s*[-*+]\s+(.*)$", line)
            if bullet:
                write_block(
                    ResponseExportService._strip_inline_markdown(bullet.group(1)),
                    size=10,
                    indent=4,
                    bullet="-",
                    line_height=5.2,
                    gap_after=0.8,
                )
                i += 1
                continue

            number = re.match(r"^\s*(\d+)[.)]\s+(.*)$", line)
            if number:
                write_block(
                    ResponseExportService._strip_inline_markdown(number.group(2)),
                    size=10,
                    indent=4,
                    bullet=f"{number.group(1)}.",
                    line_height=5.2,
                    gap_after=0.8,
                )
                i += 1
                continue

            if re.match(r"^\s*([-*_])\1{2,}\s*$", line):
                y = pdf.get_y() + 1
                pdf.set_draw_color(160, 160, 160)
                pdf.set_line_width(0.3)
                pdf.line(pdf.l_margin, y, pdf.w - pdf.r_margin, y)
                pdf.set_draw_color(0, 0, 0)
                pdf.ln(4)
                i += 1
                continue

            quote = re.match(r"^\s*>\s?(.*)$", line)
            if quote:
                pdf.set_draw_color(180, 180, 180)
                x = pdf.l_margin + 4
                y1 = pdf.get_y()
                write_block(
                    ResponseExportService._strip_inline_markdown(quote.group(1)),
                    size=10,
                    style="I",
                    indent=8,
                    line_height=5.2,
                    gap_after=1.0,
                )
                y2 = pdf.get_y() - 0.5
                if y2 > y1:
                    pdf.line(x, y1 + 0.5, x, y2)
                pdf.set_draw_color(0, 0, 0)
                i += 1
                continue

            para = [line.strip()]
            j = i + 1
            while j < len(lines):
                nxt = lines[j]
                if (
                    not nxt.strip()
                    or nxt.strip().startswith("```")
                    or re.match(r"^(#{1,6})\s+", nxt)
                    or re.match(r"^\s*[-*+]\s+", nxt)
                    or re.match(r"^\s*\d+[.)]\s+", nxt)
                    or re.match(r"^\s*>\s?", nxt)
                ):
                    break
                para.append(nxt.strip())
                j += 1
            write_block(
                ResponseExportService._strip_inline_markdown(" ".join(para)),
                size=10,
                line_height=5.4,
                gap_after=1.2,
            )
            i = j

        if in_code and code_lines:
            code_text = "\n".join(code_lines).rstrip()
            if code_text.strip():
                pdf.set_fill_color(245, 245, 245)
                set_font(size=9)
                pdf.set_x(pdf.l_margin)
                pdf.multi_cell(w=0, h=4.8, text=out(code_text), fill=True)

        return bytes(pdf.output())


RESPONSE_EXPORTS = ResponseExportService()
