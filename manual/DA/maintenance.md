# Vedligeholdelse

---

| <a href="maintenance.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/maintenance.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/maintenance.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/maintenance.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/maintenance.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/maintenance.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/maintenance.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/maintenance.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/maintenance.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:-------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                    <ins>**ENG**</ins>                                                     | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Siden **Maintenance** undersøger og korrigerer lokale data: modelprofiler, benchmark-JSON-filer og gemte eller eksporterede chat-samtaler. Den tjener fejlfinding.

---

## Indholdsfortegnelse

1. [Oversigt](#1-overview)
2. [Systemoplysninger](#2-system-info)
3. [Modeldata](#3-model-data)
4. [Benchmarks](#4-benchmarks)
5. [JSON-værdieditor](#5-json-value-editor)
6. [Samtaler](#6-conversations)
7. [Bemærkninger og sikkerhed](#7-notes-and-safety)

**Hurtig opslag**

| Emne | Afsnit |
| --- | --- |
| OS/CPU/RAM/GPU/VRAM-felt | [2](#2-system-info) |
| Detaljer for preset/profil og opdatering | [3.2](#32-preset-actions) |
| LoRA-badge og LoRA-opsætning | [3.3](#33-lora) |
| Rækker med mislykkede/inkompatible presets | [3.4](#34-failed-presets) |
| Venskabeligt preset-navn (i stedet for hash) | [3.5](#35-friendly-preset-name) |
| Slet / fjern svar / fjern point | [4.2](#42-file-actions) |
| Redigér kun JSON-værdier | [5](#5-json-value-editor) |
| Gemte chats (database) | [6.1](#61-saved) |
| Eksporterede chat-JSON-filer | [6.2](#62-exported) |

---

## 1. Oversigt

<br><a id="1-overview"></a>

Valgboksen **Features** skifter mellem tre visninger. Siden åbner på **Model data**.

| Område | Formål |
| --- | --- |
| **Model data** | Viser opdagede llama.cpp-modelfamilier og deres gemte preset/profildata. Presets kan opdateres eller slettes. |
| **Benchmarks** | Viser benchmark-JSON-filer efter status for fremgang. Vedligeholdelse på filniveau: slet, nulstil svar eller point, redigér JSON-værdier. |
| **Conversations** | Viser gemte og eksporterede chat-samtaler og redigerer deres JSON-indhold. |

---

## 2. Systemoplysninger

<br><a id="2-system-info"></a>

Feltet **System** øverst viser et statisk snapshot af den lokale maskine:

`OS | CPU | RAM | GPU | VRAM`

Værdierne kan ikke redigeres. Feltet dokumenterer kørerummet som grundlag for sammenligning af model- og profiladfærd.

---

## 3. Modeldata

<br><a id="3-model-data"></a>

Modeldata er grupperet efter modelfamilie. En udvidet familie viser dens gemte preset/profilrækker.

| Kolonne | Betydning |
| --- | --- |
| **Preset** | Hash for det gemte preset/profil, eller det venskabelige preset-navn, hvis et er angivet. Info-ikonet åbner en tooltip med profilets detaljer. Peger man på et venskabeligt navn, vises den oprindelige hash. |
| **Size** | Modellens filstørrelse, hvis tilgængelig. |
| **VRAM (MiB)** | Estimeret eller optegnet VRAM-værdi, hvis tilgængelig. |
| **Ctx.** | Kontekststørrelse. |
| **Inp.** | Indtastningsrelateret indstilling. |
| **Flash Att.** | Flash attention-status. |
| **MMap** | Memory-map-status. |
| **Kv. off.** | KV-offload-status. |
| **LoRA** | Indikator for gemt LoRA-konfiguration. |
| **Spec. dec.** | Support for og status på spekulativ afkodning. |
| **Refresh** | Læser de aktive preset-data på ny fra det lokale model-endpoint. |
| **Delete** | Sletter den gemte preset/profil-række. |

### 3.1 Preset-tooltip

<br><a id="31-preset-tooltip"></a>

Info-ikonet ved et preset viser de gemte profilets detaljer: modelnavn, VRAM, kontekst, flags, spekulativ afkodning og yderligere værdier. Tooltippen ruller, når indholdet er langt.

### 3.2 Preset-handlinger

<br><a id="32-preset-actions"></a>

| Handling | Tilgængelighed | Virkning |
| --- | --- | --- |
| **Refresh active preset** | Kun på den aktive llama.cpp-preset-række | Læser de aktuelle modelegenskaber og opdaterer de gemte preset/profildata. |
| **Delete preset** | Rækker, hvor sletning er tilladt | Fjerner den gemte preset/profil-JSON-fil permanent efter bekræftelse. |

### 3.3 LoRA

<br><a id="33-lora"></a>

- `-` betyder, at rækken ikke har nogen gemte LoRA-data.
- Et LoRA-badge betyder, at en gemt LoRA-opsætning findes. Peger man på badget, vises den gemte LoRA-konfiguration.
- På den **aktive** preset-række åbner badget LoRA-opsætningsmodalen, som følger samme flow som i Chat. Andre rækker er synlige uden redigeringsadgang.

### 3.4 Mislykkede presets

<br><a id="34-failed-presets"></a>

En mislykket preset-række vises, når et gemt llama.cpp-preset/profil ikke kunne indlæses for den aktuelle model eller opsætning. Årsagen er en kompatibilitetssituation mellem model og preset og ikke en programfejl.

| Udenad | Betydning |
| --- | --- |
| **Grå række** | Det gemte preset/profil er markeret som mislykket eller inkompatibelt. |
| **`-` i kolonnerne service og n_ctx** | Der findes ingen brugbar capability- eller kontekstdata for det preset. |
| **Delete** | Fjerner de gemte data for det mislykkede preset/profil. |
| **Refresh** | Kun tilgængelig, når det mislykkede preset er det aktuelle aktive llama.cpp-preset. Læser preset- og modeldata på ny fra den kørende model. |

### 3.5 Venskabeligt preset-navn

<br><a id="35-friendly-preset-name"></a>

Preset-hashes forbliver på plads for at muliggøre præcis preset-matchning. Der kan tilføjes et læsevenligt venskabeligt navn ved siden af:

- Et dobbeltklik på preset-hashen eller navnet i kolonnen **Preset** starter redigering.
- **Enter** eller et klik et andet sted gemmer navnet. **Esc** afbryder.
- En tom værdi, der gemmes, fjerner det venskabelige navn.

Når der er angivet et venskabeligt navn:

- Viser Maintenance det venskabelige navn i stedet for hashen.
- Viser Chat det i labelen for modelpresetet, for eksempel `fit_on::<preset_name>`.
- Viser en tooltip på navnet den oprindelige hash.

---

## 4. Benchmarks

<br><a id="4-benchmarks"></a>

Visningen Benchmarks grupperer JSON-filerne fra `Benchmark-prompts/` efter status for fremgang:

| Gruppe | Betydning |
| --- | --- |
| **Created** | Benchmark-filen har endnu ingen `answers`. |
| **Answered** | Benchmark-punkterne indeholder svar, men ingen point. |
| **Scored** | Benchmark-svarene indeholder pointdata. |

Grupperne er sammentrukkede som udgangspunkt og kan åbnes for at vise deres filer.

En filrække viser filnavnet, labelen på den skabende model ("Creator model not recorded", hvis den mangler), og handlingsikoner. Peger man på en række, vises de gemte metadata: kategori, sværhedsgrad, emnetællinger, samlede punkter og bemærkninger.

### 4.1 Åbn JSON-editoren

<br><a id="41-open-json-editor"></a>

Ikonet **Edit JSON values** på en filrække åbner editoren til højre. Fillisten bliver liggende til venstre.

### 4.2 Filhandlinger

<br><a id="42-file-actions"></a>

| Handling | Hvor den vises | Virkning |
| --- | --- | --- |
| **Edit JSON values** | Alle grupper | Åbner JSON-værdieditoren for filen. |
| **Remove scores** | Scored | Fjerner `score`, `evaluation_status` og `scoring_method` fra alle svar efter bekræftelse. Filen flyttes til **Answered**. |
| **Remove answers** | Answered, Scored | Fjerner alle `answers` fra benchmark-punkterne efter bekræftelse. Filen flyttes til **Created**. |
| **Delete** | Alle grupper | Sletter benchmark-JSON-filen permanent efter bekræftelse. |

Destruktive handlinger kræver bekræftelse.

---

## 5. JSON-værdieditor

<br><a id="5-json-value-editor"></a>

Editoren ændrer **kun værdier**. Nøgler og struktur kan ikke redigeres.

### 5.1 Redigeringsflow

<br><a id="51-editing-workflow"></a>

1. **Edit JSON values** åbner filen.
2. JSON-træet kan udvides og sammentrækkes.
3. **Pen**-ikonet ved en værdi åbner den til redigering som rå tekst i en input med flere linjer.
4. **Save (floppy)** anvender værdien i editoren. **Revert (arrow)** afbryder den pågældende værdiredigering.
5. **Save JSON** i editorens sidefod skriver ændringerne til filen.

### 5.2 Adfærd

<br><a id="52-behavior"></a>

- **Save** og **Revert** pr. værdi ændrer kun editorens tilstand. Filen forbliver uændret indtil **Save JSON**.
- **Reset** i sidefoden gendanner det sidste indlæste eller gemte filindhold i editoren.
- **Close** i sidefoden lukker editorpanelet.
- Strengværdier med linjeskift viser deres linjeafbrydninger i visningstilstand.
- Strengværdier med indrammede kodeblokke og responses med `answer_type: "code"` gengives som kodeblokke i visningstilstand. Redigering skifter til rå tekst.

---

## 6. Samtaler

<br><a id="6-conversations"></a>

Visningen Conversations giver adgang til chat-JSON-data i to grupper:

| Gruppe | Kilde |
| --- | --- |
| **Saved** | Gemte chats, der er gemt i den lokale database |
| **Exported** | JSON-filer i mappen `Exported-chat` |

Grupperne er sammentrukkede som udgangspunkt og kan åbnes for at vise deres elementer. Faneoversifterne er sorteret alfabetisk uden hensyn til store og små bogstaver.

### 6.1 Gemte

<br><a id="61-saved"></a>

Hver fane for en gemt chat viser et resumé:

| Felt | Betydning |
| --- | --- |
| **Request-response pairs** | Antallet af brugerforespørgsler i den gemte chat |
| **Requests** | Antallet af beskeder fra brugeren |
| **Responses** | Antallet af beskeder fra assistenten |
| **Last saved** | Det sidste gemte tidsstempel fra den lokale database |
| **First request** | Tidsstemplet for den første brugerforespørgsel |
| **Last request** | Tidsstemplet for den sidste brugerforespørgsel |

Under resumés viser editoren **JSON file editing** JSON for den valgte gemte chat. Den fungerer som benchmark-JSON-editoren (afsnit 5): trævise, inline-redigering af kun værdier, **Save JSON** og **Reset**. **Save JSON** opdaterer posten for den gemte chat i den lokale database.

### 6.2 Eksporterede

<br><a id="62-exported"></a>

En fane for en eksporteret chat viser de samme resumé-felter. **Last exported** tager udgangspunkt i tidsstemplet for den eksporterede JSON-fil.

Under resumés viser editoren **JSON file editing** indholdet af den valgte eksporterede JSON-fil. **Save JSON** opdaterer den tilsvarende fil i `Exported-chat/`.

### 6.3 Slet samtale

<br><a id="63-delete-conversation"></a>

Hvert overskriftsfelt for en fanen under Saved og Exported indeholder et lille papirkurv-ikon.

- Der klikkes på papirkurv-ikonet for at slette den pågældende samtale.
- Der vises en bekræftelsesmeddelelse før sletningen. **Cancel** beholder samtalen.
- **Accept** fjerner en gemt chat permanent fra den lokale database eller fjerner en eksporteret chat permanent fra mappen `Exported-chat`.

---

## 7. Bemærkninger og sikkerhed

<br><a id="7-notes-and-safety"></a>

- Vedligeholdelseshandlinger ændrer eller sletter lokale filer og data. Handlingerne Delete og Remove kan ikke fortrydes.
- JSON-editoren korrigerer værdier. Den omdøber ingen nøgler og omstrukturerer ingen JSON.
- Redigering af samtaler ændrer databaseposter for gemte chats eller eksporterede JSON-filer.
- En ved en fejl udført destruktiv handling kan kun gøres op igen ud fra en sikkerhedskopi eller en kopi af benchmark- eller profilefilerne.