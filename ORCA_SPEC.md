# Orca — Specification Document for Agent Team

> **Purpose of this document:** This is the reference specification distilled from the official Orca documentation (`http://docs.orca-app.dev/`), prepared by the specification/testing agent for the other agents working on this project. Read this document (and its companion, `API_REFERENCE.md`) before writing any code against Orca. It captures everything the live docs site contains as of 2026-12-29, including gaps, inconsistencies, and known documentation artifacts — these are flagged explicitly so nobody mistakes a doc bug for ground truth.
>
> **Companion document:** `API_REFERENCE.md` contains the full, exhaustive symbol-by-symbol API reference (every type, enum, macro, and function across all 5 modules). This document covers everything else: what Orca is, platform support, setup, the app lifecycle/programming model, the build & packaging workflow, and testing guidance.

---

## 1. What is Orca?

**Orca** is a development platform and runtime environment for building **cross-platform, sandboxed graphical applications**.

Key facts:
- An Orca **app** is a bundle containing a **WebAssembly (wasm) module** plus optional resources (fonts, images, data files).
- The **Orca runtime** loads and runs this wasm module, handling the window, event loop, and providing host APIs (graphics, UI, file I/O, input) that the wasm module calls into and receives callbacks from.
- Apps are **sandboxed**: file access is capability-based (see §6), not ambient — an app cannot read/write arbitrary filesystem paths unless explicitly granted a handle (e.g., via its own bundled data directory, or via a user-driven open/save dialog).
- In principle, any language that can target WebAssembly could be used to write an Orca app. **In practice, at this early stage, C is the only officially supported language.** The Orca team is working with the community on **Odin** and **Zig** support, but these are not yet official.
- This is explicitly an **early MVP**. Current capabilities: mouse/keyboard input, 2D vector graphics (paths, images, text), 2D/3D graphics via OpenGL ES 3.1 (minus some features like mapped buffers), a UI API with default widgets, and capability-based file I/O.
- Background/announcement post: `https://orca-app.dev/posts/230607/orca_announcement.html`
- Copyright © 2024 Martin Fouilleul and the Orca project contributors. Source: `https://github.com/orca-app/orca`.
- Community: Orca Discord — `https://discord.gg/zDFjjyys`.

---

## 2. Platform & Language Support

| | Status |
|---|---|
| **Windows** | Supported — Windows 10 and up |
| **macOS** | Supported — macOS 13 and up |
| **Linux** | **Not supported yet** (explicitly stated; planned for the future) |
| **App language** | **C only**, officially, today. Odin/Zig in progress via community contributors. Any wasm-targeting toolchain is possible in principle, but the core UI library is C, so non-C/C++ is currently impractical. |
| **Compiler** | Clang ≥ 11.0 (required for all platforms; Apple's bundled clang on macOS does **not** support WebAssembly — must install LLVM's clang separately) |

These constraints affect every other agent on this project: **do not target Linux**, **do not assume a non-C language is viable** for app code, and any toolchain assumptions must route through Clang.

---

## 3. Installation & Environment Setup

