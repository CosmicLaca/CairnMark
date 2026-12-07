"""Render validated tabular data into downloadable document formats."""

import os


class TableExportError(RuntimeError):
    """Raised when a requested table format cannot be generated."""


class TableExportService:
    """Normalize table input and render Markdown, XLS, RTF, or PDF bytes."""

    FORMATS = {
        "md": ("table.md", "text/markdown; charset=utf-8"),
        "xls": ("table.xls", "application/vnd.ms-excel"),
        "docx": ("table.rtf", "application/rtf"),
        "pdf": ("table.pdf", "application/pdf"),
    }

    def render(self, format_name, headers, rows, aligns=None):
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

        renderer = getattr(self, f"_{format_name}")
        content = renderer(
            normalized_headers,
            normalized_rows,
            normalized_aligns,
        )
        if isinstance(content, str):
            content = content.encode("utf-8")
        filename, mime_type = self.FORMATS[format_name]
        return filename, mime_type, content

    @staticmethod
    def _md(headers, rows, aligns):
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
    def _xls(headers, rows, _aligns):
        def escape(value):
            return (
                str(value or "")
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace('"', "&quot;")
                .replace("'", "&apos;")
            )

        def row_xml(cells, style=None):
            style_attribute = f' ss:StyleID="{style}"' if style else ""
            content = "".join(
                f'<Cell{style_attribute}><Data ss:Type="String">'
                f"{escape(cell)}</Data></Cell>"
                for cell in cells
            )
            return f"<Row>{content}</Row>"

        lines = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<?mso-application progid="Excel.Sheet"?>',
            '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"',
            ' xmlns:o="urn:schemas-microsoft-com:office:office"',
            ' xmlns:x="urn:schemas-microsoft-com:office:excel"',
            ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
            '<Styles><Style ss:ID="Header"><Font ss:Bold="1"/></Style></Styles>',
            '<Worksheet ss:Name="Table"><Table>',
            row_xml(headers, "Header"),
        ]
        lines.extend(row_xml(row) for row in rows)
        lines.extend(["</Table></Worksheet></Workbook>"])
        return "\n".join(lines)

    @staticmethod
    def _docx(headers, rows, aligns):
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
        total_width = 11906 - 2880
        cell_rights = [
            int(total_width / column_count) * (index + 1)
            for index in range(column_count)
        ]
        cell_rights[-1] = total_width
        alignment_commands = [
            {"right": r"\qr", "center": r"\qc"}.get(align, r"\ql")
            for align in aligns
        ]
        color_table = (
            r"{\colortbl;"
            r"\red232\green240\blue248;"
            r"\red34\green52\blue68;"
            r"\red252\green253\blue255;"
            r"\red180\green195\blue210;}"
        )

        def render_row(cells, header=False, alternate=False):
            definitions = [r"\trowd\trgaph120\trleft0"]
            border = (
                r"\clbrdrt\brdrs\brdrw10\brdrcf4"
                r"\clbrdrl\brdrs\brdrw10\brdrcf4"
                r"\clbrdrb\brdrs\brdrw10\brdrcf4"
                r"\clbrdrr\brdrs\brdrw10\brdrcf4"
            )
            for right in cell_rights:
                fill = r"\clcbpat1" if header else (r"\clcbpat3" if alternate else "")
                definitions.append(f"{border}{fill}\\cellx{right}")
            content = ["".join(definitions)]
            for index, cell in enumerate(cells):
                alignment = alignment_commands[index]
                properties = r"\fs20\b\cf2" if header else r"\fs20\cf0"
                content.append(
                    r"\intbl" + alignment + properties + " " + escape(cell) + r"\cell"
                )
            content.append(r"\row")
            return "".join(content)

        body = [render_row(headers, header=True)]
        body.extend(
            render_row(row, alternate=index % 2 == 1)
            for index, row in enumerate(rows)
        )
        return (
            r"{\rtf1\ansi\deff0"
            r"\paperw11906\paperh16838"
            r"\margl1440\margr1440\margt1440\margb1440"
            r"{\fonttbl{\f0 Helvetica;}}"
            + color_table
            + "\n"
            + r"\f0\fs20"
            + "\n"
            + "\n".join(body)
            + "\n}"
        )

    @staticmethod
    def _pdf(headers, rows, aligns):
        try:
            from fpdf import FPDF
            from fpdf.fonts import FontFace
        except Exception as error:
            raise TableExportError(
                "PDF export requires the fpdf2 package. Install requirements.txt."
            ) from error

        pdf = FPDF(orientation="P", unit="mm", format="A4")
        pdf.set_auto_page_break(auto=True, margin=15)
        pdf.set_margins(15, 15, 15)
        pdf.add_page()
        font_name, unicode_font = TableExportService._pdf_font(pdf)

        def cell_text(value):
            text = str(value or "").replace("\r\n", "\n").replace("\r", "\n")
            if unicode_font:
                return text
            return text.encode("latin-1", "replace").decode("latin-1")

        alignment_map = {"left": "LEFT", "center": "CENTER", "right": "RIGHT"}
        column_aligns = [alignment_map.get(value, "LEFT") for value in aligns]
        pdf.set_font(font_name, size=10)
        try:
            heading_style = FontFace(
                emphasis="BOLD",
                fill_color=(232, 240, 248),
                color=(34, 52, 68),
            )
            with pdf.table(
                borders_layout="SINGLE_TOP_LINE",
                cell_fill_color=(252, 253, 255),
                cell_fill_mode="ROWS",
                col_widths=[1] * len(headers),
                headings_style=heading_style,
                line_height=6,
                padding=2,
                text_align=column_aligns,
                repeat_headings=1,
            ) as table:
                header_row = table.row()
                for index, header in enumerate(headers):
                    header_row.cell(cell_text(header), align=column_aligns[index])
                for row in rows:
                    body_row = table.row()
                    for index, value in enumerate(row):
                        body_row.cell(cell_text(value), align=column_aligns[index])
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
