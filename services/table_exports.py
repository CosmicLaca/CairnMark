"""Render validated tabular data into downloadable document formats."""

import os


class TableExportError(RuntimeError):
    """Raised when a requested table format cannot be generated."""


class TableExportService:
    """Normalize table input and render Markdown, XLS, RTF, or PDF bytes."""

    FANCY_TONES = {
        "header": (36, 69, 111),
        "task": (238, 241, 239),
        "excellent": (199, 223, 181),
        "good": (222, 236, 212),
        "mid": (255, 240, 193),
        "poor": (245, 197, 165),
        "empty": (236, 239, 237),
        "summary": (219, 228, 244),
        "winner": (247, 214, 106),
    }

    FORMATS = {
        "md": ("table.md", "text/markdown; charset=utf-8"),
        "xls": ("table.xls", "application/vnd.ms-excel"),
        "docx": ("table.rtf", "application/rtf"),
        "pdf": ("table.pdf", "application/pdf"),
    }

    def render(self, format_name, headers, rows, aligns=None, style=None):
        """Validate table values and return filename, MIME type, and bytes."""
        format_name = str(format_name or "").strip().lower()
        if format_name not in self.FORMATS:
            raise ValueError("Unsupported export format.")
        if not isinstance(headers, list) or not headers:
            raise ValueError("Table headers are required.")
        if not isinstance(rows, list):
            raise ValueError("Table rows are required.")

        normalized_headers = [str(value or "") for value in headers]
        normalized_rows = [
            [
                str(row[index] if index < len(row) else "")
                for index in range(len(normalized_headers))
            ]
            if isinstance(row, list)
            else ["" for _header in normalized_headers]
            for row in rows
        ]
        normalized_aligns = [
            str(value or "left").lower()
            for value in (aligns if isinstance(aligns, list) else [])[
                : len(normalized_headers)
            ]
        ]
        normalized_aligns.extend(
            "left"
            for _index in range(len(normalized_headers) - len(normalized_aligns))
        )
        normalized_style = self._normalize_style(
            style,
            len(normalized_headers),
            len(normalized_rows),
        )

        renderer = getattr(self, f"_{format_name}")
        content = renderer(
            normalized_headers,
            normalized_rows,
            normalized_aligns,
            normalized_style,
        )
        if isinstance(content, str):
            content = content.encode("utf-8")
        filename, mime_type = self.FORMATS[format_name]
        return filename, mime_type, content

    @classmethod
    def _normalize_style(cls, style, column_count, row_count):
        if not isinstance(style, dict) or style.get("variant") != "fancy":
            return None
        allowed = set(cls.FANCY_TONES)
        header_tones = style.get("header_tones")
        row_tones = style.get("row_tones")
        if not isinstance(header_tones, list):
            header_tones = []
        if not isinstance(row_tones, list):
            row_tones = []
        return {
            "variant": "fancy",
            "header_tones": [
                tone if tone in allowed else "header"
                for tone in header_tones[:column_count]
            ] + ["header"] * max(0, column_count - len(header_tones)),
            "row_tones": [
                [
                    tone if tone in allowed else ""
                    for tone in (row if isinstance(row, list) else [])[:column_count]
                ] + [""] * max(
                    0,
                    column_count - len(row if isinstance(row, list) else []),
                )
                for row in row_tones[:row_count]
            ] + [
                [""] * column_count
                for _index in range(max(0, row_count - len(row_tones)))
            ],
        }

    @staticmethod
    def _md(headers, rows, aligns, _style):
        def escape(value):
            return str(value or "").replace("|", "\\|").replace("\n", " ")

        def marker(align):
            if align == "right":
                return "---:"
            if align == "center":
                return ":---:"
            return "---"

        lines = [
            "| " + " | ".join(escape(value) for value in headers) + " |",
            "| " + " | ".join(marker(value) for value in aligns) + " |",
        ]
        lines.extend(
            "| " + " | ".join(escape(value) for value in row) + " |"
            for row in rows
        )
        return "\n".join(lines)

    @staticmethod
    def _xls(headers, rows, _aligns, style):
        def escape(value):
            return (
                str(value or "")
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace('"', "&quot;")
                .replace("'", "&apos;")
            )

        def row_xml(cells, row_style=None, tones=None):
            content = ""
            for index, cell in enumerate(cells):
                cell_style = row_style
                if tones and index < len(tones) and tones[index]:
                    cell_style = "Fancy" + tones[index].title()
                style_attribute = (
                    f' ss:StyleID="{cell_style}"' if cell_style else ""
                )
                content += (
                    f'<Cell{style_attribute}><Data ss:Type="String">'
                    f"{escape(cell)}</Data></Cell>"
                )
            return f"<Row>{content}</Row>"

        fancy_styles = ""
        for tone, color in TableExportService.FANCY_TONES.items():
            red, green, blue = color
            text_color = "#FFFFFF" if tone == "header" else "#17232A"
            weight = ' ss:Bold="1"' if tone in {
                "header",
                "summary",
                "winner",
            } else ""
            font = f'<Font{weight} ss:Color="{text_color}"/>'
            fancy_styles += (
                f'<Style ss:ID="Fancy{tone.title()}">{font}'
                f'<Interior ss:Color="#{red:02X}{green:02X}{blue:02X}" '
                'ss:Pattern="Solid"/></Style>'
            )

        lines = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<?mso-application progid="Excel.Sheet"?>',
            '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"',
            ' xmlns:o="urn:schemas-microsoft-com:office:office"',
            ' xmlns:x="urn:schemas-microsoft-com:office:excel"',
            ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
            '<Styles><Style ss:ID="Header"><Font ss:Bold="1"/></Style>'
            + fancy_styles + '</Styles>',
            '<Worksheet ss:Name="Table"><Table>',
            row_xml(
                headers,
                "Header",
                style.get("header_tones") if style else None,
            ),
        ]
        lines.extend(
            row_xml(
                row,
                tones=(style.get("row_tones", [])[index] if style else None),
            )
            for index, row in enumerate(rows)
        )
        lines.extend(["</Table></Worksheet></Workbook>"])
        return "\n".join(lines)

    @staticmethod
    def _docx(headers, rows, aligns, style):
        def escape(value):
            output = []
            for character in str(value or ""):
                code = ord(character)
                if character in "\\{}":
                    output.append("\\" + character)
                elif character == "\n":
                    output.append(r"\line ")
                elif code < 128:
                    output.append(character)
                else:
                    output.append(f"\\u{code - 65536 if code > 32767 else code}?")
            return "".join(output)

        column_count = max(len(headers), 1)
        landscape = style is not None
        page_width = 16838 if landscape else 11906
        page_height = 11906 if landscape else 16838
        margin = 720 if landscape else 1440
        total_width = page_width - (margin * 2)
        column_weights = (
            [4 / 3] + [1] * (column_count - 1)
            if style else [1] * column_count
        )
        weight_total = sum(column_weights)
        running_weight = 0
        cell_rights = []
        for weight in column_weights:
            running_weight += weight
            cell_rights.append(int(total_width * running_weight / weight_total))
        cell_rights[-1] = total_width
        alignment_commands = [
            {"right": r"\qr", "center": r"\qc"}.get(align, r"\ql")
            for align in aligns
        ]
        tone_color_indexes = {
            tone: index + 6
            for index, tone in enumerate(TableExportService.FANCY_TONES)
        }
        fancy_colors = "".join(
            f"\\red{red}\\green{green}\\blue{blue};"
            for red, green, blue in TableExportService.FANCY_TONES.values()
        )
        border_red, border_green, border_blue = (
            (91, 111, 107) if style else (180, 195, 210)
        )
        color_table = (
            r"{\colortbl;"
            r"\red232\green240\blue248;"
            r"\red34\green52\blue68;"
            r"\red252\green253\blue255;"
            f"\\red{border_red}\\green{border_green}\\blue{border_blue};"
            r"\red255\green255\blue255;"
            + fancy_colors
            + "}"
        )

        def fancy_cell_content(value, tone, header):
            lines = str(value or "").splitlines() or [""]
            if header:
                return r"\fs18\b\cf5 " + escape("\n".join(lines)) + r"\b0"
            if tone == "task":
                content = r"\fs16\b\cf0 " + escape(lines[0]) + r"\b0"
                if len(lines) > 1:
                    content += r"\line \fs13\cf2 " + escape(" ".join(lines[1:]))
                return content
            if tone in {"excellent", "good", "mid", "poor", "empty"}:
                content = r"\fs22\b\cf0 " + escape(lines[0]) + r"\b0"
                if len(lines) > 1:
                    content += r"\line \fs15 " + escape(lines[1])
                if len(lines) > 2:
                    content += r"\line \fs12\cf2 " + escape(" · ".join(lines[2:]))
                return content
            if tone in {"summary", "winner"}:
                content = r"\fs19\b\cf0 " + escape(lines[0]) + r"\b0"
                if len(lines) > 1:
                    content += r"\line \fs12\b " + escape(" · ".join(lines[1:])) + r"\b0"
                return content
            return r"\fs16\cf0 " + escape("\n".join(lines))

        def render_row(cells, header=False, alternate=False, tones=None):
            definitions = [
                r"\trowd\trgaph90\trleft0"
                r"\trpaddl80\trpaddr80\trpaddfl3\trpaddfr3"
            ]
            if header:
                definitions.append(r"\trhdr")
            border = (
                r"\clbrdrt\brdrs\brdrw8\brdrcf4"
                r"\clbrdrl\brdrs\brdrw8\brdrcf4"
                r"\clbrdrb\brdrs\brdrw8\brdrcf4"
                r"\clbrdrr\brdrs\brdrw8\brdrcf4"
            )
            for index, right in enumerate(cell_rights):
                tone = tones[index] if tones and index < len(tones) else ""
                fill_index = tone_color_indexes.get(tone)
                fill = (
                    f"\\clcbpat{fill_index}"
                    if fill_index
                    else (r"\clcbpat1" if header else (
                        r"\clcbpat3" if alternate else ""
                    ))
                )
                definitions.append(f"{border}\\clvertalc{fill}\\cellx{right}")
            content = ["".join(definitions)]
            for index, cell in enumerate(cells):
                alignment = alignment_commands[index]
                tone = tones[index] if tones and index < len(tones) else ""
                if style:
                    cell_content = fancy_cell_content(cell, tone, header)
                    properties = ""
                elif header:
                    properties = r"\fs20\b\cf2"
                    cell_content = escape(cell)
                else:
                    properties = r"\fs20\cf0"
                    cell_content = escape(cell)
                content.append(
                    r"\intbl" + alignment + properties + " " + cell_content + r"\cell"
                )
            content.append(r"\row")
            return "".join(content)

        body = [render_row(
            headers,
            header=True,
            tones=style.get("header_tones") if style else None,
        )]
        body.extend(
            render_row(
                row,
                alternate=index % 2 == 1,
                tones=(style.get("row_tones", [])[index] if style else None),
            )
            for index, row in enumerate(rows)
        )
        return (
            r"{\rtf1\ansi\deff0\viewkind4\uc1"
            + (r"\landscape" if landscape else "")
            + f"\\paperw{page_width}\\paperh{page_height}"
            + f"\\margl{margin}\\margr{margin}\\margt{margin}\\margb{margin}"
            + (
                r"{\fonttbl{\f0 Segoe UI;}{\f1 Arial;}}"
                if style else r"{\fonttbl{\f0 Helvetica;}}"
            )
            + color_table
            + "\n"
            + (r"\f0\fs16" if style else r"\f0\fs20")
            + "\n"
            + "\n".join(body)
            + "\n}"
        )

    @staticmethod
    def _pdf(headers, rows, aligns, style):
        try:
            from fpdf import FPDF
            from fpdf.fonts import FontFace
        except Exception as error:
            raise TableExportError(
                "PDF export requires the fpdf2 package. Install requirements.txt."
            ) from error

        pdf = FPDF(
            orientation="L" if style else "P",
            unit="mm",
            format="A4",
        )
        page_margin = 10 if style else 15
        pdf.set_auto_page_break(auto=True, margin=page_margin)
        pdf.set_margins(page_margin, page_margin, page_margin)
        pdf.add_page()
        font_name, unicode_font = TableExportService._pdf_font(pdf)

        def cell_text(value):
            text = str(value or "").replace("\r\n", "\n").replace("\r", "\n")
            if unicode_font:
                return text
            return text.encode("latin-1", "replace").decode("latin-1")

        alignment_map = {"left": "LEFT", "center": "CENTER", "right": "RIGHT"}
        column_aligns = [alignment_map.get(value, "LEFT") for value in aligns]
        pdf.set_font(font_name, size=8 if style else 10)
        if style:
            pdf.set_draw_color(91, 111, 107)
            pdf.set_line_width(0.2)
        try:
            header_fill = TableExportService.FANCY_TONES["header"] if style else (
                232,
                240,
                248,
            )
            heading_style = FontFace(
                emphasis="BOLD",
                size_pt=9 if style else 10,
                fill_color=header_fill,
                color=(255, 255, 255) if style else (34, 52, 68),
            )
            with pdf.table(
                borders_layout="ALL" if style else "SINGLE_TOP_LINE",
                cell_fill_color=(248, 250, 247) if style else (252, 253, 255),
                cell_fill_mode="ROWS",
                col_widths=(
                    [4 / 3] + [1] * (len(headers) - 1)
                    if style else [1] * len(headers)
                ),
                headings_style=heading_style,
                line_height=4.5 if style else 6,
                padding=1.6 if style else 2,
                text_align=column_aligns,
                repeat_headings=1,
            ) as table:
                header_row = table.row()
                for index, header in enumerate(headers):
                    header_row.cell(cell_text(header), align=column_aligns[index])
                for row_index, row in enumerate(rows):
                    body_row = table.row()
                    for index, value in enumerate(row):
                        tone = ""
                        if style:
                            tone = style["row_tones"][row_index][index]
                        fill_color = TableExportService.FANCY_TONES.get(tone)
                        cell_style = None
                        if fill_color:
                            cell_style = FontFace(
                                emphasis=(
                                    "BOLD"
                                    if tone in {"task", "winner", "summary"}
                                    else None
                                ),
                                size_pt=(
                                    8.5 if tone in {"task", "winner", "summary"}
                                    else 8
                                ),
                                fill_color=fill_color,
                                color=(23, 35, 42),
                            )
                        body_row.cell(
                            cell_text(value),
                            align=column_aligns[index],
                            style=cell_style,
                        )
        except Exception:
            TableExportService._legacy_pdf_table(
                pdf,
                font_name,
                headers,
                rows,
                aligns,
                cell_text,
            )
        return bytes(pdf.output())

    @staticmethod
    def _pdf_font(pdf):
        candidates = (
            (r"C:\Windows\Fonts\arial.ttf", r"C:\Windows\Fonts\arialbd.ttf"),
            (r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\segoeuib.ttf"),
            (
                "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            ),
        )
        for regular, bold in candidates:
            try:
                if not os.path.exists(regular):
                    continue
                pdf.add_font("TableFont", "", regular)
                pdf.add_font("TableFont", "B", bold if os.path.exists(bold) else regular)
                return "TableFont", True
            except Exception:
                continue
        return "Helvetica", False

    @staticmethod
    def _legacy_pdf_table(pdf, font_name, headers, rows, aligns, cell_text):
        column_count = max(len(headers), 1)
        column_width = pdf.epw / column_count
        line_height = 6

        def alignment(index):
            return {"left": "L", "center": "C", "right": "R"}.get(
                aligns[index] if index < len(aligns) else "left",
                "L",
            )

        def render_headers():
            pdf.set_font(font_name, "B", 9)
            for index, header in enumerate(headers):
                pdf.cell(
                    column_width,
                    line_height,
                    cell_text(header),
                    border=1,
                    align=alignment(index),
                )
            pdf.ln(line_height)
            pdf.set_font(font_name, size=9)

        render_headers()
        for row in rows:
            y_position = pdf.get_y()
            maximum_lines = max(
                len(
                    pdf.multi_cell(
                        column_width,
                        line_height,
                        cell_text(value),
                        border=0,
                        align="L",
                        split_only=True,
                    )
                )
                for value in row
            )
            row_height = max(1, maximum_lines) * line_height
            if y_position + row_height > pdf.page_break_trigger:
                pdf.add_page()
                render_headers()
                y_position = pdf.get_y()
            for index, value in enumerate(row):
                pdf.set_xy(pdf.l_margin + index * column_width, y_position)
                pdf.multi_cell(
                    column_width,
                    line_height,
                    cell_text(value),
                    border=1,
                    align=alignment(index),
                    max_line_height=line_height,
                )
            pdf.set_y(y_position + row_height)


TABLE_EXPORTS = TableExportService()