### 3.1 Requirements
- Windows 10+ or macOS 13+ (Linux unsupported).
- Clang ≥ 11.0.
  - **Windows:** install via the Visual Studio Installer → search "C++ Clang Compiler".
  - **macOS:** `brew install llvm` (do not rely on Apple's system clang).
- **`libclang_rt.builtins-wasm32`** — required for targeting wasm32, usually NOT bundled with clang distributions.
  - Find where clang expects it: `clang --target=wasm32 -print-libgcc-file-name`
  - If missing, download from `https://github.com/WebAssembly/wasi-sdk/releases`.
  - **This is the single most common setup error** — if you see `wasm-ld` complaining about `libclang_rt.builtins-wasm32.a` not found, this is why (confirmed both on the Install page and in the FAQ).

### 3.2 Installing the Orca CLI/SDK
1. Download the release for your platform from `https://github.com/orca-app/orca/releases/latest`:
   - Windows: `orca-windows.tar.gz`
   - ARM Mac: `orca-mac-arm64.tar.gz`
   - Intel Mac: `orca-mac-x64.tar.gz`
2. Extract: `tar -xzf <archive>` into wherever you want Orca installed.
3. Add the `orca` executable to `PATH`:
   - **Windows:** add the extracted `orca` folder to `PATH`.
   - **macOS:** the executable lives inside the app bundle — add `(...)/Orca.app/Contents/MacOS/orca` to `PATH` (note the mixed case `MacOS` here vs. the Building section below, which literally writes `Contents/macOS` — treat that as a typo in the docs; the install page's path, `Contents/MacOS`, matches standard macOS app-bundle layout and should be trusted).
4. Verify: `orca version`

### 3.3 Key CLI commands
| Command | Purpose |
|---|---|
| `orca version` | Verify install |
| `orca sdk-path` | Print the SDK root path (contains `bin/` for the core lib, `orca-libc/` for the wasm libc) |
| `orca bundle --name <Name> --icon <icon.png> --resource-dir <dir> <module.wasm>` | Package a compiled wasm module into a runnable `.orca` bundle (or a standalone native executable with `--standalone`) |
| `orca run <Name>.orca` | Run a bundled app |

### 3.4 Building a sample app end-to-end
```bash
cd samples/breakout
./build.sh      # Mac
build.bat       # Windows
orca run breakout.orca
```

---

## 4. The Orca Programming Model

### 4.1 App structure
```c
#include <orca.h>
```
The Orca runtime owns the window and the event loop. Your app code **exports event-handler functions** that the runtime calls at the right time; you don't write a `main()` loop yourself.

```c
ORCA_EXPORT void oc_on_resize(u32 width, u32 height)
{
    // handle resize
}
```
- `ORCA_EXPORT` marks a function visible to the runtime, which auto-binds it by name to a specific event.
- Every handler is **optional** — omit any you don't need.
- The two most important handlers:
  - `oc_on_init(void)` — called once, right after the window is created. Do all one-time setup here (window title/size, create renderer/surface/context, load fonts/images).
  - `oc_on_frame_refresh(void)` — called once per frame (tied to monitor refresh rate). Do all per-frame drawing here.
- See the app cheatsheet referenced in the docs (`doc/cheatsheets/cheatsheet_app.h` in the repo) for the full handler list — the Quick Start page does not enumerate all handlers, only `oc_on_resize`, `oc_on_init`, and `oc_on_frame_refresh`. Cross-reference `oc_event_type` in `API_REFERENCE.md` §Application/Events for the full set of event *kinds* the runtime can deliver (keyboard, mouse, window move/resize/focus/hide/show/close, path-drop, frame, finish-launching, quit) — there is very likely a matching `oc_on_*` export for each, by convention, though the Quick Start page itself only shows three.

### 4.2 Graphics surfaces
An Orca app can create one or more **graphics surfaces** — destinations to draw into, each tied to a specific rendering API:
- **Canvas API** — immediate-mode 2D vector graphics (the one used in the Quick Start "clock" example).
- **GLES Surface** — raw OpenGL ES 3.1 access, for custom 2D/3D rendering.

### 4.3 Canvas rendering pattern (2D vector graphics)
Setup once, in `oc_on_init()`:
```c
oc_surface surface = { 0 };
oc_canvas_renderer renderer = { 0 };
oc_canvas_context context = { 0 };

ORCA_EXPORT void oc_on_init(void)
{
    oc_window_set_title(OC_STR8("clock"));
    oc_window_set_size((oc_vec2){ .x = 400, .y = 400 });

    renderer = oc_canvas_renderer_create();
    surface  = oc_canvas_surface_create(renderer);
    context  = oc_canvas_context_create();
    // ... load fonts, etc.
}
```
Per frame, in `oc_on_frame_refresh()`:
```c
ORCA_EXPORT void oc_on_frame_refresh(void)
{
    oc_canvas_context_select(context);     // make this canvas current

    // ... draw: set attributes, build paths, issue fill/stroke commands

    oc_canvas_render(renderer, context, surface);  // render the command buffer onto the surface
    oc_canvas_present(renderer, surface);          // display the surface
}
```

Canvas drawing functions fall into three families (all operate on the *current* canvas context/attributes — there is no object-oriented "draw call" API, this is closer to an immediate-mode retained-command-buffer hybrid):
1. **Path functions** — `oc_move_to`, `oc_line_to`, `oc_quadratic_to`, `oc_cubic_to`, `oc_close_path`, etc. — build up a path.
2. **Attribute setters** — `oc_set_color`, `oc_set_color_rgba`, `oc_set_width`, `oc_set_font`, `oc_set_font_size`, etc. — set state for subsequent commands.
3. **Command functions** — `oc_fill()`, `oc_stroke()`, `oc_text_fill(x, y, text)`, `oc_image_draw(...)`, and combined helpers like `oc_circle_fill(x, y, r)`, `oc_rectangle_fill(x, y, w, h)`, `oc_rounded_rectangle_fill(...)` that set a path implicitly and immediately issue the command.

Transforms: `oc_matrix_multiply_push(matrix)` / `oc_matrix_pop()` manipulate a matrix stack; the top-of-stack matrix at the time a command is *recorded* is what transforms that command's geometry. There's also a plain `oc_matrix_push(matrix)` (push without multiplying) and `oc_matrix_top()`/clip-stack equivalents (`oc_clip_push`/`oc_clip_pop`/`oc_clip_top`).

Full function/type list: see `API_REFERENCE.md` → Graphics → Canvas.

### 4.4 GLES rendering pattern
```c
oc_surface surface = oc_gles_surface_create();
oc_gles_surface_make_current(surface);
// ... issue regular GLES calls ...
oc_gles_surface_swap_buffers(surface);
```
Only 3 functions exist for this surface type — all actual rendering goes through standard GLES 3.1 calls, not an Orca-specific drawing API. See the `triangle` and `fluid` samples for real usage patterns (not fetched in full for this spec; recommend any agent working on GLES-based rendering pull the sample source from `https://github.com/orca-app/orca/tree/main/samples`).

### 4.5 Immediate-mode UI pattern
Orca's UI module (`oc_ui_*`) is a **retained box-tree, immediate-mode-style** UI system (similar in spirit to Dear ImGui / Clay):
- Each frame: `oc_ui_frame_begin(size)` → build boxes/widgets → `oc_ui_frame_end()` → `oc_ui_draw()`.
- Every interactive element returns (or is passed) an `oc_ui_sig` signal struct reporting hover/press/click/focus/etc. for that frame.
- Primitive building block: `oc_ui_box` (a node in the UI tree), created via `oc_ui_box_begin_str8(label)` / `oc_ui_box_end()`. **Widgets are built on top of this primitive** — e.g. a scrollable panel is *not* a distinct widget call, it's a plain box with `OC_UI_OVERFLOW_SCROLL` set on its `OC_UI_OVERFLOW_X`/`OC_UI_OVERFLOW_Y` style attributes.
- Styling is attribute-based (`oc_ui_attribute` enum — width, height, axis, margins, spacing, align, color, bg color, border, font, roundness, etc.), settable either as a one-off on the current box or via **style rules** (`oc_ui_style_rule_begin(pattern)` / CSS-selector-like tag matching / `oc_ui_style_set_*`) that cascade to matching descendants — plus a themeable "style variable" layer (`oc_ui_var_set_*` / `oc_ui_var_default_*` / `oc_ui_var_get_*`, keyed by name) and two built-in themes: `oc_ui_theme_dark()` / `oc_ui_theme_light()`.
- Built-in widgets (full list, see `API_REFERENCE.md` → UI → Widgets): label, button, checkbox, slider, tooltip, menu bar / menu / menu button, text box (single-line editable text with cursor/selection state you own via `oc_ui_text_box_info`), select popup (dropdown), radio group. **There is no built-in panel, scrollable-container, combo-box-beyond-select-popup, color picker, or progress-bar widget** — build those from the primitive box API directly.
- Every widget function comes in a `char*`-keyed form and an `oc_str8`-keyed `_str8` form (except the parameterless `_end()` closers for menu bar/menu scopes).

### 4.6 Logging & assertions
- Console overlay toggle: **⌘+Shift+D** (macOS) / **Ctrl+Shift+D** (Windows). If launched from a terminal, logs also go there.
- `oc_log_info(fmt, ...)`, `oc_log_warning(fmt, ...)` (orange), `oc_log_error(fmt, ...)` (red) — printf-style.
- `OC_ASSERT(test, fmt, ...)` — aborts with a message box on failure.
- `OC_DEBUG_ASSERT(test, fmt, ...)` — same, but compiled out in non-debug builds.
- `OC_ABORT(fmt, ...)` — unconditional abort with a message box.

---

## 5. Build & Bundling Workflow (for apps *using* Orca)

This is the workflow every agent writing an Orca app should follow — distinct from building Orca itself (§8).

1. Get SDK paths: `ORCA_DIR=$(orca sdk-path)`
2. Compile your C source to a freestanding wasm32 module:
   ```bash
   wasmFlags=(--target=wasm32 \
     -mbulk-memory \
     -g -O2 \
     -Wl,--no-entry \
     -Wl,--export-dynamic \
     --sysroot "$ORCA_DIR"/orca-libc \
     -I "$ORCA_DIR"/src \
     -I "$ORCA_DIR"/src/ext)

   clang "${wasmFlags[@]}" -L "$ORCA_DIR"/bin -lorca_wasm -o module.wasm src/main.c
   ```
3. Bundle into a runnable app:
   ```bash
   orca bundle --name MyApp --icon icon.png --resource-dir data module.wasm
   ```
   Produces `MyApp.orca`. Add `--standalone` to instead produce a native executable (`MyApp.app` on macOS, a `MyApp/` folder with `MyApp.exe` on Windows).
4. Run: `orca run MyApp.orca`

**Resource/data directory note:** the `--resource-dir` you pass becomes the app's default sandboxed root for file operations (e.g. `oc_font_create_from_path(OC_STR8("/segoeui.ttf"), ...)` resolves `/segoeui.ttf` relative to that bundled data directory, not the host filesystem root).

---

## 6. File I/O & the Capability Security Model

This is the most architecturally distinctive part of Orca and deserves explicit attention for anyone implementing file-handling features:

- There is **no ambient filesystem access**. Every file operation requires an `oc_file` **handle**, and every handle carries explicit **access rights** (`oc_file_access`: `NONE` / `READ` / `WRITE`) fixed at open time.
- `oc_file_open(path, rights, options)` only resolves paths **inside the app's default directory subtree** (the bundled resource dir). It cannot reach arbitrary host paths.
- To access files **outside** that sandbox, the app must go through `oc_file_open_with_dialog(...)` — a native OS open/save dialog that the *user* interacts with. Only files/directories the user explicitly picks become accessible, as a new capability (handle) returned to the app. This is the sanctioned sandbox-escape path, and it is **user-mediated by design** — there is no API to request broader filesystem access programmatically.
- `oc_file_resolve_flags` lets a caller additionally **restrict** path resolution to a subtree (`OC_FILE_RESOLVE_RESTRICT`) or control symlink-following behavior — relevant because `OC_IO_ERR_WALKOUT` exists specifically to catch a resolved path escaping its root directory (sandbox-escape prevention at the OS-interaction layer), and `OC_IO_ERR_PERM` exists specifically for "this handle doesn't have the rights this operation needs."
- Under the hood, all of this routes through a lower-level request/completion I/O model (`oc_io_req` / `oc_io_cmp`, dispatched via `oc_io_wait_single_req`) — the synchronous `oc_file_*` functions are convenience wrappers over this. Agents building anything performance-sensitive or batched around file I/O should be aware this lower layer exists (see `API_REFERENCE.md` → I/O → Files).

**Implication for test design:** any test harness or sample app that needs to read/write files outside the bundle's own data directory must simulate or drive the open/save dialog — there is no way to bypass it, and tests should not assume otherwise.

---

## 7. Known Documentation Irregularities (flagged, not silently fixed)

The live docs site has several rough edges worth knowing about so they aren't mistaken for application bugs later. These were observed verbatim while reading the reference:

1. **`oc_ui_attribute` enum:** `OC_UI_ALIGN_Y` and `OC_UI_ALIGN_LINE_X` are both documented with the literal value `7` — almost certainly a doc-generation artifact, not confirmed against the actual C header.
2. **`oc_ui_attribute_mask` enum:** the bit-flag sequence jumps from `8192` (`OFFSET_Y`) straight to `65536` (`OVERFLOW_X`) with no documented `16384`/`32768` entries (there should logically be a `WRAP` mask bit in that gap).
3. **`oc_mem_reserve_proc` / `oc_mem_modify_proc` / `oc_allocator_push_proc` / `oc_file_copy_ignore_proc`:** all rendered with doubled parentheses around their parameter lists (e.g. `typedef void* (*oc_mem_reserve_proc)((oc_platform_memory* context, u64 size));`) — not valid C as literally written; treat as a doc-rendering artifact of the real single-paren typedef.
4. **`oc_str8_list` / `oc_str16_list` / `oc_str32_list`:** the inner union includes a member declared `char[0]* ofs` — unusual/likely-invalid syntax as rendered; the real header almost certainly differs.
5. **`oc_typed_list_push_front` macro:** its doc description text literally says "Add an element at the end of a list" (identical wording to `oc_typed_list_push_back`'s description) despite the macro name saying "front" — likely a copy-paste error in the docs, not a statement about actual behavior. **Do not trust the prose; verify actual front/back behavior against the real header or by testing.**
6. **`oc_list_insert`:** the signature takes `(oc_list* list, oc_list_links* afterElt, oc_list_links* elt)` but the prose only documents the `elt` parameter.
7. **`oc_io_op_enum`:** both `OC_IO_GETNAME` and `OC_OC_IO_ERROR` (note the doubled "OC_OC_" prefix, also likely a typo for `OC_IO_ERROR`) are documented with the same literal value `10`.
8. **`oc_file_copy_flags`:** values documented as `0, 4, 8, 16` — no `1` or `2`, an unexplained gap.
9. **`oc_file_listdir`:** documented **twice** with two different second-parameter types — once as `oc_file_list oc_file_listdir(oc_allocator* allocator, oc_file directory)` and once as `oc_file_list oc_file_listdir(oc_allocator* allocator, oc_str8 directory)`. **Unresolved** — check the actual Orca C headers (`src/`) before relying on either signature.
10. **`oc_str8_ip` macro example:** the page's example code reads `printf(".*s", oc_str8_lp(s));`, which is neither valid printf format nor uses the macro it's documenting (`oc_str8_ip`). Almost certainly should be `printf("%.*s", oc_str8_ip(s));`. Treat the documented example as broken; use the corrected form.
11. Several functions throughout (especially in `Application/Input`, `I_O/Files` later entries, and most of `UI/Core` and `UI/Widgets`) have **signature-only documentation with no prose description** — this is not an omission on the fetching agents' part, the live site genuinely has no text there. Where this spec or the API reference says "no description given," that is the current state of the upstream docs, not missing research.

**Action for all agents:** wherever a symbol matters for correctness (file I/O semantics, list push/pop ordering, bit masks), cross-check against the actual Orca source headers in `https://github.com/orca-app/orca` rather than trusting prose alone, given the irregularities above.

---

## 8. Building Orca Itself (only relevant to Orca-engine/tooling contributors)

This is **out of scope for app development** — only relevant if this project ever needs to modify the Orca runtime/CLI itself rather than build an app on top of it. Noting it here so it isn't confused with §5.

Requirements (in addition to §3.1): Zig 0.15.2 (`https://ziglang.org/download/`), Python ≥ 3.10 (only needed for docs/scripts, not the engine build).

```bash
git clone https://github.com/orca-app/orca.git
cd orca
zig build
```
Output goes to `zig-out/`: `Orca.app` on macOS, an `orca/` folder (exe + DLLs + resources) on Windows.

**Documentation site itself** (also contributor-only): built with MkDocs from `doc/mkdocs`; the API reference pages are **generated** by `scripts/gen_doc.py` from `src/api.json` (cross-checked against the C headers via the `libclang` Python module) — never hand-edit the generated markdown; edit `src/api.json` (content) or `mkdocs_template.yml` (nav structure) instead. Local preview: `pip install mkdocs libclang`, `python scripts/gen_doc.py src/api.json doc/mkdocs`, `cd doc/mkdocs && mkdocs serve` → `http://127.0.0.1:8000/`.

---

## 9. FAQ (verbatim from docs)

**Q: What platforms does Orca support?**
Windows 10+ and macOS 13+. More planned in the future (Linux not yet).

**Q: What languages can I use with Orca?**
Any wasm-targeting language in principle; C is the only practical/officially supported one today, since the UI library itself is C. Odin and Zig support in progress via contributors.

**Q: `orca` command not found?**
Check installation + that the install directory is on `PATH`.

**Q: `wasm-ld` can't find `libclang_rt.builtins-wasm32.a`?**
Download/install it per §3.1 (WASI-SDK releases).

---

## 10. Sample Apps (for reference implementations)

From `https://github.com/orca-app/orca/tree/main/samples`:
- **breakout** — vector graphics API, input handling, image drawing. Good reference for Canvas + Input.
- **triangle** — spinning triangle via GLES API. Good reference for minimal GLES setup.
- **fluid** — fluid simulation, more complex GLES setup.
- **ui** — UI API and default widgets in use. Good reference for the UI module.
- **clock** — walked through in the Quick Start guide; good reference for Canvas + fonts + transforms.

Any agent implementing a feature should check whether a relevant sample already demonstrates the pattern before inventing one from scratch.

---

## 11. Guidance for the Agent Team (from the spec/test agent)

- **Source of truth priority:** this spec → `API_REFERENCE.md` → official sample apps → actual Orca C headers in the `orca` repo (for anything flagged in §7) → live docs site (if something here seems stale, re-check `http://docs.orca-app.dev/` directly, since this was captured 2026-12-29 against an early-MVP, fast-moving project).
- **Don't assume API completeness.** Many functions are signature-only in the docs (§7.11) — confirm actual behavior empirically (small test programs) before building on undocumented semantics, especially around: list push front/back ordering, `oc_file_listdir`'s real signature, and any bitmask/flag enum with a numeric gap.
- **Testing constraints specific to this platform:**
  - No Linux CI target is meaningful yet — plan test execution for Windows and macOS only.
  - File-I/O tests cannot assume arbitrary filesystem access — design them around the bundle's own `--resource-dir` data directory, or explicitly mock/drive the open/save dialog path if testing `oc_file_open_with_dialog`.
  - There is no unit-testing framework mentioned anywhere in the docs — Orca itself does not ship one for app code. Any test strategy for app logic will need to be built from scratch (e.g., driving `oc_on_init`/`oc_on_frame_refresh` headlessly, or isolating pure logic away from the `ORCA_EXPORT` handlers so it can be unit-tested without the runtime at all). Recommend isolating business logic from Orca event-handler glue specifically so it CAN be tested without a running Orca runtime.
  - Visual/graphics output (Canvas/GLES) is inherently hard to unit test — plan for manual/visual verification or screenshot-diffing if automated coverage is wanted here, rather than assuming a headless testable path exists today.
