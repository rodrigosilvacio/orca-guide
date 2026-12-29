# Orca API Reference (Full)

> Companion to `ORCA_SPEC.md`. Exhaustive symbol-by-symbol reference compiled from `http://docs.orca-app.dev/api/`, as of 2026-12-29. Where the live docs give no prose description for a symbol, this is noted explicitly — it is not an omission in this document. See `ORCA_SPEC.md` §7 for a list of flagged documentation irregularities (typos, inconsistent signatures, broken examples) referenced by number below as `[Irregularity N]`.
>
> Modules: **Utility** · **Application** · **I/O** · **Graphics** · **UI**

---

## MODULE: Utility
*"Utility data structures and helpers used throughout the Orca API."*

### Utility / Algebra
*"Types and helpers for vectors and matrices."*

**Types:**
```c
typedef union oc_vec2  { struct { f32 x, y; };         f32 c[2]; } oc_vec2;
typedef union oc_vec3  { struct { f32 x, y, z; };      f32 c[3]; } oc_vec3;
typedef union oc_vec2i { struct { i32 x, y; };         i32 c[2]; } oc_vec2i;
typedef union oc_vec4  { struct { f32 x, y, z, w; };   f32 c[4]; } oc_vec4;
typedef struct oc_mat2x3 { f32 m[6]; } oc_mat2x3;            // row-major 2x3 affine matrix
typedef union oc_rect {
    struct { f32 x, y, w, h; };
    struct { oc_vec2 xy, wh; };
    f32 c[4];
} oc_rect;
```

**Functions:**
| Signature | Description |
|---|---|
| `bool oc_vec2_equal(oc_vec2 v0, oc_vec2 v1)` | Check if two 2D vectors are equal. |
| `oc_vec2 oc_vec2_mul(f32 f, oc_vec2 v)` | Multiply a 2D vector by a scalar. |
| `oc_vec2 oc_vec2_add(oc_vec2 v0, oc_vec2 v1)` | Add two 2D vectors. |
| `oc_vec2 oc_mat2x3_mul(oc_mat2x3 m, oc_vec2 p)` | Transform a vector by an affine matrix (m treated as 3x3 w/ implicit `(0,0,1)` row; p treated as homogeneous w/ implicit z=1). |
| `oc_mat2x3 oc_mat2x3_mul_m(oc_mat2x3 lhs, oc_mat2x3 rhs)` | Multiply two affine transforms. |
| `oc_mat2x3 oc_mat2x3_inv(oc_mat2x3 x)` | Invert an affine transform. |
| `oc_mat2x3 oc_mat2x3_rotate(f32 radians)` | Rotation matrix. |
| `oc_mat2x3 oc_mat2x3_translate(f32 x, f32 y)` | Translation matrix. |
| `oc_mat2x3 oc_mat2x3_scale(f32 x, f32 y)` | Scale matrix. |

### Utility / Clock
*"API for sampling the system clock."*
```c
typedef enum oc_clock_kind {
    OC_CLOCK_MONOTONIC = 0,  // increments monotonically
    OC_CLOCK_UPTIME    = 1,  // increments monotonically during uptime
    OC_CLOCK_DATE      = 2   // driven by platform time
} oc_clock_kind;

f64 oc_clock_time(oc_clock_kind clock);  // sampled time in seconds
```

