CC ?= cc
CFLAGS ?= -O2
-include build/native-libs.mk
BUILD := build/c
PROGRAM := $(BUILD)/wurm
PKGS := sdl2 cairo freetype2 fontconfig pangocairo gtk+-3.0 x11 egl glesv2 glx opus libwebp
# Native libraries for the embedded Entity profile. Each value may also be
# an absolute path to the corresponding static C library.
BUNDLE_LIB ?= -lziran
OQS_LIB ?= -loqs
MONOCYPHER_LIB ?= -lmonocypher -lmonocypher-ed25519
AVIF_LIB ?= -lavif
CURL_LIB ?= -lcurl
COMPILE := -std=c11 -Isrc -Isrc/runtime -ffunction-sections -fdata-sections -MMD -MP
LINK := -Wl,--gc-sections
NATIVE_LIBS = $(BUNDLE_LIB) $(OQS_LIB) $(MONOCYPHER_LIB) \
    $$(pkg-config --libs $(PKGS)) $(AVIF_LIB) $(CURL_LIB) -lm -lpthread -ldl -lz
LIB_FILES := $(filter %.a,$(BUNDLE_LIB) $(OQS_LIB) $(MONOCYPHER_LIB))
SOURCES := $(filter-out src/desktop_host.c,$(wildcard src/*.c src/runtime/*.c))
OBJECTS := $(patsubst %.c,$(BUILD)/%.o,$(SOURCES))
TESTS := $(patsubst tests/%.c,$(BUILD)/tests/%,$(wildcard tests/*.c))
ENTRY := $(BUILD)/src/desktop_host.o
TEST_OBJECTS := $(addsuffix .o,$(TESTS))

.PHONY: native test check run
.DELETE_ON_ERROR:
.SECONDARY: $(TEST_OBJECTS)

native: $(PROGRAM)

$(BUILD)/%.o: %.c Makefile
	@mkdir -p $(@D)
	$(CC) $(CPPFLAGS) $(CFLAGS) $(COMPILE) -c $< -o $@

$(BUILD)/game.a: $(OBJECTS)
	$(AR) rcs $@ $(OBJECTS)

$(PROGRAM): $(ENTRY) $(BUILD)/game.a $(LIB_FILES)
	pkg-config --exists $(PKGS)
	$(CC) $(LDFLAGS) $(LINK) $(ENTRY) $(BUILD)/game.a $(NATIVE_LIBS) $(LDLIBS) -o $@

# Progress uses the same account provider as the desktop app. The remaining
# tests only link the libraries used by the corresponding engine modules.
$(BUILD)/tests/progress_test: TEST_LIBS = $(NATIVE_LIBS)
$(BUILD)/tests/progress_test: $(LIB_FILES)
$(BUILD)/tests/terrain_test: TEST_LIBS = -lEGL -lGLESv2 -lGLX -lX11
$(BUILD)/tests/audio_test $(BUILD)/tests/pcm_equivalence_test: TEST_LIBS = -lSDL2
$(BUILD)/tests/%: $(BUILD)/tests/%.o $(BUILD)/game.a
	$(CC) $(LDFLAGS) $(LINK) $(BUILD)/tests/$*.o $(BUILD)/game.a $(TEST_LIBS) -lm -lz $(LDLIBS) -o $@

test: $(TESTS)
	@set -e; for test in $(TESTS); do echo "Running $$test"; "$$test"; done

check: native test

run: native
	$(PROGRAM)

-include $(OBJECTS:.o=.d) $(ENTRY:.o=.d) $(TEST_OBJECTS:.o=.d)

# Assemble each frozen target from its exact set of translated C files. The
# include paths emitted by zi2c resolve within a single flat directory.
.PHONY: android-sources web-sources portal-sources arcade-sources editor-sources
android-sources web-sources portal-sources arcade-sources editor-sources: %-sources: platform/%.list
	@mkdir -p $(BUILD)/$*
	@while IFS= read -r source; do cp "$$source" $(BUILD)/$*/ || exit 1; done < $<