### Utility / Debug
*"Helpers for logging, asserting and aborting."*
```c
typedef enum oc_log_level {
    OC_LOG_LEVEL_ERROR   = 0,  // only errors logged
    OC_LOG_LEVEL_WARNING = 1,  // warnings + errors
    OC_LOG_LEVEL_INFO    = 2,  // everything
    OC_LOG_LEVEL_COUNT   = 3
} oc_log_level;
```
Macros (printf-style; prefer these over the `_ext` functions, which exist only so the macros can inject file/line/function):
```c
#define oc_log_error(msg, ...)
#define oc_log_warning(msg, ...)
#define oc_log_info(msg, ...)
#define OC_ABORT(...)              // abort with optional formatted message; does not return
#define OC_ASSERT(test, ...)       // abort if test is false; does not return (on failure)
#define OC_DEBUG_ASSERT(test, ...) // like OC_ASSERT, compiled out in non-debug builds
```
Underlying functions (don't call directly — use the macros):
```c
void oc_abort_ext(char* file, char* function, i32 line, char* fmt, ...);               // does not return
void oc_assert_fail(char* file, char* function, i32 line, char* src, char* fmt, ...);  // does not return
void oc_log_set_level(oc_log_level level);
void oc_log_ext(oc_log_level level, char* function, char* file, i32 line, char* fmt, ...);
```

### Utility / Lists
*"Types and helpers for doubly-linked lists."* Two parallel APIs exist: a raw intrusive list (`oc_list`/`oc_list_links`, manual casting via `oc_list_elt`) and a typed wrapper (`oc_typed_list(type)`) that avoids manual casts.

**Types:**
```c
typedef struct oc_list_links { oc_list_links* prev; oc_list_links* next; } oc_list_links;
typedef struct oc_list { oc_list_links* first; oc_list_links* last; u64 count; } oc_list;
```

**Raw-list macros:**
```c
#define oc_list_begin(l)                     // first oc_list_links* of list l
#define oc_list_last(l)                      // last oc_list_links* of list l
#define oc_list_next(elt)                    // next oc_list_links* after elt
#define oc_list_prev(elt)                    // previous oc_list_links* before elt
#define oc_list_elt(elt, type, member)       // containing `type*` for elt, linked via field `member`
#define oc_list_next_elt(elt, type, member)  // next entry (typed)
#define oc_list_prev_elt(elt, type, member)  // previous entry (typed)
#define oc_list_checked_elt(elt, type, member) // like oc_list_elt but elt may be NULL -> returns NULL
#define oc_list_first_elt(list, type, member)
#define oc_list_last_elt(list, type, member)
#define oc_list_for(list, elt, type, member)        // loop; DO NOT mutate list in body
#define oc_list_for_reverse(list, elt, type, member)
#define oc_list_for_safe(list, elt, type, member)   // safe to mutate list in body
#define oc_list_pop_front_elt(list, type, member)   // remove+return first entry (typed)
#define oc_list_pop_back_elt(list, type, member)    // remove+return last entry (typed)
```

**Raw-list functions:**
```c
bool oc_list_empty(oc_list list);
void oc_list_insert(oc_list* list, oc_list_links* afterElt, oc_list_links* elt);          // insert elt after afterElt
void oc_list_insert_before(oc_list* list, oc_list_links* beforeElt, oc_list_links* elt);  // insert elt before beforeElt
void oc_list_remove(oc_list* list, oc_list_links* elt);
void oc_list_push_back(oc_list* list, oc_list_links* elt);
oc_list_links* oc_list_pop_back(oc_list* list);   // returns NULL if empty
void oc_list_push_front(oc_list* list, oc_list_links* elt);
oc_list_links* oc_list_pop_front(oc_list* list);  // returns NULL if empty
```

**Typed-list macros** (`typedef oc_typed_list(MyType) MyTypeList;`):
```c
#define oc_typed_list(type, linksField)
#define oc_typed_list_empty(list)
#define oc_typed_list_first(l)
#define oc_typed_list_last(l)
#define oc_typed_list_next(list, elt)
#define oc_typed_list_prev(list, elt)
#define oc_typed_list_push_front(list, item)   // ⚠ [Irregularity 5]: docs literally describe this as "add at the end" — verify real behavior before relying on front/back semantics
#define oc_typed_list_push_back(list, item)    // "Add an element at the end of a list."
#define oc_typed_list_pop_front(list)
#define oc_typed_list_pop_back(list)
#define oc_linked_list_insert_after(list, after, item)
#define oc_linked_list_insert_before(list, before, item)
#define oc_typed_list_remove(list, item)
#define oc_typed_list_for(list, elt)            // DO NOT mutate in body
#define oc_typed_list_for_reverse(list, elt)
#define oc_typed_list_for_safe(list, elt)       // safe to mutate in body
```

### Utility / Memory
*"Base allocator and memory arenas."*

**Types:**
```c
typedef void* (*oc_mem_reserve_proc)(oc_platform_memory* context, u64 size);     // [Irregularity 3]: doubled parens in live docs
typedef void  (*oc_mem_modify_proc)(oc_platform_memory* context, void* ptr, u64 size);

typedef struct oc_platform_memory {
    oc_mem_reserve_proc reserve;
    oc_mem_modify_proc  commit;
    oc_mem_modify_proc  decommit;
    oc_mem_modify_proc  release;
} oc_platform_memory;

typedef void* (*oc_allocator_push_proc)(oc_allocator* a, u64 size, u64 align);   // params undocumented on page
typedef struct oc_allocator { oc_allocator_push_proc push; } oc_allocator;

typedef struct oc_arena_chunk {   // one contiguous chunk owned by an arena
    oc_list_links listElt; char* ptr; u64 offset; u64 committed; u64 cap;
} oc_arena_chunk;

typedef struct oc_arena {         // linear/stack allocator
    oc_allocator_push_proc push; oc_allocator* allocator;
    oc_platform_memory* base;     // system-memory provider
    oc_list chunks;                // list of oc_arena_chunk
    oc_arena_chunk* currentChunk;  // chunk new allocations pull from
} oc_arena;

typedef struct oc_scratch {       // a saved offset into an arena, for stack-like temp allocations
    oc_allocator* allocator; oc_arena* arena; oc_arena_chunk* chunk; u64 offset;
} oc_scratch;

typedef struct oc_arena_options { oc_platform_memory* base; u64 reserve; } oc_arena_options;
```

**Macros:**
```c
#define oc_arena_push_type(arena, type)                        // zero-init alloc, aligned+cast
#define oc_arena_push_array(arena, type, count)                // zero-init array alloc
#define oc_arena_push_type_uninitialized(arena, type)
#define oc_arena_push_array_uninitialized(arena, type, count)
#define oc_scratch_end(scope)                                   // same name as the function below
```

**Functions:**
```c
void oc_arena_init(oc_arena* arena);
void oc_arena_init_with_options(oc_arena* arena, oc_arena_options* options);
void oc_arena_cleanup(oc_arena* arena);
void* oc_arena_push(oc_arena* arena, u64 size);                                   // zero-init
void* oc_arena_push_aligned(oc_arena* arena, u64 size, u32 alignment);            // zero-init
void* oc_arena_push_uninitialized(oc_arena* arena, u64 size);
void* oc_arena_push_aligned_uninitialized(oc_arena* arena, u64 size, u32 alignment);
void oc_arena_clear(oc_arena* arena);   // releases all allocations back to the arena; does NOT release memory to the OS

oc_scratch oc_scratch_begin();                                       // per-thread global scratch arena scope
oc_scratch oc_scratch_begin_next_arena(oc_arena* used);              // scratch scope guaranteed not to conflict with `used`
void oc_scratch_end(oc_scratch scope);                               // rewinds arena to scope's saved offset
```
> **Scratch-arena gotcha (from the docs' own prose):** if you do intermediate scratch computations *and* must write results into an arena passed in by the caller, be careful — that result arena might itself be the thread's scratch arena. Either allocate the result up front before calling `oc_scratch_begin`, or use `oc_scratch_begin_next_arena(resultArena)` to get a scratch that's guaranteed not to collide with it.

### Utility / Strings
*"String slices and string lists."* Three parallel families: `oc_str8` (UTF-8 bytes), `oc_str16` (UTF-16), `oc_str32` (UTF-32/codepoints) — each with a matching `_elt` (list element) and `_list` type, and a near-identical function set.

**Core types:**
```c
typedef struct oc_str8  { char* ptr; size_t len; } oc_str8;
typedef struct oc_str16 { u16*  ptr; size_t len; } oc_str16;
typedef struct oc_str32 { u32*  ptr; size_t len; } oc_str32;

typedef struct oc_str8_elt  { oc_list_links listElt; oc_str8  string; } oc_str8_elt;
typedef struct oc_str16_elt { oc_list_links listElt; oc_str16 string; } oc_str16_elt;
typedef struct oc_str32_elt { oc_list_links listElt; oc_str32 string; } oc_str32_elt;

// oc_str8_list / oc_str16_list / oc_str32_list: same shape, { union { oc_list l; ... } list; u64 len; }
// [Irregularity 4]: inner union's exact member layout as rendered on docs site is malformed C — don't trust verbatim
```

**Macros** (str8 shown; str16/str32 mirror these 1:1 except where noted):
```c
#define OC_STR8(s)            // wrap a C null-terminated string literal as oc_str8
#define oc_str8_lp(s)         // expands to `s.len, s.ptr` (for %zu-style length+ptr args)
#define oc_str8_ip(s)         // expands to `(int)s.len, s.ptr` (for printf "%.*s")
                               // [Irregularity 10]: docs' own example for this macro is broken; correct usage is printf("%.*s", oc_str8_ip(s));
#define oc_str8_list_first(sl)
#define oc_str8_list_last(sl)
#define oc_str8_list_for(sl, elt)     // loop with oc_str8 iterator named `elt`
#define oc_str8_list_empty(sl)
// oc_str16_list_first/last/for/empty and oc_str32_list_first/last/for/empty exist identically
```

**Functions (str8):**
```c
oc_str8 oc_str8_from_buffer(u64 len, char* buffer);
oc_str8 oc_str8_slice(oc_str8 s, u64 start, u64 end);                 // [start, end); end <= s.len
oc_str8 oc_str8_push_buffer(oc_allocator* a, u64 len, char* buffer);  // copies buffer onto `a`
oc_str8 oc_str8_push_cstring(oc_allocator* a, const char* str);
oc_str8 oc_str8_push_copy(oc_allocator* a, oc_str8 s);
oc_str8 oc_str8_push_slice(oc_allocator* a, oc_str8 s, u64 start, u64 end);  // copying version of slice
oc_str8 oc_str8_pushfv(oc_allocator* a, const char* format, va_list args);   // like vasprintf
oc_str8 oc_str8_pushf(oc_allocator* a, const char* format, ...);            // like asprintf
i32 oc_str8_cmp(oc_str8 s1, oc_str8 s2);                                    // -1/0/+1
char* oc_str8_to_cstring(oc_allocator* a, oc_str8 string);                  // null-terminated copy

void oc_str8_list_push(oc_allocator* a, oc_str8_list* list, oc_str8 str);        // does NOT copy str's bytes
void oc_str8_list_pushf(oc_allocator* a, oc_str8_list* list, const char* format, ...);
oc_str8 oc_str8_list_collate(oc_allocator* a, oc_str8_list list, oc_str8 prefix, oc_str8 separator, oc_str8 suffix);
oc_str8 oc_str8_list_join(oc_allocator* a, oc_str8_list list);
oc_str8_list oc_str8_split(oc_allocator* a, oc_str8 str, oc_str8_list separators);  // no copies; slices into original
```

**Functions (str16 — identical semantics, 16-bit):**
```c
oc_str16 oc_str16_from_buffer(u64 len, u16* buffer);
oc_str16 oc_str16_slice(oc_str16 s, u64 start, u64 end);
oc_str16 oc_str16_push_buffer(oc_allocator* a, u64 len, u16* buffer);
oc_str16 oc_str16_push_copy(oc_allocator* a, oc_str16 s);
oc_str16 oc_str16_push_slice(oc_allocator* a, oc_str16 s, u64 start, u64 end);
void oc_str16_list_push(oc_allocator* a, oc_str16_list* list, oc_str16 str);
oc_str16 oc_str16_list_join(oc_allocator* a, oc_str16_list list);
oc_str16_list oc_str16_split(oc_allocator* a, oc_str16 str, oc_str16_list separators);
```

**Functions (str32 — identical semantics, 32-bit/codepoints):**
```c
oc_str32 oc_str32_from_buffer(u64 len, u32* buffer);
oc_str32 oc_str32_slice(oc_str32 s, u64 start, u64 end);
oc_str32 oc_str32_push_buffer(oc_allocator* a, u64 len, u32* buffer);
oc_str32 oc_str32_push_copy(oc_allocator* a, oc_str32 s);
oc_str32 oc_str32_push_slice(oc_allocator* a, oc_str32 s, u64 start, u64 end);
void oc_str32_list_push(oc_allocator* a, oc_str32_list* list, oc_str32 str);
oc_str32 oc_str32_list_join(oc_allocator* a, oc_str32_list list);
oc_str32_list oc_str32_split(oc_allocator* a, oc_str32 str, oc_str32_list separators);
```

### Utility / UTF8
*"UTF8 encoding/decoding."*
```c
typedef u32 oc_utf32;   // a unicode codepoint

typedef enum oc_utf8_status {
    OC_UTF8_OK = 0,
    OC_UTF8_OUT_OF_BOUNDS = 1,                  // unexpectedly hit end of sequence
    OC_UTF8_UNEXPECTED_CONTINUATION_BYTE = 2,
    OC_UTF8_UNEXPECTED_LEADING_BYTE = 3,
    OC_UTF8_INVALID_BYTE = 4,
    OC_UTF8_INVALID_CODEPOINT = 5,
    OC_UTF8_OVERLONG_ENCODING = 6
} oc_utf8_status;

typedef struct oc_utf8_dec { oc_utf8_status status; oc_utf32 codepoint; u32 size; } oc_utf8_dec;
typedef struct oc_unicode_range { oc_utf32 firstCodePoint; u32 count; } oc_unicode_range;  // used e.g. for font glyph loading
```
Functions:
```c
u32 oc_utf8_size_from_leading_char(char leadingChar);               // seq length from first byte
u32 oc_utf8_codepoint_size(oc_utf32 codePoint);                     // encoded length for a codepoint
u64 oc_utf8_codepoint_count_for_string(oc_str8 string);             // (undocumented prose)
u64 oc_utf8_byte_count_for_codepoints(oc_str32 codePoints);
u64 oc_utf8_next_offset(oc_str8 string, u64 byteOffset);
u64 oc_utf8_prev_offset(oc_str8 string, u64 byteOffset);
oc_utf8_dec oc_utf8_decode(oc_str8 string);
oc_utf8_dec oc_utf8_decode_at(oc_str8 string, u64 offset);
oc_str8 oc_utf8_encode(char* dst, oc_utf32 codePoint);                                      // dst must be big enough
oc_str32 oc_utf8_to_codepoints(u64 maxCount, oc_utf32* backing, oc_str8 string);             // caller-owned backing mem
oc_str8 oc_utf8_from_codepoints(u64 maxBytes, char* backing, oc_str32 codePoints);           // caller-owned backing mem
oc_str32 oc_utf8_push_to_codepoints(oc_allocator* allocator, oc_str8 string);                // allocator version
oc_str8 oc_utf8_push_from_codepoints(oc_allocator* allocator, oc_str32 codePoints);           // allocator version
```

---

## MODULE: Application
*"Input, windowing, dialogs."*

### Application / Events
*"Application events."*

```c
typedef enum oc_event_type {
    OC_EVENT_NONE = 0,              // wake-up only
    OC_EVENT_KEYBOARD_MODS = 1,     // -> event.key
    OC_EVENT_KEYBOARD_KEY = 2,      // -> event.key
    OC_EVENT_KEYBOARD_CHAR = 3,     // -> event.character
    OC_EVENT_MOUSE_BUTTON = 4,      // -> event.key
    OC_EVENT_MOUSE_MOVE = 5,        // -> event.mouse
    OC_EVENT_MOUSE_WHEEL = 6,       // -> event.mouse
    OC_EVENT_MOUSE_ENTER = 7,       // -> event.mouse
    OC_EVENT_MOUSE_LEAVE = 8,
    OC_EVENT_CLIPBOARD_PASTE = 9,
    OC_EVENT_WINDOW_RESIZE = 10,    // -> event.move
    OC_EVENT_WINDOW_MOVE = 11,      // -> event.move
    OC_EVENT_WINDOW_FOCUS = 12,
    OC_EVENT_WINDOW_UNFOCUS = 13,
    OC_EVENT_WINDOW_HIDE = 14,
    OC_EVENT_WINDOW_SHOW = 15,
    OC_EVENT_WINDOW_CLOSE = 16,
    OC_EVENT_PATHDROP = 17,         // -> event.paths (app launched w/ doc, or files dropped)
    OC_EVENT_FRAME = 18,            // time to render
    OC_EVENT_FINISH_LAUNCHING = 19,
    OC_EVENT_QUIT = 20
} oc_event_type;

typedef enum oc_key_action { OC_KEY_NO_ACTION=0, OC_KEY_PRESS=1, OC_KEY_RELEASE=2, OC_KEY_REPEAT=3 } oc_key_action;

// oc_scan_code: physical key position, layout-independent. oc_key_code: same value set/order, layout-dependent.
// Both share identical numeric values, 0..349 (OC_..._COUNT = 349): UNKNOWN=0, SPACE=32, APOSTROPHE=39,
// COMMA..SLASH 44-47, digits 0-9 = 48-57, SEMICOLON=59, EQUAL=61, LEFT_BRACKET=91, BACKSLASH=92, RIGHT_BRACKET=93,
// GRAVE_ACCENT=96, A-Z = 97-122, WORLD_1=161, WORLD_2=162, ESCAPE=256, ENTER=257, TAB=258, BACKSPACE=259,
// INSERT=260, DELETE=261, RIGHT=262, LEFT=263, DOWN=264, UP=265, PAGE_UP=266, PAGE_DOWN=267, HOME=268, END=269,
// CAPS_LOCK=280, SCROLL_LOCK=281, NUM_LOCK=282, PRINT_SCREEN=283, PAUSE=284, F1-F25 = 290-314,
// KP_0-KP_9 = 320-329, KP_DECIMAL=330, KP_DIVIDE=331, KP_MULTIPLY=332, KP_SUBTRACT=333, KP_ADD=334,
// KP_ENTER=335, KP_EQUAL=336, LEFT_SHIFT=340, LEFT_CONTROL=341, LEFT_ALT=342, LEFT_SUPER=343,
// RIGHT_SHIFT=344, RIGHT_CONTROL=345, RIGHT_ALT=346, RIGHT_SUPER=347, MENU=348, COUNT=349
// (Prefix OC_SCANCODE_ vs OC_KEY_ respectively.)

typedef enum oc_keymod_flags {   // bitflags
    OC_KEYMOD_NONE=0, OC_KEYMOD_ALT=1, OC_KEYMOD_SHIFT=2, OC_KEYMOD_CTRL=4, OC_KEYMOD_CMD=8, OC_KEYMOD_MAIN_MODIFIER=16
} oc_keymod_flags;

typedef enum oc_mouse_button { OC_MOUSE_LEFT=0, OC_MOUSE_RIGHT=1, OC_MOUSE_MIDDLE=2, OC_MOUSE_EXT1=3, OC_MOUSE_EXT2=4, OC_MOUSE_BUTTON_COUNT=5 } oc_mouse_button;

typedef struct oc_key_event {     // key OR mouse-button event
    oc_key_action action;
    oc_scan_code scanCode;        // valid for key events only
    oc_key_code keyCode;          // valid for key events only
    oc_mouse_button button;       // valid for mouse button events only
    oc_keymod_flags mods;
    u8 clickCount;                // valid for mouse button events only
} oc_key_event;

typedef struct oc_char_event { oc_utf32 codepoint; char sequence[8]; u8 seqLen; } oc_char_event;

typedef struct oc_mouse_event {   // origin = top-left, y goes down
    f32 x, y, deltaX, deltaY;     // delta = movement delta, OR scroll amount for wheel events
    oc_keymod_flags mods;
} oc_mouse_event;

typedef struct oc_move_event { oc_rect frame; oc_rect content; } oc_move_event;  // content is relative to frame

typedef struct oc_event {
    oc_window window;
    oc_event_type type;           // selects the active union member below
    union { oc_key_event key; oc_char_event character; oc_mouse_event mouse; oc_move_event move; oc_str8_list paths; };
} oc_event;

typedef struct oc_window { u64 h; } oc_window;   // opaque window handle

// File dialogs (types only live here; the triggering function oc_file_open_with_dialog lives in I/O/Dialogs)
typedef enum oc_file_dialog_kind { OC_FILE_DIALOG_SAVE=0, OC_FILE_DIALOG_OPEN=1 } oc_file_dialog_kind;
typedef u32 oc_file_dialog_flags;
typedef enum _oc_file_dialog_flags {   // bitflags
    OC_FILE_DIALOG_FILES=1, OC_FILE_DIALOG_DIRECTORIES=2, OC_FILE_DIALOG_MULTIPLE=4, OC_FILE_DIALOG_CREATE_DIRECTORIES=8
} _oc_file_dialog_flags;

typedef struct oc_file_dialog_desc {
    oc_file_dialog_kind kind;
    oc_file_dialog_flags flags;
    oc_str8 title;             // dialog title-bar text
    oc_str8 okLabel;           // optional; e.g. "Save"/"Open"
    oc_file startAt;           // optional root dir handle; 0 = app's default data directory
    oc_str8 startPath;         // optional, relative to startAt's root
    oc_str8_list filters;      // allowed extensions, no leading dot; empty = allow all
} oc_file_dialog_desc;

typedef enum oc_file_dialog_button { OC_FILE_DIALOG_CANCEL=0, OC_FILE_DIALOG_OK=1 } oc_file_dialog_button;

typedef struct oc_file_dialog_result {
    oc_file_dialog_button button;
    oc_str8 path;              // first file if OC_FILE_DIALOG_MULTIPLE
    oc_str8_list selection;    // all selected paths if OC_FILE_DIALOG_MULTIPLE
} oc_file_dialog_result;
```
Functions:
```c
void oc_window_set_title(oc_str8 title);
void oc_window_set_size(oc_vec2 size);
void oc_request_quit();
oc_key_code oc_scancode_to_keycode(oc_scan_code scanCode);   // convert per current keyboard layout
```

### Application / Input
*"Application user input."* All state is threaded through a caller-owned `oc_input_state`, updated by feeding events to `oc_input_process_event` and advanced per-frame with `oc_input_next_frame`.

**Types:**
```c
typedef struct oc_key_state {
    u64 lastUpdate; u32 transitionCount; u32 repeatCount;
    bool down, sysClicked, sysDoubleClicked, sysTripleClicked;
} oc_key_state;

typedef struct oc_keyboard_state { oc_key_state keys[349]; oc_keymod_flags mods; } oc_keyboard_state;

typedef struct oc_mouse_state {
    u64 lastUpdate; bool posValid; oc_vec2 pos, delta, wheel;
    union { oc_key_state buttons[5]; struct { oc_key_state left, right, middle, ext1, ext2; }; };
} oc_mouse_state;

typedef enum oc_input_text_backing_size { OC_INPUT_TEXT_BACKING_SIZE = 64 } oc_input_text_backing_size;
typedef struct oc_text_state { u64 lastUpdate; oc_utf32 backing[64]; oc_str32 codePoints; } oc_text_state;
typedef struct oc_clipboard_state { u64 lastUpdate; oc_str8 pastedText; } oc_clipboard_state;

typedef struct oc_input_state {
    u64 frameCounter;
    oc_keyboard_state keyboard; oc_mouse_state mouse; oc_text_state text; oc_clipboard_state clipboard;
} oc_input_state;
```

**Functions** (all signature-only in the docs, no prose — names are self-explanatory):
```c
void oc_input_process_event(oc_allocator* allocator, oc_input_state* state, oc_event* event);
void oc_input_next_frame(oc_input_state* state);   // call once per frame after processing that frame's events

bool oc_key_down(oc_input_state* state, oc_key_code key);
u8   oc_key_press_count(oc_input_state* state, oc_key_code key);
u8   oc_key_release_count(oc_input_state* state, oc_key_code key);
u8   oc_key_repeat_count(oc_input_state* state, oc_key_code key);
bool oc_key_down_scancode(oc_input_state* state, oc_scan_code key);
u8   oc_key_press_count_scancode(oc_input_state* state, oc_scan_code key);
u8   oc_key_release_count_scancode(oc_input_state* state, oc_scan_code key);
u8   oc_key_repeat_count_scancode(oc_input_state* state, oc_scan_code key);

bool oc_mouse_down(oc_input_state* state, oc_mouse_button button);
u8   oc_mouse_pressed(oc_input_state* state, oc_mouse_button button);
u8   oc_mouse_released(oc_input_state* state, oc_mouse_button button);
bool oc_mouse_clicked(oc_input_state* state, oc_mouse_button button);
bool oc_mouse_double_clicked(oc_input_state* state, oc_mouse_button button);
oc_vec2 oc_mouse_position(oc_input_state* state);
oc_vec2 oc_mouse_delta(oc_input_state* state);
oc_vec2 oc_mouse_wheel(oc_input_state* state);

oc_str32 oc_input_text_utf32(oc_allocator* allocator, oc_input_state* state);
oc_str8  oc_input_text_utf8(oc_allocator* allocator, oc_input_state* state);

void oc_clipboard_set_string(oc_str8 string);                     // "Put a string in the clipboard." (only documented one)
bool oc_clipboard_pasted(oc_input_state* state);
oc_str8 oc_clipboard_pasted_text(oc_input_state* state);

oc_keymod_flags oc_key_mods(oc_input_state* state);
```

---

## MODULE: I/O
*"File input/output."* See `ORCA_SPEC.md` §6 for the capability-security model narrative — read that before using any function below.

### I/O / Files
*"API for opening, reading and writing files."*

**Core handle & permission types:**
```c
typedef struct oc_file { u64 h; } oc_file;    // opaque file handle

typedef enum oc_file_open_flags {       // for oc_file_open()
    OC_FILE_OPEN_DEFAULT=0, OC_FILE_OPEN_APPEND=1, OC_FILE_OPEN_TRUNCATE=2, OC_FILE_OPEN_CREATE=4
} oc_file_open_flags;

typedef enum oc_file_resolve_flags {
    OC_FILE_RESOLVE_DEFAULT=0,
    OC_FILE_RESOLVE_SYMLINK_OPEN_LAST=1,     // open the symlink itself, don't follow
    OC_FILE_RESOLVE_SYMLINK_DONT_FOLLOW=2,   // fail if path contains a symlink
    OC_FILE_RESOLVE_RESTRICT=3               // restrict resolution to the root's subtree
} oc_file_resolve_flags;

typedef enum oc_file_access {    // ⭐ the capability/rights type
    OC_FILE_ACCESS_NONE=0, OC_FILE_ACCESS_READ=1, OC_FILE_ACCESS_WRITE=2
} oc_file_access;

typedef enum oc_file_whence { OC_FILE_SEEK_SET=0, OC_FILE_SEEK_END=1, OC_FILE_SEEK_CURRENT=2 } oc_file_whence;
```

**Low-level async-style request/completion model** (the synchronous `oc_file_*` functions below are convenience wrappers over this):
```c
typedef u64 oc_io_req_id;
typedef u32 oc_io_op;
typedef enum oc_io_op_enum {
    OC_IO_OPEN=0, OC_IO_CLOSE=1, OC_IO_STAT=2, OC_IO_SEEK=3, OC_IO_READ=4, OC_IO_WRITE=5,
    OC_IO_MAKE_TMP=6, OC_IO_MAKE_DIR=7, OC_IO_REMOVE=8, OC_IO_COPY=9,
    OC_IO_GETNAME=10,     // internal use; may not be available on all files, may be removed later
    OC_OC_IO_ERROR=10     // [Irregularity 7]: duplicate value 10 with GETNAME as documented; likely meant OC_IO_ERROR
} oc_io_op_enum;

typedef struct oc_io_req {
    oc_io_req_id id;        // caller-chosen; echoed back in the oc_io_cmp completion
    oc_io_op op;
    oc_file handle;
    i64 offset;
    u64 size;                // buffer capacity in bytes
    union { char* buffer; u64 unused; };
    u8 resolveFlags;
    union {
        struct { oc_file dst; u32 flags; } copy;
        struct { u16 rights; u16 flags; } open;
        u8 whence;
        u32 makeTmpFlags, makeDirFlags, removeFlags;
    };
} oc_io_req;

typedef enum oc_io_error {
    OC_IO_OK=0, OC_IO_ERR_UNKNOWN=1, OC_IO_ERR_OP=2, OC_IO_ERR_HANDLE=3, OC_IO_ERR_PREV=4,
    OC_IO_ERR_ARG=5,
    OC_IO_ERR_PERM=6,            // ⭐ handle lacks the rights this op needs (capability violation)
    OC_IO_ERR_SPACE=7, OC_IO_ERR_NO_ENTRY=8, OC_IO_ERR_EXISTS=9, OC_IO_ERR_NOT_DIR=10, OC_IO_ERR_DIR=11,
    OC_IO_ERR_NOT_EMPTY=12, OC_IO_ERR_MAX_FILES=13, OC_IO_ERR_MAX_LINKS=14, OC_IO_ERR_PATH_LENGTH=15,
    OC_IO_ERR_FILE_SIZE=16, OC_IO_ERR_OVERFLOW=17, OC_IO_ERR_NOT_READY=18, OC_IO_ERR_MEM=19,
    OC_IO_ERR_INTERRUPT=20, OC_IO_ERR_PHYSICAL=21, OC_IO_ERR_NO_DEVICE=22,
    OC_IO_ERR_WALKOUT=23,        // ⭐ path element resolved outside the root subtree (sandbox-escape guard)
    OC_IO_ERR_SYMLINK=24
} oc_io_error;

typedef struct oc_io_cmp {   // completion
    oc_io_req_id id; oc_io_error error;
    union { i64 result; u64 size; i64 offset; oc_file handle; };
} oc_io_cmp;

oc_io_cmp oc_io_wait_single_req(oc_io_req* req);   // send one request, block for completion
```

**Open/close/status/types:**
```c
typedef struct oc_file_open_options { oc_file root; oc_file_resolve_flags resolve; oc_file_open_flags flags; } oc_file_open_options;
typedef struct oc_file_result { oc_io_error error; oc_file value; } oc_file_result;

typedef enum oc_file_type {
    OC_FILE_UNKNOWN=0, OC_FILE_REGULAR=1, OC_FILE_DIRECTORY=2, OC_FILE_SYMLINK=3,
    OC_FILE_BLOCK=4, OC_FILE_CHARACTER=5, OC_FILE_FIFO=6, OC_FILE_SOCKET=7
} oc_file_type;

typedef u16 oc_file_perm;   // POSIX-style permission bits
typedef enum oc_file_perm_enum {
    OC_FILE_OTHER_EXEC=1, OC_FILE_OTHER_WRITE=2, OC_FILE_OTHER_READ=4,
    OC_FILE_GROUP_EXEC=8, OC_FILE_GROUP_WRITE=16, OC_FILE_GROUP_READ=32,
    OC_FILE_OWNER_EXEC=64, OC_FILE_OWNER_WRITE=128, OC_FILE_OWNER_READ=256,
    OC_FILE_STICKY_BIT=512, OC_FILE_SET_GID=1024, OC_FILE_SET_UID=2048
} oc_file_perm_enum;

typedef struct oc_datestamp { i64 seconds; u64 fraction; } oc_datestamp;
typedef struct oc_file_status {
    u64 uid; oc_file_type type; oc_file_perm perm; u64 size;
    oc_datestamp creationDate, accessDate, modificationDate;
} oc_file_status;
```

**Create-temp / mkdir / remove / copy options:**
```c
typedef enum oc_file_maketmp_flags { OC_FILE_MAKETMP_FILE=0, OC_FILE_MAKETMP_DIRECTORY=1 } oc_file_maketmp_flags;

typedef enum oc_file_makedir_flags {
    OC_FILE_MAKEDIR_DEFAULT=0, OC_FILE_MAKEDIR_CREATE_PARENTS=1, OC_FILE_MAKEDIR_IGNORE_EXISTING=2
} oc_file_makedir_flags;
typedef struct oc_file_makedir_options { oc_file root; oc_file_resolve_flags resolve; oc_file_makedir_flags flags; } oc_file_makedir_options;

typedef enum oc_file_remove_flags { OC_FILE_REMOVE_DEFAULT=0, OC_FILE_REMOVE_DIR=1, OC_FILE_REMOVE_RECURSIVE=2 } oc_file_remove_flags;
typedef struct oc_file_remove_options { oc_file root; oc_file_resolve_flags resolve; oc_file_remove_flags flags; } oc_file_remove_options;

typedef enum oc_file_copy_flags {   // [Irregularity 8]: gap — no 1 or 2 documented
    OC_FILE_COPY_DEFAULT=0, OC_FILE_COPY_CREATE_PARENTS=4, OC_FILE_COPY_OVERWRITE_EXISTING=8, OC_FILE_COPY_REPLACE_EXISTING=16
} oc_file_copy_flags;
typedef bool (*oc_file_copy_ignore_proc)(oc_str8 path, void* data);   // [Irregularity 3]: doubled parens on live docs
typedef struct oc_file_copy_options {
    oc_file srcRoot; oc_file_resolve_flags srcResolve;
    oc_file dstRoot; oc_file_resolve_flags dstResolve;
    oc_file_copy_flags flags;
    oc_file_copy_ignore_proc ignore; void* ignoreData;   // optional per-path skip callback during recursive copy
} oc_file_copy_options;

typedef struct oc_file_listdir_elt { oc_list_links listElt; oc_str8 basename; oc_file_type type; } oc_file_listdir_elt;
typedef struct oc_file_list { oc_list list; u64 eltCount; } oc_file_list;   // "enumerated files in a given directory"
```

**Functions:**
```c
oc_file oc_file_nil();
bool oc_file_is_nil(oc_file handle);

oc_file_result oc_file_open(oc_str8 path, oc_file_access rights, oc_file_open_options* options);
   // ⭐ resolves `path` only within the app's default sandboxed directory subtree. options may be NULL (== zero-init).

void oc_file_close(oc_file file);
i64  oc_file_pos(oc_file file);                                           // current position
i64  oc_file_seek(oc_file file, i64 offset, oc_file_whence whence);       // returns new position, or -1 on error
u64  oc_file_write(oc_file file, u64 size, char* buffer);                 // returns bytes written; short count = error
u64  oc_file_read(oc_file file, u64 size, char* buffer);                  // returns bytes read; short count = error
oc_io_error oc_file_last_error(oc_file handle);

oc_file_status oc_file_get_status(oc_file file);
u64 oc_file_size(oc_file file);

oc_file_result oc_file_maketmp(oc_file_maketmp_flags flags);
oc_io_error oc_file_makedir(oc_str8 path, oc_file_makedir_options* options);
oc_io_error oc_file_remove(oc_str8 path, oc_file_remove_options* options);
oc_io_error oc_file_copy(oc_str8 src, oc_str8 dst, oc_file_copy_options* options);

oc_file oc_file_open_with_request(oc_str8 path, oc_file_access rights, oc_file_open_flags flags);
   // returns a bare handle (not oc_file_result) — check errors via oc_file_last_error()

// [Irregularity 9]: oc_file_listdir is documented TWICE with different 2nd-arg types. Verify against real headers.
oc_file_list oc_file_listdir(oc_allocator* allocator, oc_file directory);     // version A (handle)
oc_file_list oc_file_listdir(oc_allocator* allocator, oc_str8 directory);     // version B (path) — as also published
```

### I/O / Dialogs
*"API for obtaining file capabilities through open/save dialogs."* — the sanctioned way to escape the default sandbox, mediated by the user picking a file/folder in a native dialog.

```c
typedef struct oc_file_open_with_dialog_elt { oc_list_links listElt; oc_file file; } oc_file_open_with_dialog_elt;

typedef struct oc_file_open_with_dialog_result {
    oc_file_dialog_button button;   // from Application/Events
    oc_file file;                   // first handle if OC_FILE_DIALOG_MULTIPLE
    oc_list selection;              // list of oc_file_open_with_dialog_elt if OC_FILE_DIALOG_MULTIPLE
} oc_file_open_with_dialog_result;

oc_file_open_with_dialog_result oc_file_open_with_dialog(
    oc_allocator* allocator,       // allocates result elements
    oc_file_access rights,         // requested rights on the opened file(s)
    oc_file_open_flags flags,
    oc_file_dialog_desc* desc      // dialog config — see Application/Events: oc_file_dialog_desc
);
```

### I/O / Paths
*"API for handling filesystem paths."* Functions only — no types on this page.
```c
oc_str8 oc_path_slice_directory(oc_str8 path);                              // directory portion of path
oc_str8 oc_path_slice_filename(oc_str8 path);                               // filename portion of path
oc_str8_list oc_path_split(oc_allocator* allocator, oc_str8 path);          // split into elements (slices into input, no copy)
oc_str8 oc_path_join(oc_allocator* allocator, oc_str8_list elements);       // elements -> one path
oc_str8 oc_path_append(oc_allocator* allocator, oc_str8 parent, oc_str8 relPath);
bool oc_path_is_absolute(oc_str8 path);
```

---

## MODULE: Graphics
*"2D/3D rendering APIs."*

### Graphics / Canvas
*"A 2D Vector Graphics API."*

**Handle types:**
```c
typedef struct oc_surface        { u64 h; } oc_surface;          // opaque graphics-surface handle
typedef struct oc_canvas_renderer{ u64 h; } oc_canvas_renderer;   // opaque canvas rendering-engine handle
typedef struct oc_canvas_context { u64 h; } oc_canvas_context;    // opaque: holds draw state + recorded command buffer
typedef struct oc_font            { u64 h; } oc_font;
typedef struct oc_image           { u64 h; } oc_image;
```

**Color types:**
```c
typedef enum oc_gradient_blend_space { OC_GRADIENT_BLEND_LINEAR=0, OC_GRADIENT_BLEND_SRGB=1 } oc_gradient_blend_space;
typedef enum oc_color_space { OC_COLOR_SPACE_RGB=0, OC_COLOR_SPACE_SRGB=1 } oc_color_space;
typedef struct oc_color {
    union { struct { f32 r, g, b, a; }; f32 c[4]; };
    oc_color_space colorSpace;
} oc_color;
```

**Stroke style types:**
```c
typedef enum oc_joint_type { OC_JOINT_MITER=0, OC_JOINT_BEVEL=1, OC_JOINT_NONE=2 } oc_joint_type;
typedef enum oc_cap_type   { OC_CAP_NONE=0, OC_CAP_SQUARE=1 } oc_cap_type;
```

**Text/font types:**
```c
typedef struct oc_font_metrics {
    f32 ascent;     // top-of-line to baseline (positive = above baseline)
    f32 descent;    // baseline to bottom-of-line (positive = below baseline)
    f32 lineGap; f32 xHeight; f32 capHeight; f32 width;   // max character width
} oc_font_metrics;

typedef struct oc_glyph_metrics { oc_rect ink; oc_vec2 advance; } oc_glyph_metrics;
typedef struct oc_text_metrics {
    oc_rect ink;      // bounding box of inked pixels
    oc_rect logical;  // bounding box incl. ascent/descent/linegap
    oc_vec2 advance;  // cursor-advance amount after drawing
} oc_text_metrics;
```

**Image/atlas types:**
```c
typedef struct oc_rect_atlas {} oc_rect_atlas;    // opaque; allocates sub-rects for texture atlases
typedef struct oc_image_region { oc_image image; oc_rect rect; } oc_image_region;
```

**Surface functions:**
```c
oc_surface oc_surface_nil();
bool oc_surface_is_nil(oc_surface surface);
void oc_surface_destroy(oc_surface surface);
oc_vec2 oc_surface_get_size(oc_surface surface);          // size in device-independent "points"
oc_vec2 oc_surface_contents_scaling(oc_surface surface);  // multiply get_size() by this to get pixels
void oc_surface_bring_to_front(oc_surface surface);
void oc_surface_send_to_back(oc_surface surface);
bool oc_surface_get_hidden(oc_surface surface);
void oc_surface_set_hidden(oc_surface surface, bool hidden);
```

**Color functions:**
```c
oc_color oc_color_rgba(f32 r, f32 g, f32 b, f32 a);
oc_color oc_color_srgba(f32 r, f32 g, f32 b, f32 a);
oc_color oc_color_convert(oc_color color, oc_color_space colorSpace);
```

**Canvas renderer / context lifecycle:**
```c
oc_canvas_renderer oc_canvas_renderer_nil();
bool oc_canvas_renderer_is_nil(oc_canvas_renderer renderer);
oc_canvas_renderer oc_canvas_renderer_create();
void oc_canvas_renderer_destroy(oc_canvas_renderer renderer);
void oc_canvas_render(oc_canvas_renderer renderer, oc_canvas_context context, oc_surface surface);
void oc_canvas_present(oc_canvas_renderer renderer, oc_surface surface);
oc_surface oc_canvas_surface_create(oc_canvas_renderer renderer);

oc_canvas_context oc_canvas_context_nil();
bool oc_canvas_context_is_nil(oc_canvas_context context);
oc_canvas_context oc_canvas_context_create();
void oc_canvas_context_destroy(oc_canvas_context context);
oc_canvas_context oc_canvas_context_select(oc_canvas_context context);  // returns previously-selected context
void oc_canvas_context_set_msaa_sample_count(oc_canvas_context context, u32 sampleCount);
```

**Fonts:**
```c
oc_font oc_font_nil();
bool oc_font_is_nil(oc_font font);
oc_font oc_font_create_from_memory(oc_str8 mem, u32 rangeCount, oc_unicode_range* ranges);
oc_font oc_font_create_from_file(oc_file file, u32 rangeCount, oc_unicode_range* ranges);
oc_font oc_font_create_from_path(oc_str8 path, u32 rangeCount, oc_unicode_range* ranges);
void oc_font_destroy(oc_font font);
oc_str32 oc_font_get_glyph_indices(oc_font font, oc_str32 codePoints, oc_str32 backing);
oc_str32 oc_font_push_glyph_indices(oc_allocator* allocator, oc_font font, oc_str32 codePoints);
u32 oc_font_get_glyph_index(oc_font font, oc_utf32 codePoint);
oc_font_metrics oc_font_get_metrics(oc_font font, f32 emSize);
oc_font_metrics oc_font_get_metrics_unscaled(oc_font font);
f32 oc_font_get_scale_for_em_pixels(oc_font font, f32 emSize);
oc_text_metrics oc_font_text_metrics_utf32(oc_font font, f32 fontSize, oc_str32 codepoints);
oc_text_metrics oc_font_text_metrics(oc_font font, f32 fontSize, oc_str8 text);
```

**Images & atlases:**
```c
oc_image oc_image_nil();
bool oc_image_is_nil(oc_image a);
oc_image oc_image_create(oc_canvas_renderer renderer, u32 width, u32 height);                               // uninitialized
oc_image oc_image_create_from_rgba8(oc_canvas_renderer renderer, u32 width, u32 height, u8* pixels);
oc_image oc_image_create_from_memory(oc_canvas_renderer renderer, oc_str8 mem, bool flip);                  // png/jpeg/bmp
oc_image oc_image_create_from_file(oc_canvas_renderer renderer, oc_file file, bool flip);                   // png/jpeg/bmp
oc_image oc_image_create_from_path(oc_canvas_renderer renderer, oc_str8 path, bool flip);                  // png/jpeg/bmp
void oc_image_destroy(oc_image image);
void oc_image_upload_region_rgba8(oc_image image, oc_rect region, u8* pixels);   // pixels must hold region.w*region.h px
oc_vec2 oc_image_size(oc_image image);

oc_rect_atlas* oc_rect_atlas_create(oc_allocator* allocator, i32 width, i32 height);
oc_rect oc_rect_atlas_alloc(oc_rect_atlas* atlas, i32 width, i32 height);
void oc_rect_atlas_recycle(oc_rect_atlas* atlas, oc_rect rect);
oc_image_region oc_image_atlas_alloc_from_rgba8(oc_rect_atlas* atlas, oc_image backingImage, u32 width, u32 height, u8* pixels);
oc_image_region oc_image_atlas_alloc_from_memory(oc_rect_atlas* atlas, oc_image backingImage, oc_str8 mem, bool flip);
oc_image_region oc_image_atlas_alloc_from_file(oc_rect_atlas* atlas, oc_image backingImage, oc_file file, bool flip);
oc_image_region oc_image_atlas_alloc_from_path(oc_rect_atlas* atlas, oc_image backingImage, oc_str8 path, bool flip);
void oc_image_atlas_recycle(oc_rect_atlas* atlas, oc_image_region imageRgn);
```

**Transform & clip stacks** (top-of-stack at *recording* time applies to that command):
```c
void oc_matrix_push(oc_mat2x3 matrix);
void oc_matrix_multiply_push(oc_mat2x3 matrix);   // push(top * matrix)
void oc_matrix_pop();
oc_mat2x3 oc_matrix_top();
void oc_clip_push(f32 x, f32 y, f32 w, f32 h);
void oc_clip_pop();
oc_rect oc_clip_top();
```

**Current drawing-state setters/getters** (implicit "current canvas" state, mutated between path/command calls):
```c
void oc_set_color(oc_color color);
void oc_set_color_rgba(f32 r, f32 g, f32 b, f32 a);
void oc_set_color_srgba(f32 r, f32 g, f32 b, f32 a);
void oc_set_gradient(oc_gradient_blend_space blendSpace, oc_color bottomLeft, oc_color bottomRight, oc_color topRight, oc_color topLeft);
void oc_set_width(f32 width);
void oc_set_tolerance(f32 tolerance);          // bigger = faster but less consistent stroke width
void oc_set_joint(oc_joint_type joint);
void oc_set_max_joint_excursion(f32 maxJointExcursion);  // beyond this, falls back to bevel joint
void oc_set_cap(oc_cap_type cap);
void oc_set_font(oc_font font);
void oc_set_font_size(f32 size);
void oc_set_text_flip(bool flip);              // true = flip y-axis of text rendering
void oc_set_image(oc_image image);
void oc_set_image_source_region(oc_rect region);

oc_color oc_get_color();
f32 oc_get_width();
f32 oc_get_tolerance();
oc_joint_type oc_get_joint();
f32 oc_get_max_joint_excursion();
oc_cap_type oc_get_cap();
oc_font oc_get_font();
f32 oc_get_font_size();
bool oc_get_text_flip();
oc_image oc_get_image();
oc_rect oc_get_image_source_region();
oc_vec2 oc_get_position();                     // current cursor position
```

**Path construction:**
```c
void oc_move_to(f32 x, f32 y);
void oc_line_to(f32 x, f32 y);
void oc_quadratic_to(f32 x1, f32 y1, f32 x2, f32 y2);
void oc_cubic_to(f32 x1, f32 y1, f32 x2, f32 y2, f32 x3, f32 y3);
void oc_close_path();
oc_rect oc_glyph_outlines(oc_str32 glyphIndices);     // add outlines of glyph indices to current path
void oc_codepoints_outlines(oc_str32 string);         // add outlines from unicode codepoints
void oc_text_outlines(oc_str8 string);                // add outlines from a utf8 string
```

**Drawing / painting commands:**
```c
void oc_clear();                                         // clear canvas to current color
void oc_fill();                                           // fill current path
void oc_stroke();                                          // stroke current path
void oc_rectangle_fill(f32 x, f32 y, f32 w, f32 h);
void oc_rectangle_stroke(f32 x, f32 y, f32 w, f32 h);
void oc_rounded_rectangle_fill(f32 x, f32 y, f32 w, f32 h, f32 r);
void oc_rounded_rectangle_stroke(f32 x, f32 y, f32 w, f32 h, f32 r);
void oc_ellipse_fill(f32 x, f32 y, f32 rx, f32 ry);
void oc_ellipse_stroke(f32 x, f32 y, f32 rx, f32 ry);
void oc_circle_fill(f32 x, f32 y, f32 r);
void oc_circle_stroke(f32 x, f32 y, f32 r);
void oc_arc(f32 x, f32 y, f32 r, f32 arcAngle, f32 startAngle);
void oc_text_fill(f32 x, f32 y, oc_str8 text);
void oc_image_draw(oc_image image, oc_rect rect);
void oc_image_draw_region(oc_image image, oc_rect srcRegion, oc_rect dstRegion);
```

### Graphics / GLES Surface
*"A surface for rendering using the GLES API."* Only 3 functions — all actual rendering uses standard OpenGL ES 3.1 calls.
```c
oc_surface oc_gles_surface_create();                         // create a surface for GLES rendering
void oc_gles_surface_make_current(oc_surface surface);        // make this surface's GL context current
void oc_gles_surface_swap_buffers(oc_surface surface);        // swap buffers
```

---

## MODULE: UI
*"Graphical User Interface API."* Immediate-mode-style box-tree system. See `ORCA_SPEC.md` §4.5 for the conceptual model before diving into symbols.

### UI / Core
*"Graphical User Interface Core API."*

**Layout enums:**
```c
typedef enum oc_ui_axis { OC_UI_AXIS_X=0, OC_UI_AXIS_Y=1, OC_UI_AXIS_COUNT=2 } oc_ui_axis;
typedef enum oc_ui_align { OC_UI_ALIGN_START=0, OC_UI_ALIGN_END=1, OC_UI_ALIGN_CENTER=2, OC_UI_ALIGN_JUSTIFY=3 } oc_ui_align;
typedef enum oc_ui_size_kind {
    OC_UI_SIZE_CHILDREN=0, OC_UI_SIZE_TEXT=1, OC_UI_SIZE_PIXELS=2, OC_UI_SIZE_PARENT=3, OC_UI_SIZE_PARENT_MINUS_PIXELS=4
} oc_ui_size_kind;
typedef struct oc_ui_size { oc_ui_size_kind kind; f32 value, grow, shrink, min, max; } oc_ui_size;
typedef enum oc_ui_overflow { OC_UI_OVERFLOW_CLIP=0, OC_UI_OVERFLOW_ALLOW=1, OC_UI_OVERFLOW_SCROLL=2 } oc_ui_overflow;
```

**Style attribute system:**
```c
typedef enum oc_ui_attribute {   // ⚠ [Irregularity 1]: ALIGN_Y and ALIGN_LINE_X both = 7 as documented
    OC_UI_WIDTH=0, OC_UI_HEIGHT=1, OC_UI_AXIS=2, OC_UI_MARGIN_X=3, OC_UI_MARGIN_Y=4, OC_UI_SPACING=5,
    OC_UI_ALIGN_X=6, OC_UI_ALIGN_Y=7, OC_UI_ALIGN_LINE_X=7, OC_UI_ALIGN_LINE_Y=8,
    OC_UI_POSITION=9, OC_UI_FOOTPRINT=10, OC_UI_OFFSET_X=11, OC_UI_OFFSET_Y=12,
    OC_UI_OVERFLOW_X=13, OC_UI_OVERFLOW_Y=14, OC_UI_WRAP=15,
    OC_UI_COLOR=16, OC_UI_BG_COLOR=17, OC_UI_BORDER_COLOR=18, OC_UI_FONT=19, OC_UI_TEXT_SIZE=20,
    OC_UI_BORDER_SIZE=21, OC_UI_ROUNDNESS=22, OC_UI_DRAW_MASK=23,
    OC_UI_ANIMATION_TIME=24, OC_UI_ANIMATION_MASK=25, OC_UI_CLICK_THROUGH=26, OC_UI_ATTRIBUTE_COUNT=27
} oc_ui_attribute;

typedef enum oc_ui_attribute_mask {   // bitmask mirror of oc_ui_attribute. ⚠ [Irregularity 2]: gap between 8192 and 65536
    OC_UI_MASK_NONE=0, OC_UI_MASK_SIZE_WIDTH=1, OC_UI_MASK_SIZE_HEIGHT=2, OC_UI_MASK_LAYOUT_AXIS=4,
    OC_UI_MASK_LAYOUT_MARGIN_X=8, OC_UI_MASK_LAYOUT_MARGIN_Y=16, OC_UI_MASK_LAYOUT_SPACING=32,
    OC_UI_MASK_LAYOUT_ALIGN_X=64, OC_UI_MASK_LAYOUT_ALIGN_Y=128, OC_UI_MASK_LAYOUT_ALIGN_LINE_X=256,
    OC_UI_MASK_LAYOUT_ALIGN_LINE_Y=512, OC_UI_MASK_POSITION=1024, OC_UI_MASK_FOOTPRINT=2048,
    OC_UI_MASK_OFFSET_X=4096, OC_UI_MASK_OFFSET_Y=8192,
    OC_UI_MASK_OVERFLOW_X=65536, OC_UI_MASK_OVERFLOW_Y=131072,
    OC_UI_MASK_COLOR=262144, OC_UI_MASK_BG_COLOR=524288, OC_UI_MASK_BORDER_COLOR=1048576,
    OC_UI_MASK_FONT=2097152, OC_UI_MASK_FONT_SIZE=4194304, OC_UI_MASK_BORDER_SIZE=8388608,
    OC_UI_MASK_ROUNDNESS=16777216, OC_UI_MASK_DRAW_MASK=33554432,
    OC_UI_MASK_ANIMATION_TIME=67108864, OC_UI_MASK_ANIMATION_MASK=134217728, OC_UI_MASK_CLICK_THROUGH=268435456
} oc_ui_attribute_mask;

typedef union oc_ui_layout_align { struct { oc_ui_align x, y; }; oc_ui_align c[2]; } oc_ui_layout_align;
typedef struct oc_ui_layout {
    oc_ui_axis axis; bool wrap; f32 spacing;
    union { struct { f32 x, y; }; f32 c[2]; } margin;
    oc_ui_layout_align align, alignLine;
    union { struct { oc_ui_overflow x, y; }; oc_ui_overflow c[2]; } overflow;
} oc_ui_layout;

typedef union oc_ui_box_size { struct { oc_ui_size width, height; }; oc_ui_size c[2]; } oc_ui_box_size;

typedef enum oc_ui_draw_mask {   // bits here DISABLE the corresponding drawn element
    OC_UI_DRAW_MASK_BACKGROUND=1, OC_UI_DRAW_MASK_BORDER=2, OC_UI_DRAW_MASK_TEXT=4, OC_UI_DRAW_MASK_PROC=8
} oc_ui_draw_mask;

typedef enum oc_ui_box_position { OC_UI_POSITION_FLOW=0, OC_UI_POSITION_PARENT=1, OC_UI_POSITION_FRAME=2 } oc_ui_box_position;
typedef enum oc_ui_box_footprint { OC_UI_FOOTPRINT_SOLID=0, OC_UI_FOOTPRINT_UNSIZED=1 } oc_ui_box_footprint;

typedef struct oc_ui_style {
    oc_ui_box_size size; oc_ui_layout layout; oc_ui_box_position position; oc_ui_box_footprint footprint;
    oc_vec2 offset; oc_color color, bgColor, borderColor; oc_font font; f32 fontSize, borderSize, roundness;
    u32 drawMask; f32 animationTime; oc_ui_attribute_mask animationMask; bool clickThrough;
} oc_ui_style;
```

**Core context/box/signal types:**
```c
typedef struct oc_ui_context {} oc_ui_context;   // opaque

typedef struct oc_ui_sig {    // per-frame interaction result for a box/widget
    oc_ui_box* box; oc_vec2 mouse, delta, wheel, lastPressedMouse;
    bool pressed, released, clicked, doubleClicked, tripleClicked, rightPressed, closed, active, hover, focus, pasted;
} oc_ui_sig;

typedef void (*oc_ui_box_draw_proc)(oc_ui_box* box, void* data);   // custom draw callback
typedef struct oc_ui_key { u64 hash; } oc_ui_key;

typedef struct oc_ui_box {   // the fundamental tree node every widget is built from
    oc_list_links listElt; oc_list children; oc_ui_box* parent;
    oc_list_links overlayElt; bool overlay; oc_list_links bucketElt;
    oc_ui_key key; u64 frameCounter; oc_str8 keyString; oc_str8 text; oc_list tags;
    oc_ui_box_draw_proc drawProc; void* drawData; oc_list rules;
    oc_ui_style* targetStyle; oc_ui_style style;
    u32 z; oc_vec2 floatPos; f32 childrenSum[2]; f32 spacing[2]; f32 minSize[2]; oc_rect rect;
    oc_list styleVariables; oc_ui_sig sig;
    bool fresh, closed, parentClosed, dragging, hot, active;
    oc_vec2 scroll, pressedMouse; f32 hotTransition, activeTransition;
} oc_ui_box;
```

**Functions — context & frame lifecycle:**
```c
oc_ui_context* oc_ui_context_create(oc_font defaultFont);
void oc_ui_context_destroy(oc_ui_context* context);
oc_ui_context* oc_ui_get_context();
void oc_ui_set_context(oc_ui_context* context);
void oc_ui_process_event(oc_event* event);
void oc_ui_frame_begin(oc_vec2 size);
void oc_ui_frame_end();
void oc_ui_draw();
oc_input_state* oc_ui_input();
oc_arena* oc_ui_frame_arena();
f64 oc_ui_frame_time();
```

**Functions — box construction (explicit box arg):**
```c
oc_ui_box* oc_ui_box_begin_str8(oc_str8 string);
oc_ui_box* oc_ui_box_end();
void oc_ui_box_set_draw_proc(oc_ui_box* box, oc_ui_box_draw_proc proc, void* data);
void oc_ui_box_set_text(oc_ui_box* box, oc_str8 text);
void oc_ui_box_set_overlay(oc_ui_box* box, bool overlay);
void oc_ui_box_set_closed(oc_ui_box* box, bool closed);
char* oc_ui_box_user_data_get(oc_ui_box* box);
char* oc_ui_box_user_data_push(oc_ui_box* box, u64 size);
void oc_ui_box_request_focus(oc_ui_box* box);
void oc_ui_box_release_focus(oc_ui_box* box);
oc_ui_sig oc_ui_box_get_sig(oc_ui_box* box);
```

**Functions — "current box" convenience mirrors (operate on whatever box is open):**
```c
void oc_ui_set_draw_proc(oc_ui_box_draw_proc proc, void* data);
void oc_ui_set_text(oc_str8 text);
void oc_ui_set_overlay(bool overlay);
void oc_ui_set_closed(bool closed);
char* oc_ui_user_data_get();
char* oc_ui_user_data_push(u64 size);
void oc_ui_request_focus();
void oc_ui_release_focus();
oc_ui_sig oc_ui_get_sig();
```

**Functions — tags (for style-rule pattern matching):**
```c
void oc_ui_box_tag_str8(oc_ui_box* box, oc_str8 string);
void oc_ui_tag_str8(oc_str8 string);
void oc_ui_tag_next_str8(oc_str8 string);
```

**Functions — style rules (cascading styles by tag pattern):**
```c
void oc_ui_style_rule_begin(oc_str8 pattern);
void oc_ui_style_rule_end();
void oc_ui_style_set_i32(oc_ui_attribute attr, i32 i);
void oc_ui_style_set_f32(oc_ui_attribute attr, f32 f);
void oc_ui_style_set_color(oc_ui_attribute attr, oc_color color);
void oc_ui_style_set_font(oc_ui_attribute attr, oc_font font);
void oc_ui_style_set_size(oc_ui_attribute attr, oc_ui_size size);
void oc_ui_style_set_var_str8(oc_ui_attribute attr, oc_str8 var);
void oc_ui_style_set_var(oc_ui_attribute attr, char* var);
```

**Functions — named style variables (theming layer), in 4 key-type × 3 verb combinations:**
```c
// "default" (str8 key) / (char* key) — set a fallback value for a named style var
void oc_ui_var_default_i32_str8(oc_str8 name, i32 i);      void oc_ui_var_default_i32(char* name, i32 i);
void oc_ui_var_default_f32_str8(oc_str8 name, f32 f);       void oc_ui_var_default_f32(char* name, f32 f);
void oc_ui_var_default_size_str8(oc_str8 name, oc_ui_size size);   void oc_ui_var_default_size(char* name, oc_ui_size size);
void oc_ui_var_default_color_str8(oc_str8 name, oc_color color);   void oc_ui_var_default_color(char* name, oc_color color);
void oc_ui_var_default_font_str8(oc_str8 name, oc_font font);      void oc_ui_var_default_font(char* name, oc_font font);
void oc_ui_var_default_str8(oc_str8 name, oc_str8 src);            void oc_ui_var_default(char* name, char* src);

// "set" (str8 key) / (char* key) — override a named style var for the current scope
void oc_ui_var_set_i32_str8(oc_str8 name, i32 i);           void oc_ui_var_set_i32(char* name, i32 i);
void oc_ui_var_set_f32_str8(oc_str8 name, f32 f);           void oc_ui_var_set_f32(char* name, f32 f);
void oc_ui_var_set_size_str8(oc_str8 name, oc_ui_size size);       void oc_ui_var_set_size(char* name, oc_ui_size size);
void oc_ui_var_set_color_str8(oc_str8 name, oc_color color);       void oc_ui_var_set_color(char* name, oc_color color);
void oc_ui_var_set_font_str8(oc_str8 name, oc_font font);          void oc_ui_var_set_font(char* name, oc_font font);
void oc_ui_var_set_str8(oc_str8 name, oc_str8 src);                 void oc_ui_var_set(char* name, char* src);

// "get" (str8 key) / (char* key) — read current value of a named style var
i32 oc_ui_var_get_i32_str8(oc_str8 name);                   i32 oc_ui_var_get_i32(char* name);
f32 oc_ui_var_get_f32_str8(oc_str8 name);                   f32 oc_ui_var_get_f32(char* name);
oc_ui_size oc_ui_var_get_size_str8(oc_str8 name);            oc_ui_size oc_ui_var_get_size(char* name);
oc_color oc_ui_var_get_color_str8(oc_str8 name);             oc_color oc_ui_var_get_color(char* name);
oc_font oc_ui_var_get_font_str8(oc_str8 name);               oc_font oc_ui_var_get_font(char* name);
```

**Functions — themes:**
```c
void oc_ui_theme_dark();
void oc_ui_theme_light();
```
> Note: there is no dedicated function group for layout/sizing, scrolling, or animation beyond what's above — those are expressed purely via `oc_ui_style` fields / `oc_ui_attribute` style-rule calls (sizing, scroll, hot/active transitions), not separate getter/setter functions.

### UI / Widgets
*"Graphical User Interface Widgets."* Every widget comes in a `char*`-keyed and an `oc_str8`-keyed (`_str8`) form, except the parameterless scope-closers. No prose descriptions exist on this page — signatures only. **No panel / generic scrollable-container / combo-box-beyond-select-popup / color-picker / progress-bar widgets exist** — build those from `oc_ui_box_begin_str8`/`oc_ui_box_end` + Core style attributes directly.

**Types:**
```c
typedef struct oc_ui_text_box_result { bool changed, accepted; oc_str8 text; oc_ui_box* box; } oc_ui_text_box_result;

typedef enum oc_ui_edit_move {
    OC_UI_EDIT_MOVE_NONE=0, OC_UI_EDIT_MOVE_CHAR=1, OC_UI_EDIT_MOVE_WORD=2, OC_UI_EDIT_MOVE_LINE=3
} oc_ui_edit_move;

typedef struct oc_ui_text_box_info {   // caller-owned, persists across frames for one text box widget
    oc_str8 text; oc_str8 defaultText;    // defaultText = placeholder shown when text is empty
    i32 cursor, mark;                     // mark = selection anchor
    oc_ui_edit_move selectionMode;
    i32 wordSelectionInitialCursor, wordSelectionInitialMark;
    i32 firstDisplayedChar; f64 cursorBlinkStart;
} oc_ui_text_box_info;

typedef struct oc_ui_select_popup_info {   // in/out: caller sets options/optionCount/placeholder/selectedIndex
    bool changed; i32 selectedIndex; i32 optionCount; oc_str8* options; oc_str8 placeholder;
} oc_ui_select_popup_info;

typedef struct oc_ui_radio_group_info {    // in/out
    bool changed; i32 selectedIndex; i32 optionCount; oc_str8* options;
} oc_ui_radio_group_info;
```

**Functions (complete list):**
```c
// Label
oc_ui_sig oc_ui_label(char* key, char* text);
oc_ui_sig oc_ui_label_str8(oc_str8 key, oc_str8 text);

// Button
oc_ui_sig oc_ui_button(char* key, char* text);
oc_ui_sig oc_ui_button_str8(oc_str8 key, oc_str8 text);

// Checkbox (checked is in/out)
oc_ui_sig oc_ui_checkbox(char* key, bool* checked);
oc_ui_sig oc_ui_checkbox_str8(oc_str8 key, bool* checked);

// Slider (value is in/out, 0..1-ish range implied by name conventions elsewhere; verify empirically)
oc_ui_box* oc_ui_slider(char* name, f32* value);
oc_ui_box* oc_ui_slider_str8(oc_str8 name, f32* value);

// Tooltip
void oc_ui_tooltip(char* key, char* text);
void oc_ui_tooltip_str8(oc_str8 key, oc_str8 text);

// Menu bar (top-level menu container scope)
void oc_ui_menu_bar_begin(char* key);
void oc_ui_menu_bar_begin_str8(oc_str8 key);
void oc_ui_menu_bar_end();

// Menu (a dropdown menu scope, nested in a menu bar or elsewhere)
void oc_ui_menu_begin(char* key, char* name);
void oc_ui_menu_begin_str8(oc_str8 key, oc_str8 name);
void oc_ui_menu_end();

// Menu button (a clickable item inside a menu scope)
oc_ui_sig oc_ui_menu_button(char* key, char* text);
oc_ui_sig oc_ui_menu_button_str8(oc_str8 key, oc_str8 text);

// Text box (single-line editable text; info is in/out, owned by caller across frames)
oc_ui_text_box_result oc_ui_text_box(char* key, oc_arena* arena, oc_ui_text_box_info* info);
oc_ui_text_box_result oc_ui_text_box_str8(oc_str8 key, oc_arena* arena, oc_ui_text_box_info* info);

// Select popup (dropdown selection)
oc_ui_select_popup_info oc_ui_select_popup(char* key, oc_ui_select_popup_info* info);
oc_ui_select_popup_info oc_ui_select_popup_str8(oc_str8 key, oc_ui_select_popup_info* info);

// Radio group
oc_ui_radio_group_info oc_ui_radio_group(char* key, oc_ui_radio_group_info* info);
oc_ui_radio_group_info oc_ui_radio_group_str8(oc_str8 key, oc_ui_radio_group_info* info);
```

---

## Quick symbol index by task (for agents who just need "what do I call for X")

| Task | Relevant symbols |
|---|---|
| Open a window, set title/size | `oc_window_set_title`, `oc_window_set_size` |
| Quit the app | `oc_request_quit`, `OC_EVENT_QUIT` |
| Poll keyboard/mouse each frame | `oc_input_process_event`, `oc_input_next_frame`, `oc_key_down*`, `oc_mouse_*` |
| Draw 2D vector graphics | `oc_canvas_renderer_create`, `oc_canvas_surface_create`, `oc_canvas_context_create/select`, path fns, `oc_fill`/`oc_stroke`, `oc_canvas_render`/`oc_canvas_present` |
| Draw with OpenGL ES | `oc_gles_surface_create`, `oc_gles_surface_make_current`, `oc_gles_surface_swap_buffers` + raw GLES calls |
| Load/draw a font | `oc_font_create_from_path`/`_from_file`/`_from_memory`, `oc_set_font`, `oc_text_fill` |
| Load/draw an image | `oc_image_create_from_path`/`_from_file`/`_from_memory`/`_from_rgba8`, `oc_image_draw`/`_draw_region` |
| Read/write a bundled file | `oc_file_open` (sandboxed to app data dir), `oc_file_read`/`oc_file_write`/`oc_file_close` |
| Let user pick an arbitrary file | `oc_file_open_with_dialog` |
| List a directory | `oc_file_listdir` ([Irregularity 9] — verify signature) |
| Memory allocation (temp/scratch) | `oc_scratch_begin`/`oc_scratch_end`, `oc_arena_push*` |
| Memory allocation (long-lived) | `oc_arena_init`, `oc_arena_push_type`/`oc_arena_push_array` |
| Build a UI frame | `oc_ui_frame_begin`/`oc_ui_frame_end`/`oc_ui_draw`, widget calls (`oc_ui_button`, `oc_ui_checkbox`, etc.) |
| Style a UI element | `oc_ui_style_rule_begin`/`_end` + `oc_ui_style_set_*`, or `oc_ui_tag_str8` + matching rule |
| Log / assert | `oc_log_info`/`_warning`/`_error`, `OC_ASSERT`, `OC_ABORT` |
| Linked lists | `oc_list_*` (raw) or `oc_typed_list`/`oc_typed_list_*` (typed wrapper) |
| String building/joining | `oc_str8_pushf`, `oc_str8_list_push`, `oc_str8_list_join`/`_collate`, `oc_str8_split` |
| UTF-8 encode/decode | `oc_utf8_decode`, `oc_utf8_encode`, `oc_utf8_to_codepoints`/`_from_codepoints` |
